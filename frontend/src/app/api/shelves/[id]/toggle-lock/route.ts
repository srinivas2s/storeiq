import { NextRequest, NextResponse } from 'next/server';
import { shelves, activityFeed } from '@/lib/store';

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const shelf = shelves.find((s) => s.id === id);

  if (!shelf) {
    return NextResponse.json({ error: 'Shelf not found' }, { status: 404 });
  }

  shelf.locked = !shelf.locked;

  activityFeed.unshift({
    time: 'Just now',
    action: shelf.locked ? 'Shelf Locked' : 'Shelf Unlocked',
    detail: `Shelf ${id} manually overridden`,
    user: 'Admin',
    type: 'info',
  });

  if (activityFeed.length > 20) activityFeed.pop();

  return NextResponse.json({ success: true, shelf });
}
