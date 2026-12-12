import type { Metadata } from "next";
import { FloatingNavbar } from "@/components/floating-navbar";
import { PrayerSchedule } from "@/components/prayer-schedule";

export const metadata: Metadata = {
  title: "Jadwal Sholat Hari Ini — Nurul Quran",
  description: "Lihat waktu Subuh, Zuhur, Asar, Magrib, dan Isya hari ini berdasarkan kota atau kabupaten di Indonesia.",
};

export default function PrayerSchedulePage() {
  return (
    <>
      <FloatingNavbar variant="sticky" prayerScheduleActive />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8 sm:gap-8 sm:px-6 sm:py-12">
        <header className="flex flex-col gap-2">
          <h1 className="font-heading text-4xl font-medium sm:text-5xl">Jadwal Sholat</h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Lihat waktu sholat harian dan waktu sholat berikutnya di daerah pilihan Anda.
          </p>
        </header>
        <PrayerSchedule />
      </main>
    </>
  );
}
