"use client";

import * as React from "react";
import Link from "next/link";
import {
  RiArrowRightLine,
  RiBookOpenLine,
  RiCheckLine,
  RiCloseLine,
  RiFileCopyLine,
  RiMicFill,
  RiMicLine,
  RiPauseFill,
  RiPlayFill,
  RiSearchLine,
} from "@remixicon/react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useTheme } from "next-themes";
import { useAyatSearch } from "@/components/hero-ayat-search";
import { ReadingSettings } from "@/components/reading-settings";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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

const MOBILE_SHEET_SPRING = {
  type: "spring",
  stiffness: 320,
  damping: 34,
  mass: 0.85,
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

export function FloatingNavbar({
  variant = "floating",
}: {
  variant?: "floating" | "sticky";
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const [viewportWidth, setViewportWidth] = React.useState(1440);
  const [isTabletOrDesktop, setIsTabletOrDesktop] = React.useState(true);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const dark = mounted && resolvedTheme === "dark";

  const search = useAyatSearch();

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

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 36);
  });

  React.useEffect(() => {
    setMounted(true);
    setScrolled(window.scrollY > 36);

    const media = window.matchMedia("(min-width: 768px)");
    const updateMedia = () => setIsTabletOrDesktop(media.matches);
    updateMedia();
    media.addEventListener("change", updateMedia);

    const updateWidth = () => setViewportWidth(window.innerWidth);
    updateWidth();
    window.addEventListener("resize", updateWidth, { passive: true });
    return () => {
      media.removeEventListener("change", updateMedia);
      window.removeEventListener("resize", updateWidth);
    };
  }, []);

  React.useEffect(() => {
    if (!searchOpen || isTabletOrDesktop) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [searchOpen, isTabletOrDesktop]);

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
          autoFocus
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

      {!search.loading && !search.error && search.response && (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pr-1 md:max-h-[50vh]">
          {search.response.mode === "surat" ? (
            visibleSurahs.map((surah) => (
              <Link
                key={surah.nomor}
                href={`/surat/${surah.nomor}`}
                onClick={() => setSearchOpen(false)}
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
                Belum ada hasil untuk &ldquo;{search.query}&rdquo;.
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
                          onClick={() => setSearchOpen(false)}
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
        </div>
      )}
    </div>
  );

  const navbarContent = (
    <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
      <BrandLogo />

      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setSearchOpen(true)}
          aria-label="Cari ayat atau surat"
          className="rounded-full"
        >
          <RiSearchLine />
        </Button>

        <ReadingSettings mobile={!isTabletOrDesktop} dark={dark} onThemeChange={toggleTheme} />
      </div>
    </div>
  );

  return (
    <>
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

      {/* Tablet & Desktop: Shadcn Dialog */}
      {isTabletOrDesktop && (
        <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
          <DialogContent className="top-20 translate-y-0 rounded-md sm:top-24 sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Cari Ayat atau Surat</DialogTitle>
              <DialogDescription>
                Ketik makna ayat, referensi surat:ayat (mis. 2:255), atau nama
                surat.
              </DialogDescription>
            </DialogHeader>
            {searchBody}
          </DialogContent>
        </Dialog>
      )}

      {/* Mobile: Motion Bottom-Up Sheet */}
      <AnimatePresence>
        {!isTabletOrDesktop && searchOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-xs"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="mobile-search-title"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={MOBILE_SHEET_SPRING}
              className="fixed inset-0 flex h-dvh flex-col gap-4 bg-popover p-5 text-sm text-popover-foreground"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <h2
                    id="mobile-search-title"
                    className="font-heading text-base leading-none font-medium"
                  >
                    Cari Ayat atau Surat
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Ketik makna ayat, surat:ayat (2:255), atau nama surat.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Tutup pencarian"
                >
                  <RiCloseLine />
                </Button>
              </div>
              {searchBody}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
