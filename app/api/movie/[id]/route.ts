import { NextResponse } from 'next/server'
import { getMovieDetails } from '@/lib/tmdb-actions'

export async function GET(req: Request, { params }: { params: { id: string } | Promise<{ id: string }> }) {
  const p = await params
  // Only accept a plain positive integer id
  if (!/^\d{1,10}$/.test(p.id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  const id = Number(p.id)
  if (!Number.isSafeInteger(id) || id <= 0) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })

  try {
    const data = await getMovieDetails(id)
    if (!data) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
    })
  } catch (err) {
    console.error('/api/movie error', err)
    return NextResponse.json({ error: 'Failed to load movie' }, { status: 500 })
  }
}
