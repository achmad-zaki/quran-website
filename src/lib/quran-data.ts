import { cacheLife } from "next/cache";
import { quran } from "@/lib/quran-search";
import {
  QARI_OPTIONS,
  parseSurahNumber,
  type QariOption,
  type SurahAdjacentRef,
  type SurahReaderData,
  type SurahReaderVerse,
  type SurahSummary,
} from "@/lib/quran-helpers";

export {
  QARI_OPTIONS,
  parseSurahNumber,
  type QariOption,
  type SurahAdjacentRef,
  type SurahReaderData,
  type SurahReaderVerse,
  type SurahSummary,
};

const UPSTREAM_TIMEOUT_MS = 10_000;

async function withTimeout<T>(promise: Promise<T>, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`${label} timeout setelah ${UPSTREAM_TIMEOUT_MS}ms`));
        }, UPSTREAM_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function getCachedAllSurat(): Promise<SurahSummary[]> {
  "use cache";
  cacheLife("days");
  const allSurat = await withTimeout(quran.getAllSurat(), "getAllSurat");
  return allSurat.map((s) => ({
    nomor: s.nomor,
    nama: s.nama,
    namaLatin: s.namaLatin,
    jumlahAyat: s.jumlahAyat,
    tempatTurun: s.tempatTurun,
    arti: s.arti,
  }));
}

export async function getCachedSuratDetail(
  nomor: number
): Promise<SurahReaderData | null> {
  "use cache";
  cacheLife("days");

  if (nomor < 1 || nomor > 114) return null;

  const surat = await withTimeout(quran.getSurat(nomor), `getSurat(${nomor})`);

  const toAdjacent = (
    ref: typeof surat.suratSebelumnya
  ): SurahAdjacentRef | null => {
    if (!ref) return null;
    return {
      nomor: ref.nomor,
      namaLatin: ref.namaLatin,
      nama: ref.nama,
      jumlahAyat: ref.jumlahAyat,
    };
  };

  return {
    nomor: surat.nomor,
    nama: surat.nama,
    namaLatin: surat.namaLatin,
    jumlahAyat: surat.jumlahAyat,
    tempatTurun: surat.tempatTurun,
    arti: surat.arti,
    deskripsi: surat.deskripsi,
    audioFull: Object.fromEntries(Object.entries(surat.audioFull)),
    verses: surat.ayat.map((a) => ({
      nomorAyat: a.nomorAyat,
      teksArab: a.teksArab,
      teksLatin: a.teksLatin,
      teksIndonesia: a.teksIndonesia,
      audio: Object.fromEntries(Object.entries(a.audio)),
    })),
    suratSebelumnya: toAdjacent(surat.suratSebelumnya),
    suratSelanjutnya: toAdjacent(surat.suratSelanjutnya),
  };
}

export async function getCachedSuratTafsir(nomor: number): Promise<Map<number, string> | null> {
  "use cache";

  const tafsir = await withTimeout(quran.getTafsir(nomor), `getTafsir(${nomor})`).catch(() => null);
  if (!tafsir?.tafsir?.length) {
    // A temporary tafsir outage must not be cached alongside the surat.
    cacheLife("seconds");
    return null;
  }

  cacheLife("days");
  return new Map(tafsir.tafsir.map((item) => [item.ayat, item.teks]));
}
