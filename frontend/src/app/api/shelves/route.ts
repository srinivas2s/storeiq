import { NextResponse } from 'next/server';
import { shelves } from '@/lib/store';

export async function GET() {
  return NextResponse.json(shelves);
}
