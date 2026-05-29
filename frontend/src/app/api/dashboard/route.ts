import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET() {
  const [{ data: shelves }, { data: activityFeed }] = await Promise.all([
    supabase.from('shelves').select('*'),
    supabase.from('activity_feed').select('*').order('created_at', { ascending: false }).limit(20),
  ]);

  const activeCount   = shelves?.filter((s) => s.status === 'ACTIVE').length ?? 0;
  const expiringCount = shelves?.filter((s) => s.status === 'EXPIRING').length ?? 0;
  const alertCount    = shelves?.filter((s) => s.water_leak || s.flame_alert || s.status === 'EMPTY').length ?? 0;

  const stats = [
    { label: 'Active Shelves',    value: String(activeCount),   icon: 'Server',        positive: true },
    { label: 'Expiring — Shift',  value: String(expiringCount), icon: 'AlertTriangle', positive: expiringCount === 0 },
    { label: 'Critical Alerts',   value: String(alertCount),    icon: 'Clock',         positive: alertCount === 0 },
  ];

  return NextResponse.json({ stats, activityFeed: activityFeed ?? [] });
}
