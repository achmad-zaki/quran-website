"use client";

import * as React from "react";
import Link from "next/link";
import {
  RiArrowRightLine,
  RiBookOpenLine,
  RiCheckLine,
  RiCloseLine,
  RiFileCopyLine,
  RiHandHeartLine,
  RiMicFill,
  RiMicLine,
  RiPauseFill,
  RiPlayFill,
  RiSearchLine,
  RiTimeLine,
} from "@remixicon/react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useTheme } from "next-themes";
import { SurahSearchSuggestions, useAyatSearch } from "@/components/hero-ayat-search";
import { ReadingSettings } from "@/components/reading-settings";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

const SCROLL_SPRING = {
  stiffness: 220,
  damping: 30,
  mass: 0.7,
} as const;

const MAX_DIALOG_RESULTS = 6;

function BrandLogo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex flex-col items-start gap-0.5 leading-none"
    >
      <span
        dir="rtl"
        lang="ar"
        className="font-arabic text-2xl font-bold tracking-normal text-primary transition-opacity group-hover:opacity-85"
      >
        نُورُ القُرْآن
      </span>
      <span className="text-[10px] font-semibold tracking-[0.28em] text-muted-foreground uppercase">
        Nurul Quran
      </span>
    </Link>
  );
}

const emptySubscribe = () => () => {};

function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function subscribeResize(onChange: () => void) {
  window.addEventListener("resize", onChange, { passive: true });
  return () => window.removeEventListener("resize", onChange);
}

export function FloatingNavbar({
  variant = "floating",
  prayerScheduleActive = false,
  doaActive = false,
}: {
  variant?: "floating" | "sticky";
  prayerScheduleActive?: boolean;
  doaActive?: boolean;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(emptySubscribe, () => true, () => false);
  const scrolled = React.useSyncExternalStore(subscribeScroll, () => window.scrollY > 36, () => false);
  const viewportWidth = React.useSyncExternalStore(subscribeResize, () => window.innerWidth, () => 1440);
  const isTabletOrDesktop = viewportWidth >= 768;
  const [searchOpen, setSearchOpen] = React.useState(false);
  const dark = mounted && resolvedTheme === "dark";

  const search = useAyatSearch();

  function changeSearchOpen(open: boolean) {
    if (!open) search.stopMedia();
    setSearchOpen(open);
  }

  const { scrollY } = useScroll();
  const rawProgress = useTransform(scrollY, [0, 72], [0, 1]);
  const progress = useSpring(rawProgress, SCROLL_SPRING);

  const paddingTop = useTransform(progress, [0, 1], [16, 0]);
  const paddingX = useTransform(progress, [0, 1], [16, 0]);
  const borderRadius = useTransform(progress, [0, 1], [32, 0]);
  const maxWidth = useTransform(
    progress,
    [0, 1],
    [896, Math.max(896, viewportWidth)]
  );
  const innerPaddingY = useTransform(progress, [0, 1], [10, 12]);

  const toggleTheme = (checked: boolean) => {
    setTheme(checked ? "dark" : "light");
  };

  const visibleSurahs =
    search.response?.mode === "surat" && search.response.surahs
      ? search.response.surahs.slice(0, MAX_DIALOG_RESULTS)
      : [];
  const visibleAyat = search.response
    ? search.response.results.slice(0, MAX_DIALOG_RESULTS)
    : [];

  const searchBody = (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <InputGroup className="h-10 rounded-md">
        <InputGroupAddon align="inline-start">
          <RiSearchLine />
        </InputGroupAddon>
        <InputGroupInput
          type="text"
          value={search.query}
          onChange={(e) => search.setQuery(e.target.value)}
          placeholder={
            search.listening
              ? "Mendengarkan suara Anda..."
              : "Cari makna (mis. sabar), surat:ayat (2:255), atau nama surat..."
          }
          aria-label="Cari ayat atau surat"
        />
        <InputGroupAddon align="inline-end">
          {search.query && (
            <InputGroupButton
              size="icon-xs"
              onClick={search.clearSearch}
              aria-label="Hapus kata kunci"
            >
              <RiCloseLine />
            </InputGroupButton>
          )}
          <InputGroupButton
            size="icon-xs"
            variant={search.listening ? "default" : "ghost"}
            onClick={search.toggleVoiceSearch}
            aria-label={
              search.listening
                ? "Hentikan rekaman suara"
                : "Cari dengan suara"
            }
            aria-pressed={search.listening}
          >
            {search.listening ? <RiMicFill /> : <RiMicLine />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      {search.error && (
        <div className="flex items-center justify-between gap-3 rounded-md border border-destructive/25 bg-destructive/5 p-3 text-sm text-destructive">
          <p>{search.error}</p>
          <Button
            variant="outline"
            size="xs"
            onClick={() => void search.runSearch(search.query)}
          >
            Coba Lagi
          </Button>
        </div>
      )}

      {search.loading && (
        <div className="flex flex-col gap-2 py-2">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="flex flex-col gap-2 rounded-md border border-border p-3.5"
            >
              <div className="h-4 w-28 animate-pulse rounded bg-secondary" />
              <div className="h-5 w-full animate-pulse rounded bg-secondary" />
            </div>
          ))}
        </div>
      )}

      {!search.loading && search.response && (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pr-1 md:max-h-[50vh]">
          {search.error ? null : search.response.mode === "surat" && visibleSurahs.length === 0 ? (
            <p className="text-sm text-muted-foreground">Surat yang dicari tidak ditemukan.</p>
          ) : search.response.mode === "surat" ? (
            visibleSurahs.map((surah) => (
              <Link
                key={surah.nomor}
                href={`/surat/${surah.nomor}`}
                onClick={() => changeSearchOpen(false)}
                className="flex items-center justify-between gap-3 rounded-md border border-border bg-background/60 p-3 transition-colors hover:border-primary/40 hover:bg-accent/50"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground tabular-nums">
                    {surah.nomor}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-foreground">
                      {surah.namaLatin}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {surah.arti} · {surah.jumlahAyat} Ayat ·{" "}
                      {surah.tempatTurun}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-xl text-primary"
                  >
                    {surah.nama}
                  </span>
                  <RiArrowRightLine className="size-4 text-muted-foreground" />
                </div>
              </Link>
            ))
          ) : visibleAyat.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-md bg-secondary/50 px-4 py-8 text-center">
              <RiBookOpenLine className="size-7 text-primary" />
              <p className="text-sm font-medium text-foreground">
                {search.response.mode === "referensi"
                  ? <>Surat atau ayat untuk referensi &ldquo;{search.response.query}&rdquo; tidak ditemukan.</>
                  : <>Belum ada hasil untuk &ldquo;{search.query}&rdquo;.</>}
              </p>
              <Button
                size="xs"
                onClick={() => void search.runSearch("2:255")}
              >
                Tampilkan Ayat Kursi (2:255)
              </Button>
            </div>
          ) : (
            visibleAyat.map((item) => {
              const key = `${item.idSurat}:${item.nomorAyat}`;
              const isPlaying = search.playingKey === key;
              const isCopied = search.copiedKey === key;

              return (
                <article
                  key={key}
                  className={cn(
                    "flex flex-col gap-2 rounded-md border p-3.5 transition-colors",
                    isPlaying
                      ? "border-primary/40 bg-accent/55"
                      : "border-border bg-background/60 hover:border-primary/25"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-md bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground tabular-nums">
                      QS. {item.namaSurat} : {item.nomorAyat}
                    </span>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button
                        type="button"
                        variant={isPlaying ? "default" : "outline"}
                        size="xs"
                        onClick={() => search.toggleAudio(item)}
                      >
                        {isPlaying ? (
                          <RiPauseFill data-icon="inline-start" />
                        ) : (
                          <RiPlayFill data-icon="inline-start" />
                        )}
                        <span>{isPlaying ? "Jeda" : "Murottal"}</span>
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => void search.copyAyat(item)}
                      >
                        {isCopied ? (
                          <RiCheckLine data-icon="inline-start" />
                        ) : (
                          <RiFileCopyLine data-icon="inline-start" />
                        )}
                        <span>{isCopied ? "Tersalin" : "Salin"}</span>
                      </Button>

                      <Button asChild variant="secondary" size="xs">
                        <Link
                          href={`/surat/${item.idSurat}#ayat-${item.nomorAyat}`}
                          onClick={() => changeSearchOpen(false)}
                        >
                          <span>Baca</span>
                          <RiArrowRightLine data-icon="inline-end" />
                        </Link>
                      </Button>
                    </div>
                  </div>

                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-right text-xl leading-[2] text-foreground"
                  >
                    {item.teksArab}
                  </p>

                  <p className="line-clamp-2 text-pretty text-xs leading-relaxed text-muted-foreground">
                    &ldquo;{item.terjemahanId}&rdquo;
                  </p>
                </article>
              );
            })
          )}
          {search.response.mode === "semantik" && !!search.response.surahs?.length && (
            <SurahSearchSuggestions surahs={search.response.surahs} onSelect={() => changeSearchOpen(false)} />
          )}
        </div>
      )}
    </div>
  );

  const navbarContent = (
    <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
      <BrandLogo />

      <div className="flex items-center gap-1.5">
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Cari ayat atau surat"
            className="rounded-full"
          >
            <RiSearchLine aria-hidden="true" />
          </Button>
        </DialogTrigger>

        <Button asChild variant={prayerScheduleActive ? "secondary" : "ghost"} className="rounded-full max-md:size-9 max-md:p-0">
          <Link href="/jadwal-sholat" aria-label="Jadwal Sholat" aria-current={prayerScheduleActive ? "page" : undefined}>
            <RiTimeLine data-icon="inline-start" aria-hidden="true" />
            <span className="hidden md:inline">Jadwal Sholat</span>
          </Link>
        </Button>

        <Button asChild variant={doaActive ? "secondary" : "ghost"} className="rounded-full max-md:size-9 max-md:p-0">
          <Link href="/doa" aria-label="Doa dan Dzikir" aria-current={doaActive ? "page" : undefined}>
            <RiHandHeartLine data-icon="inline-start" aria-hidden="true" />
            <span className="hidden md:inline">Doa</span>
          </Link>
        </Button>
        <ReadingSettings mobile={!isTabletOrDesktop} dark={dark} onThemeChange={toggleTheme} />
      </div>
    </div>
  );

  return (
    <Dialog open={searchOpen} onOpenChange={changeSearchOpen}>
      {variant === "sticky" ? (
        <header className="relative z-40 flex h-16 w-full items-center border-b border-border/60 bg-card/90 px-4 backdrop-blur-md sm:px-6">
          {navbarContent}
        </header>
      ) : (
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ paddingTop, paddingLeft: paddingX, paddingRight: paddingX }}
          className="pointer-events-none fixed inset-x-0 top-0 z-40"
        >
          <motion.div
            style={{
              borderRadius,
              maxWidth,
              paddingTop: innerPaddingY,
              paddingBottom: innerPaddingY,
            }}
            className={cn(
              "pointer-events-auto relative mx-auto w-full border border-border/60 px-5 backdrop-blur-md transition-colors duration-300",
              scrolled
                ? "border-x-transparent border-t-transparent bg-card/92 sm:px-6"
                : "bg-card/85"
            )}
          >
            {navbarContent}
          </motion.div>
        </motion.header>
      )}

      <DialogContent
        showCloseButton={false}
        className={cn(
          "translate-y-0 rounded-md sm:max-w-2xl md:top-24",
          "max-md:inset-x-0 max-md:top-auto max-md:bottom-0 max-md:flex max-md:h-dvh max-md:max-w-none max-md:translate-x-0 max-md:flex-col max-md:gap-4 max-md:rounded-none max-md:p-5",
          "max-md:data-open:slide-in-from-bottom-full max-md:data-open:zoom-in-100 max-md:data-closed:slide-out-to-bottom-full max-md:data-closed:zoom-out-100",
          "motion-reduce:transition-none motion-reduce:data-open:animate-none motion-reduce:data-closed:animate-none",
        )}
      >
        <DialogHeader className="pr-9">
          <DialogTitle>Cari Ayat atau Surat</DialogTitle>
          <DialogDescription>
            Ketik makna ayat, referensi surat:ayat (mis. 2:255), atau nama surat.
          </DialogDescription>
        </DialogHeader>
        {searchBody}
        <DialogClose asChild>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Tutup pencarian" className="absolute top-4 right-4">
            <RiCloseLine aria-hidden="true" />
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
