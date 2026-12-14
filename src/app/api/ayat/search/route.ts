import { NextRequest, NextResponse } from "next/server.js";
import { searchAyat } from "../../../../lib/quran-search.ts";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 30;
const RATE_LIMIT_FALLBACK_MAX = RATE_LIMIT_MAX * 4;
const RATE_LIMIT_MAX_KEYS = 1000;

// Best-effort per-instance limiter; only trusts platform-verified proxy headers.
// Multi-instance deployments should also enforce rate limiting at the ingress/edge.
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function getTrustedClientIp(request: NextRequest): string | null {
  if (process.env.VERCEL === "1") {
    const vercelIp = request.headers.get("x-vercel-forwarded-for");
    if (vercelIp) {
      return vercelIp.split(",")[0]?.trim() || null;
    }
    return request.headers.get("x-real-ip")?.trim() || null;
  }

  if (process.env.TRUST_PROXY === "true") {
    const cfIp = request.headers.get("cf-connecting-ip")?.trim();
    if (cfIp) return cfIp;

    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) {
      return forwarded.split(",")[0]?.trim() || null;
    }
    return request.headers.get("x-real-ip")?.trim() || null;
  }

  return null;
}

function checkRateLimit(key: string, limit = RATE_LIMIT_MAX, now = Date.now()): number | null {
  const existing = rateLimitStore.get(key);
  if (existing && existing.resetAt > now) {
    existing.count += 1;
    if (existing.count > limit) {
      return Math.ceil((existing.resetAt - now) / 1000);
    }
    return null;
  }

  if (rateLimitStore.size >= RATE_LIMIT_MAX_KEYS) {
    for (const [entryKey, entry] of rateLimitStore) {
      if (entry.resetAt <= now) {
        rateLimitStore.delete(entryKey);
      }
    }
    if (rateLimitStore.size >= RATE_LIMIT_MAX_KEYS) {
      const oldestKey = rateLimitStore.keys().next().value;
      if (oldestKey !== undefined) {
        rateLimitStore.delete(oldestKey);
      }
    }
  }

  rateLimitStore.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  return null;
}

export async function GET(request: NextRequest) {
  const clientIp = getTrustedClientIp(request);
  const retryAfter = clientIp
    ? checkRateLimit(clientIp, RATE_LIMIT_MAX)
    : checkRateLimit("untrusted-proxy", RATE_LIMIT_FALLBACK_MAX);
  if (retryAfter !== null) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Silakan coba beberapa saat lagi." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (!q) {
    return NextResponse.json(
      { error: "Masukkan kata kunci atau nomor surat:ayat." },
      { status: 400 }
    );
  }

  if (q.length > 120) {
    return NextResponse.json(
      { error: "Kata kunci pencarian maksimal 120 karakter." },
      { status: 400 }
    );
  }

  try {
    const data = await searchAyat(q);
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": data.semanticUnavailable ? "no-store" : "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengambil data ayat. Silakan coba beberapa saat lagi." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
