"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  RiArrowRightLine,
  RiPauseFill,
  RiPlayFill,
  RiSearchLine,
} from "@remixicon/react";
import { BrandLogo } from "@/components/site-header";
import { dispatchQuranSearch } from "@/components/hero-ayat-search";
import type { ShowcaseSurah } from "@/lib/quran-helpers";
import { cn } from "@/lib/utils";

const FOOTER_COLUMNS = [
  {
    title: "Eksplorasi",
    links: [
      { label: "Pencarian Makna", href: "/#pencarian" },
      { label: "Keunggulan", href: "/#keunggulan" },
      { label: "Indeks 114 Surat", href: "/#daftar-surat" },
    ],
  },
  {
    title: "Surat Pilihan",
    links: [
      { label: "Al-Fatihah (1)", href: "/surat/1" },
      { label: "Al-Kahfi (18)", href: "/surat/18" },
      { label: "Ya-Sin (36)", href: "/surat/36" },
    ],
  },
  {
    title: "Informasi",
    links: [
      { label: "Ayat Pengingat", href: "/#pengingat" },
      { label: "Tanya Jawab", href: "/#faq" },
      { label: "Al-Mulk (67)", href: "/surat/67" },
    ],
  },
];

export function SiteFooter({ footerSurah }: { footerSurah: ShowcaseSurah }) {
  const [quickQuery, setQuickQuery] = React.useState("");
  const [activeIdx, setActiveIdx] = React.useState(1);
  const [playing, setPlaying] = React.useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  const verses = footerSurah.verses.slice(0, 3);
  const activeVerse = verses[Math.min(activeIdx, Math.max(verses.length - 1, 0))];

  React.useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const handleQuickJump = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    if (!trimmed) return;
    dispatchQuranSearch(trimmed);
    document.getElementById("pencarian")?.scrollIntoView({ behavior: "smooth" });
  };

  const togglePlay = () => {
    if (!activeVerse?.audioUrl) return;
    if (playing) {
      audioRef.current?.pause();
      setPlaying(false);
      return;
    }
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.onended = () => setPlaying(false);
      audioRef.current.onerror = () => setPlaying(false);
    }
    audioRef.current.src = activeVerse.audioUrl;
    void audioRef.current.play().catch(() => setPlaying(false));
    setPlaying(true);
  };

  return (
    <footer className="relative overflow-hidden border-t border-border/60 bg-background pt-16 pb-12 sm:pt-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12">
        {/* Left Column */}
        <div className="flex flex-col gap-7 lg:col-span-6">
          <BrandLogo />

          <h2 className="font-serif max-w-md text-3xl font-normal tracking-[-0.02em] leading-[1.1] text-foreground sm:text-4xl">
            Bangun kebiasaan tadabbur Al-Qur&apos;an setiap hari
          </h2>

          {/* Quick-search stone bar */}
          <form
            onSubmit={handleQuickJump}
            className="flex w-full max-w-md items-center gap-2 rounded-2xl border border-border bg-secondary/80 p-1.5"
          >
            <label htmlFor="footer-quick-search" className="sr-only">
              Lompat cepat ke pencarian ayat
            </label>
            <div className="relative flex flex-1 items-center">
              <RiSearchLine className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
              <input
                id="footer-quick-search"
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Cari ayat atau topik (mis. 2:255)..."
                className="h-10 w-full bg-transparent pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </div>
            <button
              type="submit"
              aria-label="Cari ayat sekarang"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <RiArrowRightLine className="size-4" />
            </button>
          </form>

          {/* 3 Link Columns */}
          <div className="grid grid-cols-3 gap-6 pt-2">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="flex flex-col gap-2.5">
                <p className="text-xs font-semibold text-foreground">
                  {col.title}
                </p>
                <ul className="flex flex-col gap-2">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-xs text-muted-foreground transition-colors hover:text-primary sm:text-sm"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="pt-2 text-xs text-muted-foreground">
            © 2026 Nurul Quran · Data ayat, terjemahan
            Kemenag RI, tafsir &amp; audio murottal bersumber dari EQuran.id.
          </p>
        </div>

        {/* Right Column: Overlapping Dual Showcase Cards */}
        <div className="relative mx-auto flex w-full max-w-[440px] flex-col items-start pb-12 sm:pb-16 lg:col-span-6 lg:max-w-none">
          {/* Upper-left Interactive Al-Ikhlas Mini Card */}
          <div className="relative z-10 w-[76%] rounded-3xl border border-border/70 bg-card p-3.5 shadow-xl sm:w-[68%]">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-secondary">
              <Image
                src="/illustrations/mihrab-sanctuary.jpg"
                alt="Ilustrasi ruang baca mushaf Al-Qur'an"
                fill
                sizes="300px"
                className="object-cover"
              />
              <div className="absolute top-2.5 left-2.5 rounded-full bg-card/85 px-2.5 py-0.5 text-[10px] font-medium text-foreground backdrop-blur-sm">
                Surat {footerSurah.nomor}
              </div>
              <div className="absolute top-2.5 right-2.5 rounded-full bg-card/85 px-2.5 py-0.5 text-[10px] font-medium text-foreground tabular-nums backdrop-blur-sm">
                {activeIdx + 1}/{footerSurah.jumlahAyat}
              </div>
            </div>

            <div className="-mt-4 flex justify-center">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={
                  playing ? "Jeda murottal Al-Ikhlas" : "Putar murottal Al-Ikhlas"
                }
                className="relative z-10 flex size-9 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground shadow-md transition-transform hover:scale-105"
              >
                {playing ? (
                  <RiPauseFill className="size-4" />
                ) : (
                  <RiPlayFill className="size-4 translate-x-0.5" />
                )}
              </button>
            </div>

            <p className="mt-1 text-center text-xs font-semibold text-foreground">
              {footerSurah.namaLatin}
            </p>

            <div className="mt-2.5 flex flex-col gap-1 text-center">
              {verses.map((v, i) => (
                <button
                  key={v.nomorAyat}
                  type="button"
                  onClick={() => {
                    setActiveIdx(i);
                    if (playing) {
                      setPlaying(false);
                      audioRef.current?.pause();
                    }
                  }}
                  dir="rtl"
                  lang="ar"
                  className={cn(
                    "font-arabic rounded-lg px-2 py-1 text-base leading-relaxed transition-colors",
                    i === activeIdx
                      ? "bg-accent font-bold text-foreground"
                      : "text-foreground/75 hover:bg-secondary/60"
                  )}
                >
                  {v.teksArab}
                </button>
              ))}
            </div>
          </div>

          {/* Lower-right Architectural Scenic Card */}
          <div className="relative z-20 -mt-20 ml-auto w-[62%] rounded-3xl border-4 border-card bg-card shadow-2xl sm:-mt-28 sm:w-[56%]">
            <div className="relative aspect-square w-full overflow-hidden rounded-[20px]">
              <Image
                src="/illustrations/scenic-mosque-banner.jpg"
                alt="Ilustrasi kubah dan menara masjid saat senja"
                fill
                sizes="280px"
                className="object-cover object-right"
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
