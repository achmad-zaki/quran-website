import { DoaExplorer } from "@/components/doa-explorer";
import { FloatingNavbar } from "@/components/floating-navbar";
import type { DoaItem } from "@/lib/doa";
import { getCachedAllDoa } from "@/lib/doa-data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Kumpulan Doa & Dzikir Harian — Nurul Quran",
  description:
    "Jelajahi ratusan doa harian dan dzikir lengkap dengan teks Arab, transliterasi Latin, terjemahan Indonesia, dan sumber hadits.",
};

async function DoaExplorerSection() {
  let items: DoaItem[] = [];
  let loadFailed = false;
  try {
    items = await getCachedAllDoa();
  } catch {
    loadFailed = true;
  }

  return <DoaExplorer items={items} loadFailed={loadFailed} />;
}

function DoaExplorerFallback() {
  return (
    <div className="flex flex-col gap-4">
      <div className="h-11 w-full rounded-2xl bg-muted sm:max-w-md" />
      <div className="flex gap-2 overflow-hidden">
        <div className="h-8 w-24 shrink-0 rounded-full bg-muted" />
        <div className="h-8 w-28 shrink-0 rounded-full bg-muted" />
        <div className="h-8 w-28 shrink-0 rounded-full bg-muted" />
      </div>
      <div className="h-24 animate-pulse rounded-2xl border border-border bg-card" />
      <div className="h-24 animate-pulse rounded-2xl border border-border bg-card" />
      <div className="h-24 animate-pulse rounded-2xl border border-border bg-card" />
    </div>
  );
}

export default function DoaPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <FloatingNavbar variant="sticky" doaActive />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:gap-8 sm:px-6 sm:py-12">
        <header className="flex flex-col gap-2">
          <h1 className="font-heading text-4xl font-medium sm:text-5xl">
            Doa &amp; Dzikir
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Kumpulan doa sehari-hari beserta teks Arab, bacaan Latin, terjemahan
            Indonesia, dan sumber riwayat.
          </p>
        </header>

        <Suspense fallback={<DoaExplorerFallback />}>
          <DoaExplorerSection />
        </Suspense>
      </main>
    </div>
  );
}
