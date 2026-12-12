import { FaqAccordion, type FaqItem } from "@/components/faq-accordion";
import { FloatingNavbar } from "@/components/floating-navbar";
import { HeroShowcase } from "@/components/hero-showcase";
import { SurahExplorer } from "@/components/surah-explorer";
import { Button } from "@/components/ui/button";
import { extractDoaGroups, type DoaItem } from "@/lib/doa";
import { getCachedAllDoa } from "@/lib/doa-data";
import { getCachedAllSurat } from "@/lib/quran-data";
import { getQariList, type SurahSummary } from "@/lib/quran-helpers";
import {
  RiArrowRightLine,
  RiHandHeartLine,
  RiQuestionLine,
} from "@remixicon/react";
import Image from "next/image";
import Link from "next/link";

const QARI_ILLUSTRATIONS = [
  "/qori/Studio Portrait of a Smiling Cleric.png",
  "/qori/Dignified Middle Eastern Man Portrait.png",
  "/qori/Dignified Sheikh in Traditional Attire.png",
  "/qori/Gulf Attire Portrait on Grey Gradient.png",
  "/qori/Polished Keffiyeh Portrait in Studio Light.png",
  "/qori/Smiling Middle Eastern Man in Traditional Attire.png",
];

const FAQ_ITEMS: FaqItem[] = [
  {
    category: "PENCARIAN",
    question: "Bagaimana cara mencari ayat berdasarkan makna atau topik?",
    answer:
      "Ketik pertanyaan atau topik dalam bahasa Indonesia di kotak pencarian Hero—misalnya 'sabar menghadapi ujian' atau 'ketenangan hati'. Anda juga bisa menekan ikon mikrofon untuk mencari menggunakan suara.",
  },
  {
    category: "REFERENSI",
    question: "Bisakah langsung mencari dengan nomor surat dan ayat?",
    answer:
      "Bisa. Masukkan format seperti 2:255, 36:1, atau QS 18:10 pada kolom pencarian untuk langsung membuka teks Arab, transliterasi Latin, terjemahan Indonesia, dan murottal ayat tersebut.",
  },
  {
    category: "AUDIO & TAFSIR",
    question: "Dari mana sumber terjemahan, tafsir, dan 6 qari murottal?",
    answer:
      "Seluruh teks Al-Qur'an, terjemahan serta tafsir Kementerian Agama RI, dan audio murottal 6 qari per ayat maupun full surat bersumber dari layanan resmi EQuran.id API v2.",
  },
  {
    category: "HALAMAN SURAT",
    question: "Bagaimana cara membaca satu surat penuh beserta tafsirnya?",
    answer:
      "Pilih salah satu dari 114 kartu surat di bagian Daftar Surat atau klik tombol 'Baca Al-Qur'an' di navigasi atas untuk membuka halaman pembaca surat lengkap dengan pilihan 6 Qari dan panel tafsir.",
  },
];

export default async function Home() {
  const [surahsResult, doaResult] = await Promise.allSettled([
    getCachedAllSurat(),
    getCachedAllDoa(),
  ]);

  const surahs: SurahSummary[] =
    surahsResult.status === "fulfilled" ? surahsResult.value : [];
  const loadFailed = surahsResult.status === "rejected";

  const doaItems: DoaItem[] =
    doaResult.status === "fulfilled" ? doaResult.value : [];
  const doaGroups = extractDoaGroups(doaItems).slice(0, 6);
  const featuredDoa = doaItems.slice(0, 4);

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <FloatingNavbar />

      <main className="flex-1">
        {/* 1. Hero + Pencarian Ayat + Panel Hasil Pencarian */}
        <HeroShowcase />

        {/* 2. Indeks 114 Surat */}
        <section id="daftar-surat" className="scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 sm:px-6">
            <div className="flex flex-col gap-3">
              <h2 className="font-serif text-balance text-3xl font-normal tracking-[-0.02em] sm:text-4xl">
                Daftar 114 surat Al-Qur&apos;anul Karim
              </h2>
              <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
                Pilih surat untuk membaca ayat lengkap beserta transliterasi
                Latin, tafsir Kemenag RI, dan pemutar murottal 6 qari.
              </p>
            </div>

            <SurahExplorer surahs={surahs} loadFailed={loadFailed} />
          </div>
        </section>

        {/* 3. Pintasan Doa & Dzikir */}
        <section id="doa" aria-labelledby="doa-heading" className="scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="flex flex-col gap-3">
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-3.5 py-1.5 text-xs font-medium text-secondary-foreground">
                  <RiHandHeartLine className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Doa &amp; Dzikir</span>
                </span>
                <h2 id="doa-heading" className="font-serif text-balance text-3xl font-normal tracking-[-0.02em] sm:text-4xl">
                  Doa &amp; dzikir harian
                </h2>
                <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Kumpulan doa sehari-hari beserta teks Arab, bacaan Latin, dan
                  terjemahan bahasa Indonesia.
                </p>
              </div>

              <Button asChild variant="outline" className="w-fit shrink-0">
                <Link href="/doa">
                  Lihat Semua Doa
                  <RiArrowRightLine data-icon="inline-end" />
                </Link>
              </Button>
            </div>

            {doaGroups.length > 0 && (
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
                {doaGroups.map((group) => (
                  <Button
                    key={group.name}
                    asChild
                    variant="secondary"
                    size="sm"
                    className="shrink-0 rounded-full"
                  >
                    <Link href={`/doa?grup=${encodeURIComponent(group.name)}`}>
                      {group.name} ({group.count})
                    </Link>
                  </Button>
                ))}
              </div>
            )}

            {featuredDoa.length > 0 ? (
              <div className="grid gap-3.5 sm:grid-cols-2">
                {featuredDoa.map((doa) => (
                  <Link
                    key={doa.id}
                    href={`/doa?id=${doa.id}`}
                    className="group flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5 text-left shadow-xs transition-colors hover:border-primary/40"
                  >
                    <div className="flex flex-col gap-2">
                      <span className="w-fit rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                        {doa.grup}
                      </span>
                      <h3 className="font-serif text-lg leading-snug text-foreground transition-colors group-hover:text-primary">
                        {doa.nama}
                      </h3>
                    </div>

                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic line-clamp-1 text-right text-xl leading-loose text-foreground"
                    >
                      {doa.ar}
                    </p>

                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {doa.idn}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
                Jelajahi ratusan doa dan dzikir harian lengkap di{" "}
                <Link href="/doa" className="font-medium text-primary underline underline-offset-2">
                  halaman Doa &amp; Dzikir
                </Link>
                .
              </div>
            )}
          </div>
        </section>

        <section id="qori" aria-labelledby="qori-heading" className="py-16 sm:py-20">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 sm:px-6">
            <div className="flex flex-col gap-3">
              <h2 id="qori-heading" className="font-serif text-balance text-3xl font-normal tracking-[-0.02em] sm:text-4xl">
                Qori Murottal
              </h2>
              <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
                Kenali para qori yang bacaannya bisa Anda dengarkan di pemutar murottal.
              </p>
            </div>

            <ul role="list" className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {getQariList().map((qari, index) => (
                <li key={qari.id} className="overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-xs">
                  <div className="relative aspect-square bg-muted">
                    <Image
                      src={QARI_ILLUSTRATIONS[index]}
                      alt=""
                      fill
                      sizes="(min-width: 1152px) 355px, (min-width: 1024px) calc((100vw - 88px) / 3), (min-width: 640px) calc((100vw - 68px) / 2), calc((100vw - 44px) / 2)"
                      className="object-cover"
                    />
                    <span className="absolute top-2 right-2 rounded-full bg-card px-2.5 py-1 text-xs font-medium text-card-foreground sm:top-3 sm:right-3">
                      Ilustrasi
                    </span>
                  </div>
                  <h3 className="px-3 py-3 font-serif text-base leading-snug sm:px-5 sm:py-4 sm:text-xl">
                    {qari.name}
                  </h3>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4. FAQ */}
        <section id="faq" className="py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
            <div className="flex flex-col gap-4 lg:col-span-4">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-3.5 py-1.5 text-xs font-medium text-secondary-foreground">
                <RiQuestionLine className="size-3.5 text-primary" />
                <span>Tanya Jawab</span>
              </span>
              <h2 className="font-serif text-balance text-3xl font-normal tracking-[-0.02em] sm:text-4xl">
                Pertanyaan yang sering diajukan
              </h2>
              <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
                Panduan ringkas penggunaan pencarian semantik, referensi
                surat:ayat, dan pembacaan surat penuh.
              </p>
              <Button asChild className="w-fit">
                <a href="#pencarian">
                  Mulai Cari Ayat
                  <RiArrowRightLine data-icon="inline-end" />
                </a>
              </Button>
            </div>

            <div className="lg:col-span-8">
              <FaqAccordion items={FAQ_ITEMS} />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
