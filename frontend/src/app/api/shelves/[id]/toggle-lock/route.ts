import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Get current lock state
  const { data: shelf, error: fetchErr } = await supabase
    .from('shelves')
    .select('locked')
    .eq('id', id)
    .single();

  if (fetchErr || !shelf) {
    return NextResponse.json({ error: 'Shelf not found' }, { status: 404 });
  }

  const newLocked = !shelf.locked;

  // Update lock state
  const { data: updated, error: updateErr } = await supabase
    .from('shelves')
    .update({ locked: newLocked })
    .eq('id', id)
    .select()
    .single();

  if (updateErr) return NextResponse.json({ error: updateErr.message }, { status: 500 });

  // Log activity
  await supabase.from('activity_feed').insert({
    action: newLocked ? 'Shelf Locked' : 'Shelf Unlocked',
    detail: `Shelf ${id} manually overridden via dashboard`,
    type: 'info',
  });

  return NextResponse.json({ success: true, shelf: updated });
}
