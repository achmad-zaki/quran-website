export interface QariOption {
  id: string;
  name: string;
}

export interface SurahSummary {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
}

export interface SurahReaderVerse {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audio: Record<string, string>;
}

export interface SurahAdjacentRef {
  nomor: number;
  namaLatin: string;
  nama: string;
  jumlahAyat: number;
}

export interface SurahReaderData {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
  deskripsi: string;
  audioFull: Record<string, string>;
  verses: SurahReaderVerse[];
  suratSebelumnya: SurahAdjacentRef | null;
  suratSelanjutnya: SurahAdjacentRef | null;
}

export const QARI_OPTIONS: QariOption[] = [
  { id: "05", name: "Misyari Rasyid Al-Afasi" },
  { id: "03", name: "Abdurrahman as-Sudais" },
  { id: "06", name: "Yasser Al-Dosari" },
  { id: "01", name: "Abdullah Al-Juhany" },
  { id: "02", name: "Abdul Muhsin Al-Qasim" },
  { id: "04", name: "Ibrahim Al-Dossari" },
];

export function getQariList(): QariOption[] {
  return QARI_OPTIONS;
}

const QARI_CDN_FOLDERS: Record<string, string> = {
  "01": "Abdullah-Al-Juhany",
  "02": "Abdul-Muhsin-Al-Qasim",
  "03": "Abdurrahman-as-Sudais",
  "04": "Ibrahim-Al-Dossari",
  "05": "Misyari-Rasyid-Al-Afasi",
  "06": "Yasser-Al-Dosari",
};

export function buildAyatAudioUrl(
  idSurat: number,
  nomorAyat: number,
  qariId = "05"
): string {
  const s = String(idSurat).padStart(3, "0");
  const a = String(nomorAyat).padStart(3, "0");
  const folder = QARI_CDN_FOLDERS[qariId] ?? QARI_CDN_FOLDERS["05"];
  return `https://cdn.equran.id/audio-partial/${folder}/${s}${a}.mp3`;
}

export function parseSurahNumber(raw: string): number | null {
  if (!/^\d{1,3}$/.test(raw.trim())) return null;
  const num = Number(raw.trim());
  if (!Number.isInteger(num) || num < 1 || num > 114) return null;
  return num;
}

export function filterSurahs(
  surahs: SurahSummary[],
  query: string,
  tempatTurun: "semua" | "Mekah" | "Madinah" = "semua"
): SurahSummary[] {
  const q = query.trim().toLowerCase();
  return surahs.filter((s) => {
    if (tempatTurun !== "semua" && s.tempatTurun !== tempatTurun) return false;
    if (!q) return true;
    return (
      s.namaLatin.toLowerCase().includes(q) ||
      s.arti.toLowerCase().includes(q) ||
      String(s.nomor) === q
    );
  });
}

const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

export function toArabicNumerals(value: number | string): string {
  return String(value).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

export function stripArabicPrefix(normalized: string): string {
  return normalized.replace(/^(?:al|ash|asy|ar|at|an|ad|az|as)(?=[a-z0-9]{3,})/, "");
}
