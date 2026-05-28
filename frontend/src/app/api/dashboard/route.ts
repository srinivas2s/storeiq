import { NextResponse } from 'next/server';
import { stats, activityFeed } from '@/lib/store';

export async function GET() {
  return NextResponse.json({ stats, activityFeed });
}
