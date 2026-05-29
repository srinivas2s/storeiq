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
      const data = JSON.parse(payload.toString());
      // Expected format:
      // { temp_s1: 24.5, hum_s1: 50, temp_s2: 25, hum_s2: 55, water_s1: 0, water_s2: 0, flame: 0, shelf1: 'ACTIVE', shelf2: 'ACTIVE' }

      if (!supabase) {
        console.log('Received MQTT payload (Supabase not configured):', data);
        return;
      }

      // Prepare Shelf 1 Data
      await supabase.from('shelves').upsert({
        id: 'Shelf 1',
        status: data.shelf1,
        temperature: data.temp_s1,
        humidity: data.hum_s1,
        water_leak: data.water_s1 === 1,
        flame_alert: data.flame === 1,
        last_ping: new Date().toISOString(),
      });

      // Prepare Shelf 2 Data
      await supabase.from('shelves').upsert({
        id: 'Shelf 2',
        status: data.shelf2,
        temperature: data.temp_s2,
        humidity: data.hum_s2,
        water_leak: data.water_s2 === 1,
        flame_alert: data.flame === 1,
        last_ping: new Date().toISOString(),
      });

      // Log critical alerts to Activity Feed
      if (data.flame === 1) {
        await supabase.from('activity_feed').insert({
          action: 'FIRE ALERT',
          detail: 'Flame detected by system sensor!',
          type: 'alert',
        });
      }
      if (data.water_s1 === 1) {
        await supabase.from('activity_feed').insert({
          action: 'WATER ALERT',
          detail: 'Water leak detected near Shelf 1',
          type: 'alert',
        });
      }
      if (data.water_s2 === 1) {
        await supabase.from('activity_feed').insert({
          action: 'WATER ALERT',
          detail: 'Water leak detected near Shelf 2',
          type: 'alert',
        });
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
