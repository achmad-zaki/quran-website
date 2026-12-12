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

export async function getCachedAllSurat(): Promise<SurahSummary[]> {
  "use cache";
  cacheLife("days");
  const allSurat = await quran.getAllSurat();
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

  const { surat, tafsir } = await quran.getSuratWithTafsir(nomor);
  const tafsirMap = new Map<number, string>();
  for (const item of tafsir?.tafsir ?? []) {
    tafsirMap.set(item.ayat, item.teks);
  }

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
      tafsir: tafsirMap.get(a.nomorAyat),
    })),
    suratSebelumnya: toAdjacent(surat.suratSebelumnya),
    suratSelanjutnya: toAdjacent(surat.suratSelanjutnya),
  };
}
