"use client";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import type { SurahSummary } from "@/lib/quran-helpers";
import { cn } from "@/lib/utils";
import { RiCloseLine, RiMenuLine, RiSearchLine } from "@remixicon/react";
import Link from "next/link";
import { Dialog as DialogPrimitive } from "radix-ui";
import * as React from "react";

interface MobileSurahSidebarProps {
  allSurahs: SurahSummary[];
  currentSurahNumber: number;
  currentSurahName: string;
  totalVerses: number;
}

type SidebarTab = "surat" | "ayat";

export function MobileSurahSidebar({
  allSurahs,
  currentSurahNumber,
  currentSurahName,
  totalVerses,
}: MobileSurahSidebarProps) {
  const [open, setOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<SidebarTab>("surat");
  const [surahSearch, setSurahSearch] = React.useState("");
  const [ayatSearch, setAyatSearch] = React.useState("");
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);

  const filteredSurahs = React.useMemo(() => {
    const query = surahSearch.trim().toLowerCase();
    if (!query) return allSurahs;
    return allSurahs.filter(
      (s) =>
        s.namaLatin.toLowerCase().includes(query) ||
        s.arti.toLowerCase().includes(query) ||
        String(s.nomor).includes(query)
    );
  }, [allSurahs, surahSearch]);

  const filteredVerses = React.useMemo(() => {
    const query = ayatSearch.trim();
    const verses = Array.from({ length: totalVerses }, (_, i) => i + 1);
    if (!query) return verses;
    return verses.filter((num) => String(num).includes(query));
  }, [totalVerses, ayatSearch]);

  const handleSelectVerse = (verseNumber: number) => {
    setOpen(false);
    // Wait for Radix Dialog to release body scroll lock before scrolling
    window.setTimeout(() => {
      document
        .getElementById(`ayat-${verseNumber}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="h-11 w-11 shrink-0 rounded-full sm:hidden"
          aria-label="Buka navigasi surat dan ayat"
        >
          <RiMenuLine aria-hidden="true" />
        </Button>
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/60 duration-150 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Content
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            closeButtonRef.current?.focus();
          }}
          className="fixed inset-y-0 left-0 z-50 flex h-full w-80 max-w-[85vw] flex-col border-r border-border bg-card text-card-foreground shadow-xl outline-none duration-150 data-open:animate-in data-open:slide-in-from-left data-closed:animate-out data-closed:slide-out-to-left"
        >
          <div className="flex items-center justify-between border-b border-border/70 px-4 py-3.5">
            <DialogPrimitive.Title className="font-serif text-lg font-medium text-foreground">
              {activeTab === "surat" ? "Daftar Surat" : `Ayat · ${currentSurahName}`}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <Button
                ref={closeButtonRef}
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Tutup navigasi"
              >
                <RiCloseLine aria-hidden="true" />
              </Button>
            </DialogPrimitive.Close>
          </div>

          <div className="border-b border-border/70 px-3 pt-2.5 pb-3">
            <div
              role="tablist"
              aria-label="Navigasi surat atau ayat"
              className="mb-2.5 grid grid-cols-2 gap-1 rounded-full bg-muted p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "surat"}
                onClick={() => setActiveTab("surat")}
                className={cn(
                  "rounded-full py-1.5 text-sm font-medium transition-colors",
                  activeTab === "surat"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Surat
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "ayat"}
                onClick={() => setActiveTab("ayat")}
                className={cn(
                  "rounded-full py-1.5 text-sm font-medium transition-colors",
                  activeTab === "ayat"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Ayat
              </button>
            </div>

            {activeTab === "surat" ? (
              <InputGroup className="h-10">
                <InputGroupAddon align="inline-start">
                  <RiSearchLine aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                  type="text"
                  value={surahSearch}
                  onChange={(e) => setSurahSearch(e.target.value)}
                  placeholder="Cari surat..."
                  aria-label="Cari surat"
                />
                {surahSearch && (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-xs"
                      aria-label="Hapus pencarian surat"
                      onClick={() => setSurahSearch("")}
                    >
                      <RiCloseLine aria-hidden="true" />
                    </InputGroupButton>
                  </InputGroupAddon>
                )}
              </InputGroup>
            ) : (
              <InputGroup className="h-10">
                <InputGroupAddon align="inline-start">
                  <RiSearchLine aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                  type="text"
                  inputMode="numeric"
                  value={ayatSearch}
                  onChange={(e) => setAyatSearch(e.target.value)}
                  placeholder={`Cari ayat (1–${totalVerses})...`}
                  aria-label="Cari nomor ayat"
                />
                {ayatSearch && (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-xs"
                      aria-label="Hapus pencarian ayat"
                      onClick={() => setAyatSearch("")}
                    >
                      <RiCloseLine aria-hidden="true" />
                    </InputGroupButton>
                  </InputGroupAddon>
                )}
              </InputGroup>
            )}
          </div>

          {activeTab === "surat" ? (
            <nav
              aria-label="Daftar surat Al-Quran"
              className="flex-1 overflow-y-auto p-2"
            >
              {filteredSurahs.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                  Surat tidak ditemukan.
                </p>
              ) : (
                <ul className="flex flex-col gap-1">
                  {filteredSurahs.map((s) => {
                    const isActive = s.nomor === currentSurahNumber;
                    return (
                      <li
                        key={s.nomor}
                        className="[content-visibility:auto] [contain-intrinsic-size:auto_56px]"
                      >
                        <Link
                          href={`/surat/${s.nomor}`}
                          prefetch={false}
                          onClick={() => setOpen(false)}
                          aria-current={isActive ? "page" : undefined}
                          className={cn(
                            "flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                            isActive
                              ? "bg-primary/12 font-medium text-primary"
                              : "text-foreground hover:bg-muted/70"
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={cn(
                                "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-medium",
                                isActive
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted text-muted-foreground"
                              )}
                            >
                              {s.nomor}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                {s.namaLatin}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {s.arti} · {s.jumlahAyat} ayat
                              </p>
                            </div>
                          </div>
                          <span
                            dir="rtl"
                            lang="ar"
                            className="font-arabic shrink-0 text-base text-muted-foreground"
                          >
                            {s.nama}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </nav>
          ) : (
            <nav
              aria-label={`Daftar ayat surat ${currentSurahName}`}
              className="flex-1 overflow-y-auto p-3"
            >
              {filteredVerses.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                  Ayat tidak ditemukan.
                </p>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {filteredVerses.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleSelectVerse(num)}
                      className="flex h-10 items-center justify-center rounded-xl border border-border/70 bg-background/60 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                    >
                      {num}
                    </button>
                  ))}
                </div>
              )}
            </nav>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
