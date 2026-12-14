"use client";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  extractDoaGroups,
  filterDoaList,
  type DoaItem,
} from "@/lib/doa";
import {
  RiArrowRightLine,
  RiCloseLine,
  RiSearchLine,
} from "@remixicon/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import * as React from "react";

const INITIAL_VISIBLE_COUNT = 20;

export function DoaExplorer({
  items,
  loadFailed = false,
}: {
  items: DoaItem[];
  loadFailed?: boolean;
}) {
  const searchParams = useSearchParams();
  const initialGroup = searchParams.get("grup");
  const initialQuery = searchParams.get("q") ?? "";

  const groups = React.useMemo(() => extractDoaGroups(items), [items]);

  const resolvedInitialGroup = React.useMemo(() => {
    if (!initialGroup) return "semua";
    return groups.some((g) => g.name === initialGroup) ? initialGroup : "semua";
  }, [groups, initialGroup]);

  const [selectedGroup, setSelectedGroup] = React.useState(resolvedInitialGroup);
  const [keyword, setKeyword] = React.useState(initialQuery);
  const [showAll, setShowAll] = React.useState(false);

  const filtered = React.useMemo(
    () => filterDoaList(items, keyword, selectedGroup),
    [items, keyword, selectedGroup]
  );

  const visible =
    showAll || keyword.trim() || selectedGroup !== "semua"
      ? filtered
      : filtered.slice(0, INITIAL_VISIBLE_COUNT);

  if (loadFailed) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-destructive"
      >
        Gagal memuat daftar doa dari eQuran.id. Silakan muat ulang halaman beberapa saat lagi.
      </div>
    );
  }

  return (
    <div className="grid items-start gap-6 md:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside aria-label="Kategori doa" className="hidden min-w-0 md:sticky md:top-6 md:block">
        <p className="mb-2 px-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Kategori
        </p>
        <div
          role="tablist"
          aria-label="Filter kategori doa"
          className="flex max-h-[calc(100dvh-5rem)] flex-col items-stretch gap-1 overflow-y-auto rounded-md border border-border bg-card px-2 py-3"
        >
          <Button
            type="button"
            role="tab"
            aria-selected={selectedGroup === "semua"}
            variant={selectedGroup === "semua" ? "default" : "ghost"}
            size="sm"
            onClick={() => setSelectedGroup("semua")}
            className="h-auto w-full items-start justify-between gap-2 rounded-md px-3 py-2 text-left leading-snug whitespace-normal"
          >
            <span>Semua</span>
            <span className="shrink-0 text-xs opacity-80 tabular-nums">{items.length}</span>
          </Button>
          {groups.map((group) => (
            <Button
              key={group.name}
              type="button"
              role="tab"
              aria-selected={selectedGroup === group.name}
              variant={selectedGroup === group.name ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedGroup(group.name)}
              className="h-auto w-full items-start justify-between gap-2 rounded-md px-3 py-2 text-left leading-snug whitespace-normal"
            >
              <span>{group.name}</span>
              <span className="shrink-0 text-xs opacity-80 tabular-nums">{group.count}</span>
            </Button>
          ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-col gap-3">
          <InputGroup className="h-11 rounded-2xl bg-card">
            <InputGroupAddon align="inline-start">
              <RiSearchLine aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Cari doa, arti, kategori, atau tag..."
              aria-label="Cari doa"
            />
            {keyword && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  onClick={() => setKeyword("")}
                  aria-label="Hapus kata kunci"
                >
                  <RiCloseLine aria-hidden="true" />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>

          <div className="md:hidden">
            <Select value={selectedGroup} onValueChange={setSelectedGroup}>
              <SelectTrigger
                aria-label="Pilih kategori doa"
                className="min-h-11 w-full rounded-2xl bg-card"
              >
                <SelectValue placeholder="Pilih kategori doa" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                className="max-h-72 w-(--radix-select-trigger-width) rounded-md"
              >
                <SelectGroup>
                  <SelectItem value="semua" className="min-h-10 rounded-md">
                    Semua ({items.length})
                  </SelectItem>
                  {groups.map((group) => (
                    <SelectItem
                      key={group.name}
                      value={group.name}
                      className="min-h-10 rounded-md"
                    >
                      {group.name} ({group.count})
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            {keyword.trim()
              ? `Doa tidak ditemukan untuk kata kunci “${keyword}”.`
              : "Tidak ada doa pada kategori yang dipilih."}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {visible.map((doa) => (
              <Link
                key={doa.id}
                href={`/doa/${doa.id}`}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-4 text-left transition-colors hover:border-primary/40 hover:bg-accent/30 sm:px-5 [content-visibility:auto] [contain-intrinsic-size:auto_88px]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="font-serif flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-medium text-primary tabular-nums">
                    {doa.id}
                  </span>
                  <div className="min-w-0">
                    <p className="font-serif text-base leading-snug text-foreground transition-colors group-hover:text-primary sm:text-lg">
                      {doa.nama}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      <span>{doa.grup}</span>
                      <span className="mx-1.5 opacity-50">·</span>
                      <span>{doa.idn}</span>
                    </p>
                  </div>
                </div>

                <RiArrowRightLine
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                />
              </Link>
            ))}
          </div>
        )}

        {!keyword.trim() &&
          selectedGroup === "semua" &&
          filtered.length > INITIAL_VISIBLE_COUNT && (
            <div className="flex justify-center pt-1">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => setShowAll((prev) => !prev)}
                className="bg-card px-6 py-5"
              >
                {showAll
                  ? "Tampilkan Lebih Ringkas"
                  : `Tampilkan Semua ${filtered.length} Doa`}
              </Button>
            </div>
          )}
      </div>
    </div>
  );
}
