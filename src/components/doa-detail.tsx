"use client";

import { Button } from "@/components/ui/button";
import {
  parseTentangSegments,
  type DoaItem,
  type SurahRefSummary,
} from "@/lib/doa";
import { useReadingSize } from "@/lib/reading-preferences";
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiCheckLine,
  RiFileCopyLine,
} from "@remixicon/react";
import Link from "next/link";
import * as React from "react";

export function DoaDetail({
  doa,
  surahs = [],
  prevDoa,
  nextDoa,
}: {
  doa: DoaItem;
  surahs?: SurahRefSummary[];
  prevDoa?: Pick<DoaItem, "id" | "nama"> | null;
  nextDoa?: Pick<DoaItem, "id" | "nama"> | null;
}) {
  const { scale } = useReadingSize();
  const [copied, setCopied] = React.useState(false);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const copyDoa = async () => {
    const parts = [doa.nama, doa.ar];
    if (doa.tr) parts.push(doa.tr);
    parts.push(`"${doa.idn}"`);
    if (doa.tentang) parts.push(`(${doa.tentang})`);

    try {
      await navigator.clipboard.writeText(parts.join("\n\n"));
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors in restricted contexts.
    }
  };

  return (
    <div
      className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:gap-8 sm:px-6 sm:py-12"
      style={{ "--reading-scale": scale } as React.CSSProperties}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
          <Link href="/doa">
            <RiArrowLeftLine data-icon="inline-start" aria-hidden="true" />
            <span>Semua Doa</span>
          </Link>
        </Button>

        <Button type="button" variant="outline" size="sm" onClick={() => void copyDoa()}>
          {copied ? (
            <RiCheckLine aria-hidden="true" className="text-primary" data-icon="inline-start" />
          ) : (
            <RiFileCopyLine aria-hidden="true" data-icon="inline-start" />
          )}
          <span>{copied ? "Tersalin" : "Salin Doa"}</span>
        </Button>
      </div>

      <header className="flex flex-col gap-3 border-b border-border/70 pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-serif inline-flex size-8 items-center justify-center rounded-lg bg-accent text-sm font-medium text-primary tabular-nums">
            {doa.id}
          </span>
          <Link
            href={`/doa?grup=${encodeURIComponent(doa.grup)}`}
            className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
          >
            {doa.grup}
          </Link>
        </div>

        <h1 className="font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
          {doa.nama}
        </h1>
      </header>

      <article className="flex flex-col gap-6 rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-8">
        <p
          dir="rtl"
          lang="ar"
          className="font-arabic text-right text-[length:calc(1.85rem*var(--reading-scale))] leading-[2.35] text-foreground [overflow-wrap:anywhere] sm:text-[length:calc(2.25rem*var(--reading-scale))]"
        >
          {doa.ar}
        </p>

        {doa.tr && (
          <p className="text-[length:calc(1rem*var(--reading-scale))] leading-relaxed text-primary italic">
            {doa.tr}
          </p>
        )}

        <p className="text-[length:calc(1.05rem*var(--reading-scale))] leading-relaxed text-foreground/90">
          {doa.idn}
        </p>

        {doa.tentang && (
          <div className="rounded-2xl bg-muted/60 px-4 py-3.5 text-xs leading-relaxed whitespace-pre-line text-muted-foreground sm:text-sm">
            <span className="font-semibold text-foreground">Sumber / Keterangan: </span>
            {parseTentangSegments(doa.tentang, surahs).map((segment, index) =>
              segment.type === "surah-link" ? (
                <Link
                  key={`${doa.id}-ref-${index}`}
                  href={segment.href}
                  className="font-medium text-primary underline underline-offset-2 transition-colors hover:text-primary/80"
                >
                  {segment.text}
                </Link>
              ) : (
                <React.Fragment key={`${doa.id}-txt-${index}`}>
                  {segment.text}
                </React.Fragment>
              )
            )}
          </div>
        )}
      </article>

      {(prevDoa || nextDoa) && (
        <nav
          aria-label="Navigasi doa"
          className="grid gap-3 pt-2 sm:grid-cols-2"
        >
          {prevDoa ? (
            <Link
              href={`/doa/${prevDoa.id}`}
              className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/40"
            >
              <RiArrowLeftLine
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-primary"
              />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Doa Sebelumnya</p>
                <p className="truncate font-serif text-sm font-medium text-foreground group-hover:text-primary">
                  {prevDoa.nama}
                </p>
              </div>
            </Link>
          ) : (
            <div />
          )}

          {nextDoa && (
            <Link
              href={`/doa/${nextDoa.id}`}
              className="group flex items-center justify-end gap-3 rounded-2xl border border-border bg-card p-4 text-right transition-colors hover:border-primary/40"
            >
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Doa Berikutnya</p>
                <p className="truncate font-serif text-sm font-medium text-foreground group-hover:text-primary">
                  {nextDoa.nama}
                </p>
              </div>
              <RiArrowRightLine
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
              />
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
