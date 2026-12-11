"use client";

import Image from "next/image";
import Link from "next/link";
import { RiArrowRightLine } from "@remixicon/react";
import {
  HeroSearchBar,
  HeroSearchResults,
  useAyatSearch,
} from "@/components/hero-ayat-search";
import { Button } from "@/components/ui/button";

export function HeroShowcase() {
  const search = useAyatSearch();

  return (
    <section id="pencarian">
      <div className="relative flex min-h-screen items-center overflow-x-clip">
        <Image
          src="/illustrations/Serene Crescent Oasis Mosque Landscape.png"
          alt="Panorama masjid oasis dan bulan sabit yang tenang"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/72 via-background/58 to-background/75 dark:from-background/82 dark:via-background/72 dark:to-background/85" />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 py-24 text-center sm:py-28">
            <div className="flex flex-col items-center gap-4">
              <h1 className="font-serif text-balance text-4xl font-normal tracking-[-0.02em] leading-[1.06] text-foreground sm:text-5xl lg:text-[3.5rem]">
                Cara teduh menyelami makna Al-Qur&apos;an
              </h1>
              <p className="max-w-xl text-pretty text-base leading-relaxed text-foreground/80">
                Cari ayat berdasarkan makna, dengarkan lantunan 6 qari pilihan,
                dan baca terjemahan serta tafsir Kemenag RI dalam satu ruang baca
                yang tenang.
              </p>
            </div>

            <div className="w-full max-w-2xl">
              <HeroSearchBar
                query={search.query}
                setQuery={search.setQuery}
                loading={search.loading}
                listening={search.listening}
                onSubmit={(e) => {
                  e.preventDefault();
                  void search.runSearch(search.query);
                }}
                onClear={search.clearSearch}
                onVoice={search.toggleVoiceSearch}
                onPickTopic={(topic) => void search.runSearch(topic)}
                centered
              >
                <HeroSearchResults
                  query={search.query}
                  loading={search.loading}
                  error={search.error}
                  response={search.response}
                  playingKey={search.playingKey}
                  copiedKey={search.copiedKey}
                  onRetry={() => void search.runSearch(search.query)}
                  onClear={search.clearSearch}
                  onToggleAudio={search.toggleAudio}
                  onCopy={(item) => void search.copyAyat(item)}
                  onQuickRef={(ref) => void search.runSearch(ref)}
                />
              </HeroSearchBar>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Button asChild size="lg" className="px-6">
                <Link href="/surat/1">
                  Mulai Membaca
                  <RiArrowRightLine data-icon="inline-end" />
                </Link>
              </Button>
              <Button
                asChild
                variant="secondary"
                size="lg"
                className="bg-card/85 px-6 backdrop-blur-sm hover:bg-card"
              >
                <a href="#daftar-surat">Jelajahi 114 Surat</a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
