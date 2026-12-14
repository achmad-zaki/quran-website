import { DoaDetail } from "@/components/doa-detail";
import { FloatingNavbar } from "@/components/floating-navbar";
import { parseDoaId } from "@/lib/doa";
import { getCachedAllDoa } from "@/lib/doa-data";
import { getCachedAllSurat } from "@/lib/quran-data";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

const POPULAR_DOA_IDS = [1, 2, 3, 4, 5, 6];

export function generateStaticParams() {
  return POPULAR_DOA_IDS.map((id) => ({ id: String(id) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/doa/[id]">): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseDoaId(id);
  if (!parsed) {
    return { title: "Doa Tidak Ditemukan — Nurul Quran" };
  }

  try {
    const items = await getCachedAllDoa();
    const doa = items.find((item) => item.id === parsed);
    if (!doa) {
      return { title: "Doa Tidak Ditemukan — Nurul Quran" };
    }
    return {
      title: `${doa.nama} — Doa & Dzikir | Nurul Quran`,
      description: `Baca ${doa.nama} (${doa.grup}) lengkap dengan teks Arab, transliterasi Latin, terjemahan Indonesia, dan sumber riwayat.`,
    };
  } catch {
    return { title: `Doa #${parsed} — Nurul Quran` };
  }
}

async function DoaDetailSection({
  params,
}: Pick<PageProps<"/doa/[id]">, "params">) {
  const { id } = await params;
  const parsed = parseDoaId(id);
  if (!parsed) {
    notFound();
  }

  const [items, surahList] = await Promise.all([
    getCachedAllDoa(),
    getCachedAllSurat().catch(() => []),
  ]);

  const index = items.findIndex((item) => item.id === parsed);
  if (index === -1) {
    notFound();
  }

  const doa = items[index]!;
  const prevDoa = index > 0 ? items[index - 1]! : null;
  const nextDoa = index < items.length - 1 ? items[index + 1]! : null;
  const surahs = surahList.map((s) => ({ nomor: s.nomor, namaLatin: s.namaLatin }));

  return (
    <DoaDetail
      doa={doa}
      surahs={surahs}
      prevDoa={prevDoa ? { id: prevDoa.id, nama: prevDoa.nama } : null}
      nextDoa={nextDoa ? { id: nextDoa.id, nama: nextDoa.nama } : null}
    />
  );
}

function DoaDetailFallback() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex animate-pulse flex-col gap-3 border-b border-border/70 pb-6">
        <div className="h-6 w-32 rounded-full bg-muted" />
        <div className="h-10 w-3/4 max-w-md rounded-md bg-muted" />
      </div>
      <div className="h-64 animate-pulse rounded-3xl border border-border bg-card" />
    </div>
  );
}

export default function DoaDetailPage(props: PageProps<"/doa/[id]">) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <FloatingNavbar variant="sticky" doaActive />

      <main className="flex-1">
        <Suspense fallback={<DoaDetailFallback />}>
          <DoaDetailSection params={props.params} />
        </Suspense>
      </main>
    </div>
  );
}
