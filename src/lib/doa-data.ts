import { cacheLife } from "next/cache";
import { parseDoaList, type DoaItem } from "@/lib/doa";

const DOA_API_URL = "https://equran.id/api/doa";

export async function getCachedAllDoa(): Promise<DoaItem[]> {
  "use cache";
  cacheLife("days");

  const response = await fetch(DOA_API_URL, {
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`Gagal memuat daftar doa (${response.status})`);
  }

  const payload: unknown = await response.json();
  return parseDoaList(payload);
}
