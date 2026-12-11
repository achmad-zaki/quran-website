import Image from "next/image";
import {
  RiAwardLine,
  RiBookmarkLine,
  RiBookOpenLine,
} from "@remixicon/react";

export function MihrabFeaturesSection() {
  return (
    <section id="keunggulan" className="py-16 sm:py-24">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-12 px-4 sm:px-6">
        {/* Centered Header */}
        <div className="flex max-w-2xl flex-col items-center gap-4 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3.5 py-1.5 text-xs font-medium text-secondary-foreground">
            <RiAwardLine className="size-3.5 text-primary" />
            <span dir="rtl" lang="ar" className="font-arabic text-sm">
              مزايا
            </span>
            <span className="text-muted-foreground">· Keunggulan</span>
          </span>

          <h2 className="font-serif text-balance text-3xl font-normal tracking-[-0.02em] leading-[1.1] text-foreground sm:text-5xl">
            Tadabbur Al-Qur&apos;an yang terasa tenang dan terarah
          </h2>

          <p className="max-w-lg text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
            Temukan ayat relevan dengan pencarian makna, dengarkan bacaan
            merdu 6 qari, dan pahami kandungannya melalui tafsir ringkas.
          </p>
        </div>

        {/* 3-Column Mihrab Showcase */}
        <div className="grid w-full items-center gap-10 md:grid-cols-12 md:gap-8">
          {/* Left Feature */}
          <div className="flex flex-col items-center gap-3 text-center md:col-span-4">
            <h3 className="font-serif text-2xl font-normal leading-snug text-foreground sm:text-[1.75rem]">
              Pencarian makna untuk setiap suasana
            </h3>
            <p className="max-w-xs text-pretty text-sm leading-relaxed text-muted-foreground">
              Ketik topik kehidupan, doa, atau nomor surat dan ayat untuk
              menemukan petunjuk Al-Qur&apos;an dengan cepat.
            </p>
            <div className="mt-1 inline-flex items-center gap-2 text-xs font-semibold text-foreground/85">
              <RiBookmarkLine className="size-4 text-primary" />
              <span>Dirancang untuk tadabbur harian</span>
            </div>
          </div>

          {/* Center Pointed Mihrab Arch Frame */}
          <div className="flex justify-center md:col-span-4">
            <div className="relative aspect-[3/4] w-full max-w-[300px]">
              <svg
                viewBox="0 0 300 400"
                className="size-full drop-shadow-md"
                role="img"
                aria-label="Ilustrasi ruang baca mushaf dalam bingkai lengkung mihrab"
              >
                <defs>
                  <clipPath id="mihrab-arch-clip">
                    <path d="M 10,390 L 10,145 L 34,118 L 34,82 C 34,62 64,46 94,40 C 118,28 138,14 150,6 C 162,14 182,28 206,40 C 236,46 266,62 266,82 L 266,118 L 290,145 L 290,390 Z" />
                  </clipPath>
                </defs>
                <image
                  href="/illustrations/mihrab-sanctuary.jpg"
                  x="0"
                  y="0"
                  width="300"
                  height="400"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#mihrab-arch-clip)"
                />
                <path
                  d="M 10,390 L 10,145 L 34,118 L 34,82 C 34,62 64,46 94,40 C 118,28 138,14 150,6 C 162,14 182,28 206,40 C 236,46 266,62 266,82 L 266,118 L 290,145 L 290,390 Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4.5"
                  className="text-primary"
                />
              </svg>
              {/* Hidden Next/Image preload hint for crisp caching */}
              <Image
                src="/illustrations/mihrab-sanctuary.jpg"
                alt=""
                width={1}
                height={1}
                className="sr-only"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Right Feature */}
          <div className="flex flex-col items-center gap-3 text-center md:col-span-4">
            <h3 className="font-serif text-2xl font-normal leading-snug text-foreground sm:text-[1.75rem]">
              Murottal &amp; tafsir yang tepercaya
            </h3>
            <p className="max-w-xs text-pretty text-sm leading-relaxed text-muted-foreground">
              Putar lantunan ayat per ayat atau surat penuh dari 6 qari dunia,
              lengkap dengan transliterasi Latin dan tafsir Kemenag RI.
            </p>
            <div className="mt-1 inline-flex items-center gap-2 text-xs font-semibold text-foreground/85">
              <RiBookOpenLine className="size-4 text-primary" />
              <span>Terjemahan resmi &amp; audio jernih</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
