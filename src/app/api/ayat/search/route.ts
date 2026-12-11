import { NextRequest, NextResponse } from "next/server";
import { searchAyat } from "@/lib/quran-search";

export async function GET(request: NextRequest) {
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
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengambil data ayat. Silakan coba beberapa saat lagi." },
      { status: 502 }
    );
  }
}
