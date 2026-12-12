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
