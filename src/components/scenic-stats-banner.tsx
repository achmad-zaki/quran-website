import Image from "next/image";
import Link from "next/link";
import { RiBookmark3Line } from "@remixicon/react";
import { Button } from "@/components/ui/button";

const STATS_CARDS = [
  {
    value: "114",
    title: "Surat lengkap",
    description:
      "Tersusun rapi dari Al-Fatihah hingga An-Nas, dilengkapi filter Makkiyah, Madaniyah, dan pencarian cepat.",
  },
  {
    value: "6.236",
    title: "Ayat & pencarian makna",
    description:
      "Cari berdasarkan topik kehidupan dalam bahasa Indonesia, suara, maupun referensi langsung nomor surat:ayat.",
  },
  {
    value: "6 Qari",
    title: "Murottal & tafsir",
    description:
      "Dengarkan bacaan per ayat atau satu surat penuh dengan pilihan 6 qari dunia beserta tafsir Kemenag RI.",
  },
];

export function ScenicStatsBanner() {
  return (
    <section id="cara-kerja" className="py-10 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[28px] border border-border/60 shadow-lg">
          {/* Scenic Mosque Background Illustration */}
          <Image
            src="/illustrations/scenic-mosque-banner.jpg"
            alt="Panorama senja kubah masjid dan bulan sabit di balik perbukitan"
            fill
            sizes="(max-width: 1200px) 100vw, 1152px"
            className="object-cover object-center"
          />
          {/* Subtle readability gradient on the left & bottom */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#E6E5DF]/92 via-[#E6E5DF]/65 to-transparent dark:from-[#1f241c]/92 dark:via-[#1f241c]/70 dark:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#E6E5DF]/60 via-transparent to-transparent dark:from-[#1f241c]/65" />

          <div className="relative z-10 flex flex-col gap-12 p-6 sm:p-10 lg:p-12">
            {/* Top-left editorial block */}
            <div className="flex max-w-lg flex-col gap-5">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-card/85 px-3.5 py-1.5 text-xs font-medium text-foreground backdrop-blur-sm">
                <RiBookmark3Line className="size-3.5 text-primary" />
                <span dir="rtl" lang="ar" className="font-arabic text-sm">
                  كيف يعمل
                </span>
                <span className="text-muted-foreground">· Cara Kerja</span>
              </span>

              <h2 className="font-serif text-3xl font-normal tracking-[-0.02em] leading-[1.08] text-foreground sm:text-5xl">
                Dari kata kunci pertama hingga tadabbur mendalam
              </h2>

              <p className="text-pretty text-sm leading-relaxed text-foreground/80 sm:text-base">
                Alur baca yang ringkas membantu Anda langsung menemukan ayat,
                menyimak murottal, dan membaca tafsirnya tanpa gangguan.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="lg" className="px-5">
                  <Link href="/surat/1">Baca Al-Fatihah</Link>
                </Button>
                <Button
                  asChild
                  variant="secondary"
                  size="lg"
                  className="bg-card/80 px-5 backdrop-blur-sm hover:bg-card"
                >
                  <a href="#daftar-surat">Lihat 114 Surat</a>
                </Button>
              </div>
            </div>

            {/* Bottom 3 Frosted Glass Cards */}
            <div className="grid gap-4 md:grid-cols-3">
              {STATS_CARDS.map((card) => (
                <div
                  key={card.title}
                  className="flex flex-col gap-3 rounded-2xl border border-white/40 bg-card/78 p-6 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-card/80"
                >
                  <span className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
                    {card.value}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-sm font-semibold text-foreground">
                      {card.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {card.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
