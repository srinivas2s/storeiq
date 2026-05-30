import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import mqtt from 'mqtt';

// Load the single root-level .env (one level above /backend)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ─── Supabase Client (service role — server-side only) ─────────────────────
// Skip initializing if missing keys (so the app can still boot without them for testing)
const supabase = (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) 
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
  : null;

// ─── MQTT Client ────────────────────────────────────────────────────────────
if (process.env.MQTT_BROKER_URL) {
  const mqttOptions: mqtt.IClientOptions = { protocol: 'mqtts' };
  if (process.env.MQTT_USERNAME) mqttOptions.username = process.env.MQTT_USERNAME;
  if (process.env.MQTT_PASSWORD) mqttOptions.password = process.env.MQTT_PASSWORD;

  const mqttClient = mqtt.connect(process.env.MQTT_BROKER_URL, mqttOptions);

  mqttClient.on('connect', () => {
    console.log('✅ Connected to MQTT broker');
    // Subscribe to the system topic published by ESP32
    mqttClient.subscribe('inventory/system', (err) => {
      if (!err) console.log('📡 Subscribed to inventory/system topic');
    });
  });

  // ─── Handle Incoming MQTT Messages ──────────────────────────────────────────
  mqttClient.on('message', async (topic, payload) => {
    if (topic !== 'inventory/system') return;

    try {
      const parsed = JSON.parse(payload.toString());
      if (!parsed || typeof parsed !== 'object') return;
      const data = new Map<string, any>(Object.entries(parsed));
      // Expected format:
      // { temp_s1: 24.5, hum_s1: 50, temp_s2: 25, hum_s2: 55, water_s1: 0, water_s2: 0, flame: 0, shelf1: 'ACTIVE', shelf2: 'ACTIVE' }

      if (!supabase) {
        console.log('Received MQTT payload (Supabase not configured):', parsed);
        return;
      }

      // ── Dynamically detect number of shelves from payload keys ───────────────
      // The ESP32 sends keys like temp_s1, hum_s1, temp_s2, hum_s2, etc.
      // We scan for all shelf indices (1, 2, 3...) present in the payload.
      const shelfIndices: number[] = [];
      for (const key of data.keys()) {
        const match = key.match(/^temp_s(\d+)$/);
        if (match) shelfIndices.push(parseInt(match[1]!, 10));
      }
      shelfIndices.sort((a, b) => a - b);

      console.log(`📦 Detected ${shelfIndices.length} shelf(ves) in MQTT payload:`, shelfIndices);

      // ── Upsert live shelf status + insert sensor_log for each shelf ──────────
      const sensorLogRows: object[] = [];

      for (const idx of shelfIndices) {
        const shelfId = `Shelf ${idx}`;
        const temperature = data.get(`temp_s${idx}`) ?? null;
        const humidity    = data.get(`hum_s${idx}`)  ?? null;
        const waterLeak   = data.get(`water_s${idx}`) === 1;
        const flameAlert  = data.get('flame') === 1;
        const status      = data.get(`shelf${idx}`)  ?? 'UNKNOWN';

        await supabase.from('shelves').upsert({
          id: shelfId,
          status,
          temperature,
          humidity,
          water_leak: waterLeak,
          flame_alert: flameAlert,
          last_ping: new Date().toISOString(),
        });

        sensorLogRows.push({ shelf_id: shelfId, temperature, humidity, water_leak: waterLeak, flame_alert: flameAlert });
      }

      // ── Bulk insert all sensor_log rows in one call ─────────────────────────
      if (sensorLogRows.length > 0) {
        await supabase.from('sensor_logs').insert(sensorLogRows);
      }

      // Log critical alerts to Activity Feed
      if (data.get('flame') === 1) {
        await supabase.from('activity_feed').insert({
          action: 'FIRE ALERT',
          detail: 'Flame detected by system sensor!',
          type: 'alert',
        });
      }
      if (data.get('water_s1') === 1) {
        await supabase.from('activity_feed').insert({
          action: 'WATER ALERT',
          detail: `Water leak detected near Shelf ${shelfIndices[0]}`,
          type: 'alert',
        });
      }
      // ── Dynamic water alerts for all shelves ────────────────────────────────
      for (const idx of shelfIndices) {
        if (data.get(`water_s${idx}`) === 1) {
          await supabase.from('activity_feed').insert({
            action: 'WATER ALERT',
            detail: `Water leak detected near Shelf ${idx}`,
            type: 'alert',
          });
        }
      }

    } catch (err) {
      console.error('Failed to parse MQTT message:', err);
    }
  });
} else {
  console.log('⚠️ MQTT_BROKER_URL not set, skipping MQTT connection.');
}

// ─── REST Endpoints ──────────────────────────────────────────────────────────

app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Get all shelves from Supabase
app.get('/api/shelves', async (req: Request, res: Response): Promise<any> => {
  if (!supabase) return res.status(500).json({ error: 'Supabase not configured' });
  const { data, error } = await supabase.from('shelves').select('*').order('id');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data || []);
});

// Toggle lock
app.post('/api/shelves/:id/toggle-lock', async (req: Request, res: Response): Promise<any> => {
  const { id } = req.params;
  if (!supabase) return res.status(500).json({ error: 'Supabase not configured' });

  const { data: shelf, error: fetchErr } = await supabase.from('shelves').select('locked').eq('id', id).single();
  if (fetchErr || !shelf) return res.status(404).json({ error: 'Shelf not found' });

  const newLocked = !shelf.locked;
  const { data: updated, error: updateErr } = await supabase.from('shelves').update({ locked: newLocked }).eq('id', id).select().single();
  if (updateErr) return res.status(500).json({ error: updateErr.message });

  // Add activity log
  await supabase.from('activity_feed').insert({
    action: newLocked ? 'Shelf Locked' : 'Shelf Unlocked',
    detail: `Shelf ${id} manually overridden via dashboard`,
    type: 'info'
  });

  res.json({ success: true, shelf: updated });
});

// Get dashboard stats + activity feed
app.get('/api/dashboard', async (req: Request, res: Response): Promise<any> => {
  if (!supabase) return res.status(500).json({ error: 'Supabase not configured' });
  
  const { data: shelves } = await supabase.from('shelves').select('*');
  const { data: activityFeed } = await supabase.from('activity_feed').select('*').order('created_at', { ascending: false }).limit(20);

  const activeCount = shelves?.filter(s => s.status === 'ACTIVE').length || 0;
  const warningCount = shelves?.filter(s => s.status === 'RESERVED' || s.status === 'EXCESS').length || 0;
  const alertCount = shelves?.filter(s => s.water_leak || s.flame_alert).length || 0;

  const stats = [
    { label: "Active Shelves", value: String(activeCount), icon: "Server", positive: true },
    { label: "Warnings", value: String(warningCount), icon: "AlertTriangle", positive: warningCount === 0 },
    { label: "Critical Alerts", value: String(alertCount), icon: "Clock", positive: alertCount === 0 },
  ];

  res.json({ stats, activityFeed: activityFeed || [] });
});

// Get 24h average sensor readings grouped by shelf
app.get('/api/sensor-logs/averages', async (req: Request, res: Response): Promise<any> => {
  if (!supabase) return res.status(500).json({ error: 'Supabase not configured' });

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from('sensor_logs')
    .select('shelf_id, temperature, humidity')
    .gte('recorded_at', since);

  if (error) return res.status(500).json({ error: error.message });

  // Group and compute averages in JS
  const grouped = new Map<string, { temps: number[]; hums: number[] }>();
  for (const row of data || []) {
    if (!row.shelf_id) continue;
    let entry = grouped.get(row.shelf_id);
    if (!entry) {
      entry = { temps: [], hums: [] };
      grouped.set(row.shelf_id, entry);
    }
    if (row.temperature != null) entry.temps.push(Number(row.temperature));
    if (row.humidity != null) entry.hums.push(Number(row.humidity));
  }

  const averages = Array.from(grouped.entries()).map(([shelf_id, { temps, hums }]) => ({
    shelf_id,
    avg_temperature: temps.length ? +(temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1) : null,
    avg_humidity: hums.length ? +(hums.reduce((a, b) => a + b, 0) / hums.length).toFixed(1) : null,
    sample_count: temps.length,
  }));

  res.json(averages);
});

// ─── Stock Items Endpoints ────────────────────────────────────────────────────

// GET all stock items (with shelf join)
app.get('/api/stock', async (req: Request, res: Response): Promise<any> => {
  if (!supabase) return res.status(500).json({ error: 'Supabase not configured' });
  const { data, error } = await supabase
    .from('stock_items')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data || []);
});

// POST create new stock item
app.post('/api/stock', async (req: Request, res: Response): Promise<any> => {
  if (!supabase) return res.status(500).json({ error: 'Supabase not configured' });

  const {
    name, sku, category, shelf_id, quantity, unit,
    batch_number, manufacture_date, expiry_date, supplier, notes, status,
  } = req.body;

  if (!name || !shelf_id) {
    return res.status(400).json({ error: 'name and shelf_id are required' });
  }

  const { data, error } = await supabase
    .from('stock_items')
    .insert({
      name, sku, category, shelf_id,
      quantity: quantity ?? 0,
      unit: unit ?? 'units',
      batch_number, manufacture_date, expiry_date,
      supplier, notes,
      status: status ?? 'ACTIVE',
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  await supabase.from('activity_feed').insert({
    action: 'Stock Added',
    detail: `${name} (${quantity ?? 0} ${unit ?? 'units'}) added to ${shelf_id}`,
    type: 'add',
  });

  res.status(201).json(data);
});

// PUT update stock item
app.put('/api/stock/:id', async (req: Request, res: Response): Promise<any> => {
  if (!supabase) return res.status(500).json({ error: 'Supabase not configured' });
  const { id } = req.params;

  const {
    name, sku, category, shelf_id, quantity, unit,
    batch_number, manufacture_date, expiry_date, supplier, notes, status,
  } = req.body;

  const { data, error } = await supabase
    .from('stock_items')
    .update({
      name, sku, category, shelf_id, quantity, unit,
      batch_number, manufacture_date, expiry_date, supplier, notes, status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  await supabase.from('activity_feed').insert({
    action: 'Stock Updated',
    detail: `${name ?? 'Item'} on ${shelf_id ?? 'shelf'} updated`,
    type: 'info',
  });

  res.json(data);
});

// DELETE stock item
app.delete('/api/stock/:id', async (req: Request, res: Response): Promise<any> => {
  if (!supabase) return res.status(500).json({ error: 'Supabase not configured' });
  const { id } = req.params;

  // Fetch item for activity log before deleting
  const { data: item } = await supabase
    .from('stock_items')
    .select('name, shelf_id')
    .eq('id', id)
    .single();

  const { error } = await supabase.from('stock_items').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });

  if (item) {
    await supabase.from('activity_feed').insert({
      action: 'Stock Removed',
      detail: `${item.name} removed from ${item.shelf_id}`,
      type: 'remove',
    });
  }

  res.json({ success: true });
});

// Auth endpoints
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (email === 'admin@warehouse.com' && password === 'password') {
    res.json({ success: true, token: 'mock-jwt-token' });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.listen(port, () => {
  console.log(`🚀 Backend server listening at http://localhost:${port}`);
});
