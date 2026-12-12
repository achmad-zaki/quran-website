"use client";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { filterSurahs, type SurahSummary } from "@/lib/quran-helpers";
import { RiCloseLine, RiSearchLine } from "@remixicon/react";
import Link from "next/link";
import * as React from "react";

type FilterType = "semua" | "Mekah" | "Madinah";

export function SurahExplorer({
  surahs,
  loadFailed = false,
}: {
  surahs: SurahSummary[];
  loadFailed?: boolean;
}) {
  const [filter, setFilter] = React.useState<FilterType>("semua");
  const [keyword, setKeyword] = React.useState("");
  const [showAll, setShowAll] = React.useState(false);

  const filtered = React.useMemo(
    () => filterSurahs(surahs, keyword, filter),
    [surahs, filter, keyword]
  );

  const visible = showAll || keyword.trim() ? filtered : filtered.slice(0, 12);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="inline-flex w-fit gap-1 rounded-2xl border border-border bg-card p-1.5">
          {(["semua", "Mekah", "Madinah"] as const).map((tab) => (
            <Button
              key={tab}
              type="button"
              variant={filter === tab ? "default" : "ghost"}
              size="sm"
              onClick={() => setFilter(tab)}
              className="rounded-xl px-4 text-sm capitalize"
            >
              {tab === "semua" ? "Semua (114)" : tab}
            </Button>
          ))}
        </div>

        <InputGroup className="h-10 w-full rounded-xl bg-card sm:w-72">
          <InputGroupAddon align="inline-start">
            <RiSearchLine />
          </InputGroupAddon>
          <InputGroupInput
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Filter nama atau nomor surat..."
            aria-label="Filter nama atau nomor surat"
          />
          {keyword && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                onClick={() => setKeyword("")}
                aria-label="Hapus kata kunci"
              >
                <RiCloseLine />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
      </div>

      {loadFailed ? (
        <div
          role="alert"
          className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-destructive"
        >
          Gagal memuat daftar surat dari eQuran.id. Silakan muat ulang halaman beberapa saat lagi.
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          {keyword.trim()
            ? `Surat tidak ditemukan untuk filter “${keyword}”.`
            : "Tidak ada surat yang cocok dengan filter yang dipilih."}
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((s) => (
            <Link
              key={s.nomor}
              href={`/surat/${s.nomor}`}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 text-left shadow-xs transition-colors hover:border-primary/40"
            >
              <div className="flex items-center gap-3.5">
                <span className="font-serif flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-base font-medium text-primary tabular-nums">
                  {s.nomor}
                </span>
                <div>
                  <p className="font-semibold text-foreground transition-colors group-hover:text-primary">
                    {s.namaLatin}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {s.arti} ·{" "}
                    <span className="tabular-nums">{s.jumlahAyat}</span> ayat
                  </p>
                </div>
              </div>

              <span
                dir="rtl"
                lang="ar"
                className="font-arabic text-xl text-foreground"
              >
                {s.nama}
              </span>
            </Link>
          ))}
        </div>
      )}

      {!keyword.trim() && filtered.length > 12 && (
        <div className="flex justify-center pt-1">
          <Button
            variant="outline"
            size="lg"
            onClick={() => setShowAll((prev) => !prev)}
            className="px-6 py-5 bg-card"
          >
            {showAll
              ? "Tampilkan Lebih Ringkas"
              : `Tampilkan Semua ${filtered.length} Surat`}
          </Button>
        </div>
      )}
    </div>
  );
}
