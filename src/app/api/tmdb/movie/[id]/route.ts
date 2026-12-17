import { NextRequest, NextResponse } from 'next/server';
import { getMovieDetails } from '@/lib/tmdb';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const details = await getMovieDetails(id);
  if (!details) {
    return NextResponse.json({ error: 'Movie not found' }, { status: 404 });
  }
  return NextResponse.json(details);
}
