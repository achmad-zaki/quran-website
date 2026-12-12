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
import { useReadingSize } from "@/lib/reading-preferences";
import { cn } from "@/lib/utils";
import {
  RiArrowDownSLine,
  RiCheckLine,
  RiCloseLine,
  RiFileCopyLine,
  RiSearchLine,
} from "@remixicon/react";
import { useSearchParams } from "next/navigation";
import { Accordion } from "radix-ui";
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
  const initialIdParam = searchParams.get("id");

  const { scale } = useReadingSize();
  const groups = React.useMemo(() => extractDoaGroups(items), [items]);

  const resolvedInitialGroup = React.useMemo(() => {
    if (!initialGroup) return "semua";
    return groups.some((g) => g.name === initialGroup) ? initialGroup : "semua";
  }, [groups, initialGroup]);

  const [selectedGroup, setSelectedGroup] = React.useState(resolvedInitialGroup);
  const [keyword, setKeyword] = React.useState("");
  const [showAll, setShowAll] = React.useState(false);
  const [openId, setOpenId] = React.useState<string>(
    initialIdParam ? `doa-${initialIdParam}` : items[0] ? `doa-${items[0].id}` : ""
  );
  const [copiedId, setCopiedId] = React.useState<number | null>(null);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (!initialIdParam) return;
    const target = document.getElementById(`doa-${initialIdParam}`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [initialIdParam]);

  const filtered = React.useMemo(
    () => filterDoaList(items, keyword, selectedGroup),
    [items, keyword, selectedGroup]
  );

  const visible =
    showAll || keyword.trim() || selectedGroup !== "semua" || initialIdParam
      ? filtered
      : filtered.slice(0, INITIAL_VISIBLE_COUNT);

  const copyDoa = async (doa: DoaItem) => {
    const parts = [doa.nama, doa.ar];
    if (doa.tr) parts.push(doa.tr);
    parts.push(`"${doa.idn}"`);
    if (doa.tentang) parts.push(`(${doa.tentang})`);

    try {
      await navigator.clipboard.writeText(parts.join("\n\n"));
      setCopiedId(doa.id);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard errors in restricted contexts.
    }
  };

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
    <div
      className="grid items-start gap-6 md:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)]"
      style={{ "--reading-scale": scale } as React.CSSProperties}
    >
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
        <Accordion.Root
          type="single"
          collapsible
          value={openId}
          onValueChange={setOpenId}
          className="flex flex-col gap-3"
        >
          {visible.map((doa) => {
            const itemValue = `doa-${doa.id}`;
            const isCopied = copiedId === doa.id;

            return (
              <Accordion.Item
                key={doa.id}
                id={itemValue}
                value={itemValue}
                className="scroll-mt-24 overflow-hidden rounded-2xl border border-border bg-card transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_76px]"
              >
                <Accordion.Header>
                  <Accordion.Trigger className="group flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-accent/40 sm:px-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="font-serif flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-medium text-primary tabular-nums">
                        {doa.id}
                      </span>
                      <div className="min-w-0">
                        <p className="font-serif text-base leading-snug text-foreground sm:text-lg">
                          {doa.nama}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {doa.grup}
                        </p>
                      </div>
                    </div>
                    <RiArrowDownSLine
                      aria-hidden="true"
                      className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
                    />
                  </Accordion.Trigger>
                </Accordion.Header>

                <Accordion.Content className="border-t border-border/70 px-4 py-5 sm:px-6">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                        {doa.grup}
                      </span>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void copyDoa(doa)}
                      >
                        {isCopied ? (
                          <RiCheckLine aria-hidden="true" className="text-primary" data-icon="inline-start" />
                        ) : (
                          <RiFileCopyLine aria-hidden="true" data-icon="inline-start" />
                        )}
                        {isCopied ? "Tersalin" : "Salin Doa"}
                      </Button>
                    </div>

                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-right text-[length:calc(1.75rem*var(--reading-scale))] leading-[2.3] text-foreground [overflow-wrap:anywhere] sm:text-[length:calc(2rem*var(--reading-scale))]"
                    >
                      {doa.ar}
                    </p>

                    {doa.tr && (
                      <p className="text-[length:calc(0.95rem*var(--reading-scale))] leading-relaxed text-primary italic">
                        {doa.tr}
                      </p>
                    )}

                    <p className="text-[length:calc(1rem*var(--reading-scale))] leading-relaxed text-foreground/90">
                      {doa.idn}
                    </p>

                    {doa.tentang && (
                      <div className="rounded-xl bg-muted/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        <span className="font-semibold text-foreground">Sumber / Keterangan: </span>
                        {doa.tentang}
                      </div>
                    )}

                    {doa.tag.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {doa.tag.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setKeyword(t)}
                            className={cn(
                              "rounded-full border border-border/80 bg-background px-2.5 py-0.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                            )}
                          >
                            #{t}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </Accordion.Content>
              </Accordion.Item>
            );
          })}
        </Accordion.Root>
      )}

      {!keyword.trim() &&
        selectedGroup === "semua" &&
        !initialIdParam &&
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
