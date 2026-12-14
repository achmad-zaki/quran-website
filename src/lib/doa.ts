export interface DoaItem {
  id: number;
  nama: string;
  ar: string;
  tr: string;
  idn: string;
  tentang: string;
  grup: string;
  tag: string[];
}

export interface DoaGroupSummary {
  name: string;
  count: number;
}

export function parseDoaId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : null;
}

export interface SurahRefSummary {
  nomor: number;
  namaLatin: string;
}

export type TentangSegment =
  | { type: "text"; text: string }
  | { type: "surah-link"; text: string; href: string };

export function parseDoaList(payload: unknown): DoaItem[] {
  if (
    !payload ||
    typeof payload !== "object" ||
    (payload as { status?: unknown }).status !== "success" ||
    !Array.isArray((payload as { data?: unknown }).data)
  ) {
    throw new Error("Data doa tidak tersedia");
  }

  const rawList = (payload as { data: unknown[] }).data;
  const items: DoaItem[] = [];

  for (const entry of rawList) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    const id = Number(record.id);
    const nama = typeof record.nama === "string" ? record.nama.trim() : "";
    const ar = typeof record.ar === "string" ? record.ar.trim() : "";
    const tr = typeof record.tr === "string" ? record.tr.trim() : "";
    const idn = typeof record.idn === "string" ? record.idn.trim() : "";

    if (!Number.isInteger(id) || id < 1 || !nama || !ar || !idn) continue;

    const tentang = typeof record.tentang === "string" ? record.tentang.trim() : "";
    const grupRaw = typeof record.grup === "string" ? record.grup.trim() : "";
    const grup = grupRaw || "Lainnya";
    const tag = Array.isArray(record.tag)
      ? record.tag.filter((t): t is string => typeof t === "string" && t.trim() !== "").map((t) => t.trim())
      : [];

    items.push({ id, nama, ar, tr, idn, tentang, grup, tag });
  }

  if (items.length === 0) {
    throw new Error("Daftar doa kosong");
  }

  return items;
}

export function extractDoaGroups(items: DoaItem[]): DoaGroupSummary[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item.grup, (counts.get(item.grup) ?? 0) + 1);
  }
  return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
}

export function filterDoaList(
  items: DoaItem[],
  query: string,
  group = "semua"
): DoaItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (group !== "semua" && item.grup !== group) return false;
    if (!q) return true;
    return (
      item.nama.toLowerCase().includes(q) ||
      item.idn.toLowerCase().includes(q) ||
      item.grup.toLowerCase().includes(q) ||
      item.tag.some((t) => t.toLowerCase().includes(q)) ||
      String(item.id) === q
    );
  });
}

const SURAH_KEY_ALIASES: Record<string, string> = {
  kahfi: "kahf",
};

function normalizeSurahKey(value: string): string {
  const cleaned = value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
  const withoutPrefix = cleaned.replace(
    /^(?:al|an|ar|as|ash|asy|at|az|ad)(?=[a-z0-9]{3,})/,
    ""
  );
  const normalized = withoutPrefix
    .replace(/sh/g, "s")
    .replace(/k(?=[mn])/g, "")
    .replace(/(.)\1+/g, "$1");
  return SURAH_KEY_ALIASES[normalized] ?? normalized;
}

function buildSurahLookup(surahs: SurahRefSummary[]) {
  const byKey = new Map<string, number>();
  const byNomor = new Map<number, string>();
  for (const surah of surahs) {
    if (surah.nomor < 1 || surah.nomor > 114) continue;
    byNomor.set(surah.nomor, normalizeSurahKey(surah.namaLatin));
    byKey.set(normalizeSurahKey(surah.namaLatin), surah.nomor);
  }
  return { byKey, byNomor };
}

function pushTextSegment(segments: TentangSegment[], text: string) {
  if (!text) return;
  const last = segments[segments.length - 1];
  if (last?.type === "text") {
    last.text += text;
  } else {
    segments.push({ type: "text", text });
  }
}

const TENTANG_REF_RE =
  /(?:QS\.?\s*[A-Za-z'’\-]+(?:\s+[A-Za-z'’\-]+){0,2}|[A-Za-z'’\-]+(?:\s+[A-Za-z'’\-]+)?)\s*\[(\d{1,3})\]\s*:\s*(\d{1,3})(?:\s*-\s*\d{1,3})?|QS\.?\s*([A-Za-z'’\-]+(?:\s+[A-Za-z'’\-]+)?)\s*:\s*(\d{1,3})(?:\s*-\s*\d{1,3})?|\bsur(?:at|ah)\s+([A-Za-z'’\-]+(?:\s+[A-Za-z'’\-]+)?)/gi;

/**
 * Splits doa source/description text into plain text and clickable surah/ayat links.
 */
export function parseTentangSegments(
  tentang: string,
  surahs: SurahRefSummary[]
): TentangSegment[] {
  if (!tentang) return [];

  const { byKey, byNomor } = buildSurahLookup(surahs);
  const segments: TentangSegment[] = [];
  let cursor = 0;

  for (const match of tentang.matchAll(TENTANG_REF_RE)) {
    const fullMatch = match[0];
    const start = match.index ?? 0;

    if (start > cursor) {
      pushTextSegment(segments, tentang.slice(cursor, start));
    }

    const bracketSurah = match[1];
    const bracketAyat = match[2];
    const qsSurahName = match[3];
    const qsAyat = match[4];
    const bareSurahName = match[5];

    if (bracketSurah && bracketAyat) {
      const nomor = Number(bracketSurah);
      const ayat = Number(bracketAyat);
      if (nomor >= 1 && nomor <= 114 && ayat >= 1) {
        let linkText = fullMatch;
        let leadingText = "";

        // Trim an unrelated preceding word when two words were captured without "QS."
        const expectedKey = byNomor.get(nomor);
        if (expectedKey && !/^QS\.?/i.test(fullMatch)) {
          const bracketIdx = fullMatch.indexOf("[");
          const prefix = fullMatch.slice(0, bracketIdx).trimEnd();
          const words = prefix.split(/\s+/);
          if (words.length === 2 && normalizeSurahKey(prefix) !== expectedKey) {
            const secondWord = words[1] ?? "";
            if (normalizeSurahKey(secondWord) === expectedKey) {
              const splitAt = fullMatch.indexOf(secondWord);
              leadingText = fullMatch.slice(0, splitAt);
              linkText = fullMatch.slice(splitAt);
            }
          }
        }

        if (leadingText) pushTextSegment(segments, leadingText);
        segments.push({
          type: "surah-link",
          text: linkText,
          href: `/surat/${nomor}#ayat-${ayat}`,
        });
        cursor = start + fullMatch.length;
        continue;
      }
    } else if (qsSurahName && qsAyat) {
      const ayat = Number(qsAyat);
      const nomor = byKey.get(normalizeSurahKey(qsSurahName));
      if (nomor && ayat >= 1) {
        segments.push({
          type: "surah-link",
          text: fullMatch,
          href: `/surat/${nomor}#ayat-${ayat}`,
        });
        cursor = start + fullMatch.length;
        continue;
      }
    } else if (bareSurahName) {
      const words = bareSurahName.trim().split(/\s+/);
      let nomor = byKey.get(normalizeSurahKey(bareSurahName));
      let matchedText = fullMatch;

      if (!nomor && words.length > 1) {
        const firstWord = words[0] ?? "";
        const singleNomor = byKey.get(normalizeSurahKey(firstWord));
        if (singleNomor) {
          nomor = singleNomor;
          const prefixMatch = fullMatch.match(/^sur(?:at|ah)\s+/i);
          matchedText = `${prefixMatch?.[0] ?? ""}${firstWord}`;
        }
      }

      if (nomor) {
        segments.push({
          type: "surah-link",
          text: matchedText,
          href: `/surat/${nomor}`,
        });
        cursor = start + matchedText.length;
        continue;
      }
    }

    pushTextSegment(segments, fullMatch);
    cursor = start + fullMatch.length;
  }

  if (cursor < tentang.length) {
    pushTextSegment(segments, tentang.slice(cursor));
  }

  return segments;
}
