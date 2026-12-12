import { FaqAccordion, type FaqItem } from "@/components/faq-accordion";
import { FloatingNavbar } from "@/components/floating-navbar";
import { HeroShowcase } from "@/components/hero-showcase";
import { MihrabFeaturesSection } from "@/components/mihrab-features-section";
import { SurahExplorer } from "@/components/surah-explorer";
import { Button } from "@/components/ui/button";
import { getCachedAllSurat } from "@/lib/quran-data";
import type { SurahSummary } from "@/lib/quran-helpers";
import {
  RiArrowRightLine,
  RiQuestionLine
} from "@remixicon/react";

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
  let surahs: SurahSummary[] = [];
  try {
    surahs = await getCachedAllSurat();
  } catch {
    // Upstream failure is handled per-request without poisoning the cache.
  }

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

            <SurahExplorer surahs={surahs} />
          </div>
        </section>

        {/* 3. Keunggulan dengan Bingkai Lengkung Mihrab */}
        <MihrabFeaturesSection />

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
