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
}

export function MobileSurahSidebar({
  allSurahs,
  currentSurahNumber,
}: MobileSurahSidebarProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const filteredSurahs = React.useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return allSurahs;
    return allSurahs.filter(
      (s) =>
        s.namaLatin.toLowerCase().includes(query) ||
        s.arti.toLowerCase().includes(query) ||
        String(s.nomor).includes(query)
    );
  }, [allSurahs, search]);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="h-11 w-11 shrink-0 rounded-full sm:hidden"
          aria-label="Buka daftar surat"
        >
          <RiMenuLine aria-hidden="true" />
        </Button>
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/60 duration-150 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Content
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="fixed inset-y-0 left-0 z-50 flex h-full w-80 max-w-[85vw] flex-col border-r border-border bg-card text-card-foreground shadow-xl outline-none duration-150 data-open:animate-in data-open:slide-in-from-left data-closed:animate-out data-closed:slide-out-to-left"
        >
          <div className="flex items-center justify-between border-b border-border/70 px-4 py-3.5">
            <DialogPrimitive.Title className="font-serif text-lg font-medium text-foreground">
              Daftar Surat
            </DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Tutup daftar surat"
              >
                <RiCloseLine aria-hidden="true" />
              </Button>
            </DialogPrimitive.Close>
          </div>

          <div className="border-b border-border/70 p-3">
            <InputGroup className="h-10">
              <InputGroupAddon align="inline-start">
                <RiSearchLine aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari surat..."
                aria-label="Cari surat"
              />
              {search && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    size="icon-xs"
                    aria-label="Hapus pencarian"
                    onClick={() => setSearch("")}
                  >
                    <RiCloseLine aria-hidden="true" />
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>
          </div>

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
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
