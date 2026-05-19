import { NextResponse } from "next/server";

const DEEZER_SEARCH = "https://api.deezer.com/search/artist";
const CACHE_MAX_AGE = 86400; // 24 hours

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();
  const limit = Math.min(
    10,
    Math.max(1, parseInt(searchParams.get("limit") || "5", 10) || 5)
  );

  if (!q || q.length < 2) {
    return NextResponse.json(
      { results: [] },
      { headers: { "Cache-Control": `public, max-age=${CACHE_MAX_AGE}` } }
    );
  }

  try {
    const url = `${DEEZER_SEARCH}?q=${encodeURIComponent(q)}&limit=${limit}`;
    const res = await fetch(url, {
      next: { revalidate: CACHE_MAX_AGE },
    });

    if (!res.ok) {
      return NextResponse.json(
        { results: [] },
        { headers: { "Cache-Control": `public, max-age=60` } }
      );
    }

    const data = await res.json();
    const results = (data.data || []).map((artist) => ({
      id: artist.id,
      name: artist.name,
      picture: artist.picture_medium || artist.picture_small || artist.picture,
      fans: artist.nb_fan ?? 0,
    }));

    return NextResponse.json(
      { results },
      { headers: { "Cache-Control": `public, max-age=${CACHE_MAX_AGE}` } }
    );
  } catch {
    return NextResponse.json(
      { results: [] },
      { headers: { "Cache-Control": "public, max-age=60" } }
    );
  }
}
