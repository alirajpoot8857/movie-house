import { NextRequest, NextResponse } from 'next/server';
import { discoverAllMovies } from '@/lib/tmdb';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const data = await discoverAllMovies({
    page: Number(sp.get('page') || 1),
    year: sp.get('year') || 'all',
    genre: sp.get('genre') || 'all',
    language: sp.get('language') || 'all',
  });

  if (data.error || data.movies.length === 0) {
    return NextResponse.json(data, {
      status: data.error ? 502 : 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  return NextResponse.json(data, {
    headers: { 'Cache-Control': 'public, s-maxage=21600, stale-while-revalidate=3600' },
  });
}
