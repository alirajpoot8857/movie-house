import { NextRequest, NextResponse } from 'next/server';
import { searchMovies } from '@/lib/tmdb';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const data = await searchMovies({
    query: sp.get('q') || '',
    genre: sp.get('genre') || 'all',
    year: sp.get('year') || 'all',
    language: sp.get('language') || 'all',
    minRating: sp.get('rating') || '0',
  });
  return NextResponse.json(data);
}
