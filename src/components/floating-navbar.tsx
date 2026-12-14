"use client";

import * as React from "react";
import Image from "next/image";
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
import { cn } from "cn";

const MAX_DIALOG_RESULTS = 6;

function BrandLogo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      aria-label="Nurul Quran"
      className="group inline-flex items-center justify-center leading-none"
    >
      <Image
        src="/images/logo.webp"
        alt="Nurul Quran"
        width={56}
        height={56}
        priority
        className="size-12 object-contain transition-opacity group-hover:opacity-85 sm:size-14"
      />
    </Link>
  );
}

const emptySubscribe = () => () => {};

function subscribeResize(onChange: () => void) {
  window.addEventListener("resize", onChange, { passive: true });
  return () => window.removeEventListener("resize", onChange);
}

export function FloatingNavbar({
  prayerScheduleActive = false,
  doaActive = false,
}: {
  prayerScheduleActive?: boolean;
  doaActive?: boolean;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(emptySubscribe, () => true, () => false);
  const viewportWidth = React.useSyncExternalStore(subscribeResize, () => window.innerWidth, () => 1440);
  const isTabletOrDesktop = viewportWidth >= 768;
  const [searchOpen, setSearchOpen] = React.useState(false);
  const dark = mounted && resolvedTheme === "dark";

  const search = useAyatSearch();

  function changeSearchOpen(open: boolean) {
    if (!open) search.stopMedia();
    setSearchOpen(open);
  }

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
    <div className="mx-auto grid w-full max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
      <nav aria-label="Menu utama" className="flex items-center gap-1 justify-self-start sm:gap-1.5">
        <Button asChild variant={prayerScheduleActive ? "secondary" : "ghost"} className="rounded-full px-2.5 text-xs sm:px-3 sm:text-sm">
          <Link href="/jadwal-sholat" aria-current={prayerScheduleActive ? "page" : undefined}>
            Jadwal Sholat
          </Link>
        </Button>

        <Button asChild variant={doaActive ? "secondary" : "ghost"} className="rounded-full px-2.5 text-xs sm:px-3 sm:text-sm">
          <Link href="/doa" aria-label="Doa dan Dzikir" aria-current={doaActive ? "page" : undefined}>
            Doa
          </Link>
        </Button>
      </nav>

      <div className="justify-self-center">
        <BrandLogo />
      </div>

      <div className="flex items-center gap-1 justify-self-end sm:gap-1.5">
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

        <ReadingSettings mobile={!isTabletOrDesktop} dark={dark} onThemeChange={toggleTheme} />
      </div>
    </div>
  );

  return (
    <Dialog open={searchOpen} onOpenChange={changeSearchOpen}>
      <header className="sticky top-0 z-40 flex h-20 w-full items-center border-b border-border/60 bg-card/90 px-4 backdrop-blur-md sm:px-6">
        {navbarContent}
      </header>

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
