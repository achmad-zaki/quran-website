import { EQuran } from "equran";
import { buildAyatAudioUrl, stripArabicPrefix } from "./quran-helpers.ts";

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
  semanticUnavailable?: true;
}

const AYAT_REF_PATTERN = /^(?:qs\.?\s*)?(-?\d+)\s*[:.]\s*(-?\d+)$/i;
const SURAH_PREFIX = /^(?:surat|surah|qs\.?)\s+/i;

export function parseAyatRef(
  input: string
): { surat: number; ayat: number } | null {
  const match = input.trim().match(AYAT_REF_PATTERN);
  if (!match || match[1].length > 3 || match[2].length > 3) return null;

  const surat = Number(match[1]);
  const ayat = Number(match[2]);
  if (surat < 1 || surat > 114 || ayat < 1) return null;
  return { surat, ayat };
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

function normalizeExactName(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "");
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
    .replace(SURAH_PREFIX, "");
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

function summarizeSurah({ nomor, nama, namaLatin, arti, jumlahAyat, tempatTurun }: SurahSearchItem): SurahSearchItem {
  return { nomor, nama, namaLatin, arti, jumlahAyat, tempatTurun };
}

export async function searchAyat(rawQuery: string): Promise<AyatSearchResponse> {
  const query = rawQuery.trim();
  if (!query) {
    return { query: "", mode: "semantik", results: [] };
  }

  const ref = parseAyatRef(query);
  if (!ref && AYAT_REF_PATTERN.test(query)) {
    return { query, mode: "referensi", results: [] };
  }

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

  const surahRequested = SURAH_PREFIX.test(query);
  const surahQuery = query.replace(SURAH_PREFIX, "");
  let suggestions: SurahSearchItem[] | undefined;
  let surahLookupFailed = false;
  try {
    const directMatches = await quran.searchSurat(surahQuery);
    const exactName = normalizeExactName(surahQuery);
    const candidates = directMatches.length > 0 ? directMatches : await quran.getAllSurat();
    const exactMatches = candidates.filter(({ nama, namaLatin }) =>
      exactName !== "" && (normalizeExactName(namaLatin) === exactName || normalizeExactName(nama) === exactName)
    );
    const matchedSurahs = exactMatches.length > 0 ? exactMatches
      : directMatches.length > 0 ? directMatches : matchSurahsByName(surahQuery, candidates);

    if (surahRequested || exactMatches.length > 0) {
      return {
        query,
        mode: "surat",
        results: [],
        surahs: matchedSurahs.slice(0, 6).map(summarizeSurah),
      };
    }
    suggestions = matchedSurahs.slice(0, 6).map(summarizeSurah);
  } catch (error) {
    if (surahRequested) throw error;
    surahLookupFailed = true;
  }

  let vectorError: Error | undefined;
  try {
    const res = await fetch("https://equran.id/api/vector", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cari: query, batas: 6, tipe: ["ayat"] }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) throw new Error(`Vector API returned HTTP ${res.status}`);

    const json = (await res.json()) as { hasil?: VectorApiHit[] } | null;
    if (!Array.isArray(json?.hasil)) throw new Error("Invalid vector API response");

    const hits = json.hasil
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
      return { query, mode: "semantik", results: hits, ...(suggestions?.length && { surahs: suggestions }) };
    }
  } catch (error) {
    vectorError = new Error("Semantic search failed", { cause: error });
  }

  if (!suggestions && !surahLookupFailed) {
    try {
      suggestions = (await quran.searchSurat(surahQuery)).slice(0, 6).map(summarizeSurah);
    } catch {
      suggestions = [];
    }
  }
  const safeSuggestions = suggestions ?? [];
  if (vectorError && !safeSuggestions.length) throw vectorError;

  return {
    query,
    mode: "semantik",
    results: [],
    ...(safeSuggestions.length && { surahs: safeSuggestions }),
    ...(vectorError && { semanticUnavailable: true }),
  };
}
