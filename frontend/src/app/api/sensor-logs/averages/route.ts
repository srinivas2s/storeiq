import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET() {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from('sensor_logs')
    .select('shelf_id, temperature, humidity')
    .gte('recorded_at', since);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Use a Map to safely group rows without bracket object notation
  const grouped = new Map<string, { temps: number[]; hums: number[] }>();
  for (const row of data || []) {
    const key = String(row.shelf_id);
    if (!grouped.has(key)) grouped.set(key, { temps: [], hums: [] });
    const entry = grouped.get(key)!;
    if (row.temperature != null) entry.temps.push(Number(row.temperature));
    if (row.humidity != null) entry.hums.push(Number(row.humidity));
  }

  const averages = Array.from(grouped.entries()).map(([shelf_id, { temps, hums }]) => ({
    shelf_id,
    avg_temperature: temps.length
      ? +(temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1)
      : null,
    avg_humidity: hums.length
      ? +(hums.reduce((a, b) => a + b, 0) / hums.length).toFixed(1)
      : null,
    sample_count: temps.length,
  }));

  return NextResponse.json(averages);
}
