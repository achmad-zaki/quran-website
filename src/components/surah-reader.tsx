"use client";

import { MobileSurahSidebar } from "@/components/mobile-surah-sidebar";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  buildAyatAudioUrl,
  toArabicNumerals,
  type SurahReaderData,
  type SurahSummary,
} from "@/lib/quran-helpers";
import { DEFAULT_QARI, readingQari, useReadingSize } from "@/lib/reading-preferences";
import { cn } from "@/lib/utils";
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiMore2Line,
  RiPauseFill,
  RiPlayFill,
} from "@remixicon/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";

interface ComboboxOption {
  value: string;
  label: string;
}

export function SurahReader({
  surah,
  allSurahs,
  tafsir,
}: {
  surah: SurahReaderData;
  allSurahs: SurahSummary[];
  tafsir: Map<number, string> | null;
}) {
  const router = useRouter();
  const { scale } = useReadingSize();
  const showLatin = true;
  const showTafsirAll = false;
  const autoAdvance = true;
  const [openTafsirMap, setOpenTafsirMap] = React.useState<
    Record<number, boolean>
  >({});
  const [playingAyat, setPlayingAyat] = React.useState<number | "full" | null>(
    null
  );
  const [copiedAyat, setCopiedAyat] = React.useState<number | null>(null);
  const [selectedAyat, setSelectedAyat] = React.useState<ComboboxOption | null>(
    null
  );

  const surahOptions = React.useMemo<ComboboxOption[]>(
    () =>
      allSurahs.map((s) => ({
        value: String(s.nomor),
        label: `${s.nomor}. ${s.namaLatin}`,
      })),
    [allSurahs]
  );

  const currentSurahOption = React.useMemo<ComboboxOption>(
    () => ({
      value: String(surah.nomor),
      label: `${surah.nomor}. ${surah.namaLatin}`,
    }),
    [surah.nomor, surah.namaLatin]
  );

  const ayatOptions = React.useMemo<ComboboxOption[]>(
    () =>
      surah.verses.map((v) => ({
        value: String(v.nomorAyat),
        label: `Ayat ${v.nomorAyat}`,
      })),
    [surah.verses]
  );

  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    const hash = window.location.hash;
    if (/^#ayat-\d+$/.test(hash)) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [surah.nomor]);

  React.useEffect(() => {
    return () => {
      audioRef.current?.pause();
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  function playVerse(nomorAyat: number) {
    const verse = surah.verses.find((v) => v.nomorAyat === nomorAyat);
    if (!verse) return;

    if (!audioRef.current) {
      audioRef.current = new Audio();
    }

    const audio = audioRef.current;
    audio.onended = () => {
      if (autoAdvance) {
        const nextVerse = surah.verses.find(
          (v) => v.nomorAyat === nomorAyat + 1
        );
        if (nextVerse) {
          playVerse(nextVerse.nomorAyat);
          document
            .getElementById(`ayat-${nextVerse.nomorAyat}`)
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
      }
      setPlayingAyat(null);
    };
    audio.onerror = () => setPlayingAyat(null);

    const qariId = readingQari.get();
    audio.src =
      verse.audio[qariId] ??
      verse.audio[DEFAULT_QARI] ??
      buildAyatAudioUrl(surah.nomor, nomorAyat, qariId);
    void audio.play().catch(() => setPlayingAyat(null));
    setPlayingAyat(nomorAyat);
  }

  const toggleVerseAudio = (nomorAyat: number) => {
    if (playingAyat === nomorAyat) {
      audioRef.current?.pause();
      setPlayingAyat(null);
      return;
    }
    playVerse(nomorAyat);
  };

  const toggleFullSurahAudio = () => {
    if (playingAyat === "full") {
      audioRef.current?.pause();
      setPlayingAyat(null);
      return;
    }

    const fullUrl = surah.audioFull[readingQari.get()] ?? surah.audioFull[DEFAULT_QARI];
    if (!fullUrl) return;

    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    audioRef.current.onended = () => setPlayingAyat(null);
    audioRef.current.onerror = () => setPlayingAyat(null);
    audioRef.current.src = fullUrl;
    void audioRef.current.play().catch(() => setPlayingAyat(null));
    setPlayingAyat("full");
  };

  const copyVerse = async (nomorAyat: number) => {
    const verse = surah.verses.find((v) => v.nomorAyat === nomorAyat);
    if (!verse) return;
    const text = `${verse.teksArab}\n\n"${verse.teksIndonesia}"\n(QS. ${surah.namaLatin}: ${verse.nomorAyat})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAyat(nomorAyat);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopiedAyat(null), 1800);
    } catch {
      // Ignore clipboard errors in restricted contexts.
    }
  };

  const toggleTafsir = (nomorAyat: number) => {
    setOpenTafsirMap((prev) => ({
      ...prev,
      [nomorAyat]: !(prev[nomorAyat] ?? showTafsirAll),
    }));
  };

  const cleanDescription = surah.deskripsi.replace(/<[^>]*>/g, "");
  const descriptionId = React.useId();
  const descriptionRef = React.useRef<HTMLParagraphElement>(null);
  const [descriptionOverflows, setDescriptionOverflows] = React.useState(false);
  const [expandedDescription, setExpandedDescription] = React.useState<number | null>(null);
  const descriptionExpanded = expandedDescription === surah.nomor;

  React.useEffect(() => {
    const description = descriptionRef.current;
    if (!description) return;

    const observer = new ResizeObserver(() => {
      const lineHeight = parseFloat(getComputedStyle(description).lineHeight);
      setDescriptionOverflows(description.scrollHeight > lineHeight * 4 + 1);
    });
    observer.observe(description);
    return () => observer.disconnect();
  }, [cleanDescription]);

  return (
    <div className="flex w-full flex-col" style={{ "--reading-scale": scale } as React.CSSProperties}>
      {/* Sticky Reader Toolbar */}
      <div className="sticky top-0 z-20 w-full border-b border-border/80 bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl items-center gap-1.5 px-3 py-3 sm:gap-2 sm:px-6 max-sm:[&>[data-slot=input-group]]:h-11 max-sm:[&_[data-align=inline-end]]:pr-1 max-sm:[&_[data-slot=input-group-control]]:pl-2 max-sm:[&_[data-slot=input-group-control]]:text-sm">
          <MobileSurahSidebar
            allSurahs={allSurahs}
            currentSurahNumber={surah.nomor}
            currentSurahName={surah.namaLatin}
            totalVerses={surah.jumlahAyat}
          />

          <div className="hidden sm:flex sm:items-center sm:gap-2">
            <Combobox
              items={surahOptions}
              value={currentSurahOption}
              onValueChange={(item) => {
                if (item && item.value !== String(surah.nomor)) {
                  router.push(`/surat/${item.value}`);
                }
              }}
              itemToStringLabel={(item) => item.label}
            >
              <ComboboxInput
                placeholder="Pilih surat..."
                aria-label="Pilih dan cari surat"
                className="w-56 [&>input:not(:focus)]:text-ellipsis"
              />
              <ComboboxContent className="rounded-md">
                <ComboboxEmpty>Surat tidak ditemukan.</ComboboxEmpty>
                <ComboboxList className="rounded-md">
                  {(item: ComboboxOption) => (
                    <ComboboxItem key={item.value} value={item} className="rounded-md">
                      {item.label}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>

            <Combobox
              items={ayatOptions}
              value={selectedAyat}
              onValueChange={(item) => {
                setSelectedAyat(item);
                if (item) {
                  document
                    .getElementById(`ayat-${item.value}`)
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }
              }}
              itemToStringLabel={(item) => item.label}
            >
              <ComboboxInput
                placeholder="Ayat"
                aria-label="Pilih dan cari ayat"
                className="w-36 shrink-0"
              />
              <ComboboxContent className="rounded-md">
                <ComboboxEmpty>Ayat tidak ditemukan.</ComboboxEmpty>
                <ComboboxList className="rounded-md">
                  {(item: ComboboxOption) => (
                    <ComboboxItem key={item.value} value={item} className="rounded-md">
                      {item.label}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>

          {surah.suratSelanjutnya && (
            <Button asChild className="ml-auto" size="lg">
              <Link
                href={`/surat/${surah.suratSelanjutnya.nomor}`}
                aria-label={`Lanjut ke ${surah.suratSelanjutnya.namaLatin}`}
              >
                Lanjut
                <span className="inline">
                  ke {surah.suratSelanjutnya.namaLatin}
                </span>
                <RiArrowRightLine aria-hidden="true" data-icon="inline-end" />
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-4 sm:px-6 sm:py-8 md:gap-8">
        <header className="flex flex-col items-start gap-4 border-b border-border/70 pb-5 md:pb-7">
          <Button asChild variant="ghost" size="sm" className="-ml-2">
            <Link href="/#daftar-surat">
              <RiArrowLeftLine aria-hidden="true" data-icon="inline-start" />
              <span>Daftar surat</span>
            </Link>
          </Button>

          <div className="flex w-full flex-col items-center gap-4 text-center">
            <div className="flex flex-col items-center gap-2">
              <span
                dir="rtl"
                lang="ar"
                className="font-arabic text-3xl text-primary sm:text-5xl"
              >
                {surah.nama}
              </span>
              <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-foreground sm:text-5xl">
                {surah.namaLatin}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {surah.arti} · {surah.tempatTurun} · {surah.jumlahAyat} ayat
              </p>
            </div>

            {cleanDescription && (
              <div className="max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
                <p
                  id={descriptionId}
                  ref={descriptionRef}
                  className={cn(!descriptionExpanded && "line-clamp-4")}
                >
                  {cleanDescription}
                </p>
                {descriptionOverflows && (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="px-0 max-md:min-h-10"
                    aria-controls={descriptionId}
                    aria-expanded={descriptionExpanded}
                    onClick={() => setExpandedDescription(descriptionExpanded ? null : surah.nomor)}
                  >
                    {descriptionExpanded ? "Ringkas" : "Selengkapnya"}
                  </Button>
                )}
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={toggleFullSurahAudio}
              className="gap-2 pr-4 pl-2 py-6 rounded-full"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                {playingAyat === "full" ? (
                  <RiPauseFill aria-hidden="true" className="size-4" />
                ) : (
                  <RiPlayFill aria-hidden="true" className="size-4" />
                )}
              </span>
              {playingAyat === "full" ? "Jeda Murottal Surat" : "Putar Surat Penuh"}
            </Button>
          </div>
        </header>

        {/* Bismillah header for surahs other than Al-Fatihah (1) and At-Taubah (9) */}
        {surah.nomor !== 1 && surah.nomor !== 9 && (
          <div className="flex flex-col items-center gap-2 py-1 text-center">
            <Image
              src="/images/Black Arabic Calligraphy on Transparent Background.png"
              alt="Bismillahirrahmanirrahim"
              width={2170}
              height={725}
              className="h-auto w-56 sm:w-72 dark:hidden"
              priority
            />
            <Image
              src="/images/Elegant White Bismillah Calligraphy.png"
              alt="Bismillahirrahmanirrahim"
              width={2172}
              height={724}
              className="hidden h-auto w-56 sm:w-72 dark:block"
              priority
            />
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Dengan Nama Allah Yang Maha Pengasih dan Maha Penyayang
            </p>
          </div>
        )}

        {tafsir === null && (
          <p role="status" className="rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
            Tafsir untuk surat ini belum tersedia. Coba muat ulang nanti.
          </p>
        )}

        {/* Verse List */}
        <div className="flex flex-col divide-y divide-border/70">
          {surah.verses.map((verse) => {
            const isPlaying = playingAyat === verse.nomorAyat;
            const isCopied = copiedAyat === verse.nomorAyat;
            const verseTafsir = tafsir?.get(verse.nomorAyat);
            const isTafsirOpen =
              openTafsirMap[verse.nomorAyat] ?? showTafsirAll;

            return (
              <article
                key={verse.nomorAyat}
                id={`ayat-${verse.nomorAyat}`}
                className={cn(
                  "flex scroll-mt-24 flex-col gap-4 py-7 transition-colors sm:py-8",
                  isPlaying && "bg-accent/35 -mx-4 rounded-md px-4 sm:-mx-5 sm:px-5"
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant={isPlaying ? "secondary" : "ghost"}
                        size="icon-sm"
                        aria-label={`Menu aksi ayat ${verse.nomorAyat}`}
                        className="mt-1 shrink-0 rounded-full"
                      >
                        <RiMore2Line />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-44">
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          onClick={() => toggleVerseAudio(verse.nomorAyat)}
                        >
                          {isPlaying ? "Jeda" : "Putar"}
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => void copyVerse(verse.nomorAyat)}
                        >
                          {isCopied ? "Tersalin" : "Salin"}
                        </DropdownMenuItem>

                        {verseTafsir && (
                          <DropdownMenuItem
                            onClick={() => toggleTafsir(verse.nomorAyat)}
                          >
                            {isTafsirOpen ? "Tutup Tafsir" : "Tafsir"}
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic min-w-0 flex-1 text-right text-[length:calc(1.875rem*var(--reading-scale))] leading-[2.3] text-foreground [overflow-wrap:anywhere] sm:text-[length:calc(2.1rem*var(--reading-scale))]"
                  >
                    {verse.teksArab}{" "}
                    <span className="font-arabic ms-2 inline-flex min-w-8 items-center justify-center rounded-full border border-border bg-secondary px-2 py-0.5 align-middle text-lg font-medium text-primary">
                      {toArabicNumerals(verse.nomorAyat)}
                    </span>
                  </p>
                </div>

                {showLatin && verse.teksLatin && (
                  <p className="text-[length:calc(0.875rem*var(--reading-scale))] italic leading-relaxed text-primary">
                    {verse.teksLatin}
                  </p>
                )}

                <p className="text-pretty text-[length:calc(1rem*var(--reading-scale))] leading-relaxed text-foreground/85">
                  {verse.teksIndonesia}
                </p>

                {isTafsirOpen && verseTafsir && (
                  <div className="mt-1 rounded-2xl border border-border/80 bg-background/70 p-4 text-sm leading-relaxed text-muted-foreground sm:p-5">
                    <p className="mb-1.5 text-xs font-semibold tracking-wider text-primary uppercase">
                      Tafsir Kemenag RI · Ayat {verse.nomorAyat}
                    </p>
                    <p className="text-pretty text-[length:calc(0.875rem*var(--reading-scale))] whitespace-pre-line">
                    {verseTafsir}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Previous / Next Surah Navigation */}
        <nav
          aria-label="Navigasi antar surat"
          className="grid gap-4 border-t border-border/70 pt-6 sm:grid-cols-2"
        >
          {surah.suratSebelumnya ? (
            <Link
              href={`/surat/${surah.suratSebelumnya.nomor}`}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <div className="flex items-center gap-3">
                <RiArrowLeftLine className="size-5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Surat Sebelumnya</p>
                  <p className="font-semibold text-foreground group-hover:text-primary">
                    {surah.suratSebelumnya.nomor}.{" "}
                    {surah.suratSebelumnya.namaLatin}
                  </p>
                </div>
              </div>
              <span dir="rtl" lang="ar" className="font-arabic text-xl text-primary">
                {surah.suratSebelumnya.nama}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {surah.suratSelanjutnya && (
            <Link
              href={`/surat/${surah.suratSelanjutnya.nomor}`}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40 sm:text-right"
            >
              <span dir="rtl" lang="ar" className="font-arabic text-xl text-primary">
                {surah.suratSelanjutnya.nama}
              </span>
              <div className="flex items-center gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">
                    Surat Selanjutnya
                  </p>
                  <p className="font-semibold text-foreground group-hover:text-primary">
                    {surah.suratSelanjutnya.nomor}.{" "}
                    {surah.suratSelanjutnya.namaLatin}
                  </p>
                </div>
                <RiArrowRightLine className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
