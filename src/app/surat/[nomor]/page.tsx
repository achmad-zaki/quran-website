import { FloatingNavbar } from "@/components/floating-navbar";
import { SurahReader } from "@/components/surah-reader";
import {
  getCachedAllSurat,
  getCachedSuratDetail,
  getCachedSuratTafsir,
  parseSurahNumber,
} from "@/lib/quran-data";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

const POPULAR_SURAH_NUMBERS = [1, 2, 18, 36, 55, 67, 112, 114];

export function generateStaticParams() {
  return POPULAR_SURAH_NUMBERS.map((n) => ({ nomor: String(n) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/surat/[nomor]">): Promise<Metadata> {
  const { nomor } = await params;
  const parsed = parseSurahNumber(nomor);
  if (!parsed) {
    return { title: "Surat Tidak Ditemukan — Nurul Quran" };
  }

  let surah = null;
  try {
    surah = await getCachedSuratDetail(parsed);
  } catch {
    return { title: `Surat ${parsed} — Nurul Quran` };
  }
  if (!surah) {
    return { title: `Surat ${parsed} — Nurul Quran` };
  }

  return {
    title: `QS. ${surah.namaLatin} (${surah.nomor}) — Terjemahan, Murottal & Tafsir | Nurul Quran`,
    description: `Baca QS. ${surah.namaLatin} (${surah.arti}, ${surah.jumlahAyat} ayat) lengkap dengan teks Arab, transliterasi Latin, terjemahan Indonesia, tafsir Kemenag RI, dan murottal 6 qari.`,
  };
}

async function SurahReaderSection({
  params,
}: Pick<PageProps<"/surat/[nomor]">, "params">) {
  const { nomor } = await params;
  const parsed = parseSurahNumber(nomor);
  if (!parsed) {
    notFound();
  }

  const [surah, allSurahs, tafsir] = await Promise.all([
    getCachedSuratDetail(parsed),
    getCachedAllSurat().catch(() => []),
    getCachedSuratTafsir(parsed),
  ]);
  if (!surah) {
    notFound();
  }

  return <SurahReader surah={surah} allSurahs={allSurahs} tafsir={tafsir} />;
}

function SurahReaderFallback() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex animate-pulse flex-col gap-3 border-b border-border/70 pb-5">
        <div className="h-5 w-24 rounded-md bg-muted" />
        <div className="h-10 w-2/3 max-w-72 rounded-md bg-muted" />
        <div className="h-4 w-40 rounded-md bg-muted" />
        <div className="h-14 w-full max-w-xl rounded-md bg-muted" />
      </div>
      <div className="h-52 animate-pulse rounded-3xl border border-border bg-card" />
      <div className="h-52 animate-pulse rounded-3xl border border-border bg-card" />
    </div>
  );
}

export default function SurahPage(props: PageProps<"/surat/[nomor]">) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <FloatingNavbar variant="sticky" />

      <main className="flex-1">
        <Suspense fallback={<SurahReaderFallback />}>
          <SurahReaderSection params={props.params} />
        </Suspense>
      </main>
    </div>
  );
}
