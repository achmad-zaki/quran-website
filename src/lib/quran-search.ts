import { EQuran } from "equran";

export const quran = new EQuran();

export interface AyatSearchItem {
  idSurat: number;
  namaSurat: string;
  namaSuratArab: string;
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  terjemahanId: string;
  audioUrl: string;
  skor?: number;
}

export interface SurahSearchItem {
  nomor: number;
  nama: string;
  namaLatin: string;
  arti: string;
  jumlahAyat: number;
  tempatTurun: string;
}

export interface AyatSearchResponse {
  query: string;
  mode: "referensi" | "semantik" | "surat";
  results: AyatSearchItem[];
  surahs?: SurahSearchItem[];
}

export function parseAyatRef(
  input: string
): { surat: number; ayat: number } | null {
  const match = input
    .trim()
    .match(/^(?:qs\.?\s*)?(\d{1,3})\s*[:.]\s*(\d{1,3})$/i);
  if (!match) return null;

  const surat = Number(match[1]);
  const ayat = Number(match[2]);
  if (surat < 1 || surat > 114 || ayat < 1) return null;
  return { surat, ayat };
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

interface VectorApiHit {
  skor?: number;
  data?: {
    id_surat?: number;
    nama_surat?: string;
    nama_surat_arab?: string;
    nomor_ayat?: number;
    teks_arab?: string;
    teks_latin?: string;
    terjemahan_id?: string;
  };
}

function normalizeSurahText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function stripArabicPrefix(normalized: string): string {
  return normalized.replace(/^(?:al|ash|asy|ar|at|an|ad|az|as)(?=[a-z0-9]{3,})/, "");
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

export function matchSurahsByName(
  rawQuery: string,
  surahs: SurahSearchItem[]
): SurahSearchItem[] {
  const cleaned = rawQuery
    .trim()
    .replace(/^(?:surat|surah|qs\.?)\s+/i, "");
  const normQuery = normalizeSurahText(cleaned);
  if (normQuery.length < 3) return [];
  const bareQuery = stripArabicPrefix(normQuery);

  const scored: Array<{ surah: SurahSearchItem; score: number }> = [];

  for (const surah of surahs) {
    const full = normalizeSurahText(surah.namaLatin);
    const bare = stripArabicPrefix(full);
    const targets = bare !== full ? [full, bare] : [full];

    let best = 0;
    for (const target of targets) {
      if (normQuery === target || bareQuery === target) {
        best = Math.max(best, 100);
      } else if (
        target.startsWith(normQuery) ||
        (bareQuery.length >= 3 && target.startsWith(bareQuery)) ||
        (target.length >= 5 && normQuery.startsWith(target))
      ) {
        best = Math.max(best, 80);
      } else if (normQuery.length >= 4 && target.includes(normQuery)) {
        best = Math.max(best, 65);
      } else if (target.length >= 5 && normQuery.length >= 4) {
        const dist = levenshtein(normQuery, target);
        const maxDist = target.length >= 7 ? 2 : 1;
        if (dist <= maxDist) {
          best = Math.max(best, 50 - dist * 10);
        }
      }
    }

    if (best > 0) {
      scored.push({ surah, score: best });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.surah.nomor - b.surah.nomor)
    .map((item) => item.surah);
}

export async function searchAyat(rawQuery: string): Promise<AyatSearchResponse> {
  const query = rawQuery.trim();
  if (!query) {
    return { query: "", mode: "semantik", results: [] };
  }

  const ref = parseAyatRef(query);
  if (ref) {
    const surah = await quran.getSurat(ref.surat);
    const found = surah.ayat.find((item) => item.nomorAyat === ref.ayat);
    if (!found) {
      return { query, mode: "referensi", results: [] };
    }
    return {
      query,
      mode: "referensi",
      results: [
        {
          idSurat: surah.nomor,
          namaSurat: surah.namaLatin,
          namaSuratArab: surah.nama,
          nomorAyat: found.nomorAyat,
          teksArab: found.teksArab,
          teksLatin: found.teksLatin,
          terjemahanId: found.teksIndonesia,
          audioUrl:
            found.audio["05"] ?? buildAyatAudioUrl(surah.nomor, found.nomorAyat),
        },
      ],
    };
  }

  try {
    const directMatches = await quran.searchSurat(query);
    const matchedSurahs =
      directMatches.length > 0
        ? directMatches
        : matchSurahsByName(query, await quran.getAllSurat());

    if (matchedSurahs.length > 0) {
      return {
        query,
        mode: "surat",
        results: [],
        surahs: matchedSurahs.slice(0, 6).map((s) => ({
          nomor: s.nomor,
          nama: s.nama,
          namaLatin: s.namaLatin,
          arti: s.arti,
          jumlahAyat: s.jumlahAyat,
          tempatTurun: s.tempatTurun,
        })),
      };
    }
  } catch {
    // Continue to semantic search if surah search fails.
  }

  try {
    const res = await fetch("https://equran.id/api/vector", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cari: query, batas: 6, tipe: ["ayat"] }),
      signal: AbortSignal.timeout(8000),
    });

    if (res.ok) {
      const json = (await res.json()) as { hasil?: VectorApiHit[] };
      const hits = (json.hasil ?? [])
        .filter((h) => h.data?.id_surat && h.data?.nomor_ayat && h.data?.teks_arab)
        .map((h) => {
          const d = h.data!;
          const idSurat = d.id_surat!;
          const nomorAyat = d.nomor_ayat!;
          return {
            idSurat,
            namaSurat: d.nama_surat ?? `Surat ${idSurat}`,
            namaSuratArab: d.nama_surat_arab ?? "",
            nomorAyat,
            teksArab: d.teks_arab!,
            teksLatin: d.teks_latin ?? "",
            terjemahanId: d.terjemahan_id ?? "",
            audioUrl: buildAyatAudioUrl(idSurat, nomorAyat),
            skor: h.skor,
          };
        });

      if (hits.length > 0) {
        return { query, mode: "semantik", results: hits };
      }
    }
  } catch {
    // Fallback to surah name/meaning search when vector API times out or hits rate limit.
  }

  const matchedSurahs = (await quran.searchSurat(query)).slice(0, 6);
  if (matchedSurahs.length === 0) {
    return { query, mode: "semantik", results: [] };
  }

  return {
    query,
    mode: "surat",
    results: [],
    surahs: matchedSurahs.map((s) => ({
      nomor: s.nomor,
      nama: s.nama,
      namaLatin: s.namaLatin,
      arti: s.arti,
      jumlahAyat: s.jumlahAyat,
      tempatTurun: s.tempatTurun,
    })),
  };
}
