import { cacheLife } from "next/cache";
import { quran } from "@/lib/quran-search";
import {
  QARI_OPTIONS,
  parseSurahNumber,
  type QariOption,
  type ShowcaseSurah,
  type ShowcaseVerse,
  type SurahAdjacentRef,
  type SurahReaderData,
  type SurahReaderVerse,
  type SurahSummary,
} from "@/lib/quran-helpers";

export {
  QARI_OPTIONS,
  parseSurahNumber,
  type QariOption,
  type ShowcaseSurah,
  type ShowcaseVerse,
  type SurahAdjacentRef,
  type SurahReaderData,
  type SurahReaderVerse,
  type SurahSummary,
};

const FALLBACK_FATIHAH: ShowcaseSurah = {
  nomor: 1,
  nama: "الفاتحة",
  namaLatin: "Al-Fatihah",
  jumlahAyat: 7,
  verses: [
    {
      nomorAyat: 1,
      teksArab: "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ",
      teksLatin: "Bismillāhir-raḥmānir-raḥīm(i).",
      teksIndonesia: "Dengan nama Allah Yang Maha Pengasih lagi Maha Penyayang.",
      audioUrl:
        "https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/001001.mp3",
    },
    {
      nomorAyat: 2,
      teksArab: "اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَۙ",
      teksLatin: "Al-ḥamdu lillāhi rabbil-‘ālamīn(a).",
      teksIndonesia: "Segala puji bagi Allah, Tuhan semesta alam,",
      audioUrl:
        "https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/001002.mp3",
    },
    {
      nomorAyat: 3,
      teksArab: "الرَّحْمٰنِ الرَّحِيْمِۙ",
      teksLatin: "Ar-raḥmānir-raḥīm(i).",
      teksIndonesia: "Yang Maha Pengasih lagi Maha Penyayang,",
      audioUrl:
        "https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/001003.mp3",
    },
  ],
};

const FALLBACK_IKHLAS: ShowcaseSurah = {
  nomor: 112,
  nama: "الإخلاص",
  namaLatin: "Al-Ikhlas",
  jumlahAyat: 4,
  verses: [
    {
      nomorAyat: 1,
      teksArab: "قُلْ هُوَ اللّٰهُ اَحَدٌۚ",
      teksLatin: "Qul huwallāhu aḥad(un).",
      teksIndonesia: "Katakanlah (Nabi Muhammad), 'Dialah Allah Yang Maha Esa.'",
      audioUrl:
        "https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/112001.mp3",
    },
    {
      nomorAyat: 2,
      teksArab: "اَللّٰهُ الصَّمَدُۚ",
      teksLatin: "Allāhuṣ-ṣamad(u).",
      teksIndonesia: "Allah tempat meminta segala sesuatu.",
      audioUrl:
        "https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/112002.mp3",
    },
    {
      nomorAyat: 3,
      teksArab: "لَمْ يَلِدْ وَلَمْ يُوْلَدْۙ",
      teksLatin: "Lam yalid wa lam yūlad.",
      teksIndonesia: "Dia tidak beranak dan tidak pula diperanakkan,",
      audioUrl:
        "https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/112003.mp3",
    },
    {
      nomorAyat: 4,
      teksArab: "وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ",
      teksLatin: "Wa lam yakul lahū kufuwan aḥad(un).",
      teksIndonesia: "serta tidak ada sesuatu pun yang setara dengan-Nya.",
      audioUrl:
        "https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/112004.mp3",
    },
  ],
};

export async function getCachedAllSurat(): Promise<SurahSummary[]> {
  "use cache";
  cacheLife("days");
  try {
    const allSurat = await quran.getAllSurat();
    return allSurat.map((s) => ({
      nomor: s.nomor,
      nama: s.nama,
      namaLatin: s.namaLatin,
      jumlahAyat: s.jumlahAyat,
      tempatTurun: s.tempatTurun,
      arti: s.arti,
    }));
  } catch {
    return [];
  }
}

export async function getCachedHomeData() {
  "use cache";
  cacheLife("days");

  let surahs: SurahSummary[] = [];
  let heroSurah: ShowcaseSurah = FALLBACK_FATIHAH;
  let footerSurah: ShowcaseSurah = FALLBACK_IKHLAS;
  let reminderAyat = {
    teksArab: "فَاِنَّ مَعَ الْعُسْرِ يُسْرًاۙ",
    teksIndonesia: "Maka sesungguhnya beserta kesulitan ada kemudahan.",
    referensi: "QS. Asy-Syarh : 5",
  };

  try {
    const [allSurat, fatihah, ikhlas, reminder] = await Promise.all([
      quran.getAllSurat(),
      quran.getSurat(1),
      quran.getSurat(112),
      quran.getAyat(94, 5),
    ]);

    surahs = allSurat.map((s) => ({
      nomor: s.nomor,
      nama: s.nama,
      namaLatin: s.namaLatin,
      jumlahAyat: s.jumlahAyat,
      tempatTurun: s.tempatTurun,
      arti: s.arti,
    }));

    if (fatihah?.ayat?.length) {
      heroSurah = {
        nomor: fatihah.nomor,
        nama: fatihah.nama,
        namaLatin: fatihah.namaLatin,
        jumlahAyat: fatihah.jumlahAyat,
        verses: fatihah.ayat.map((a) => ({
          nomorAyat: a.nomorAyat,
          teksArab: a.teksArab,
          teksLatin: a.teksLatin,
          teksIndonesia: a.teksIndonesia,
          audioUrl: a.audio["05"] ?? "",
        })),
      };
    }

    if (ikhlas?.ayat?.length) {
      footerSurah = {
        nomor: ikhlas.nomor,
        nama: ikhlas.nama,
        namaLatin: ikhlas.namaLatin,
        jumlahAyat: ikhlas.jumlahAyat,
        verses: ikhlas.ayat.map((a) => ({
          nomorAyat: a.nomorAyat,
          teksArab: a.teksArab,
          teksLatin: a.teksLatin,
          teksIndonesia: a.teksIndonesia,
          audioUrl: a.audio["05"] ?? "",
        })),
      };
    }

    if (reminder?.teksArab && reminder?.teksIndonesia) {
      reminderAyat = {
        teksArab: reminder.teksArab,
        teksIndonesia: reminder.teksIndonesia,
        referensi: "QS. Asy-Syarh : 5",
      };
    }
  } catch {
    // Fallback to static showcase data if upstream API is unreachable at build time.
  }

  return { surahs, heroSurah, footerSurah, reminderAyat };
}

export async function getCachedSuratDetail(
  nomor: number
): Promise<SurahReaderData | null> {
  "use cache";
  cacheLife("days");

  if (nomor < 1 || nomor > 114) return null;

  try {
    const { surat, tafsir } = await quran.getSuratWithTafsir(nomor);
    const tafsirMap = new Map<number, string>();
    for (const item of tafsir?.tafsir ?? []) {
      tafsirMap.set(item.ayat, item.teks);
    }

    const toAdjacent = (
      ref: typeof surat.suratSebelumnya
    ): SurahAdjacentRef | null => {
      if (!ref) return null;
      return {
        nomor: ref.nomor,
        namaLatin: ref.namaLatin,
        nama: ref.nama,
        jumlahAyat: ref.jumlahAyat,
      };
    };

    return {
      nomor: surat.nomor,
      nama: surat.nama,
      namaLatin: surat.namaLatin,
      jumlahAyat: surat.jumlahAyat,
      tempatTurun: surat.tempatTurun,
      arti: surat.arti,
      deskripsi: surat.deskripsi,
      audioFull: Object.fromEntries(Object.entries(surat.audioFull)),
      verses: surat.ayat.map((a) => ({
        nomorAyat: a.nomorAyat,
        teksArab: a.teksArab,
        teksLatin: a.teksLatin,
        teksIndonesia: a.teksIndonesia,
        audio: Object.fromEntries(Object.entries(a.audio)),
        tafsir: tafsirMap.get(a.nomorAyat),
      })),
      suratSebelumnya: toAdjacent(surat.suratSebelumnya),
      suratSelanjutnya: toAdjacent(surat.suratSelanjutnya),
    };
  } catch {
    return null;
  }
}
