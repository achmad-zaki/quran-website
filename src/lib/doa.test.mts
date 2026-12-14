import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  extractDoaGroups,
  filterDoaList,
  parseDoaList,
  parseDoaId,
  parseTentangSegments,
  type DoaItem,
  type SurahRefSummary,
} from "./doa.ts";

describe("parseDoaList", () => {
  it("parses valid API payloads and normalizes optional fields", () => {
    const items = parseDoaList({
      status: "success",
      data: [
        {
          id: 1,
          nama: "Doa Sebelum Tidur",
          ar: "بِسْمِكَ اللّٰهُمَّ أَمُوْتُ وَأَحْيَا",
          tr: "Bismikallaahumma amuutu wa ahyaa",
          idn: "Dengan nama-Mu ya Allah, aku mati dan aku hidup.",
          tentang: "HR. Bukhari no. 6324",
          grup: "Doa Harian",
          tag: ["tidur", "harian"],
        },
        {
          id: 2,
          nama: "Doa Kebaikan Dunia Akhirat",
          ar: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً",
          idn: "Ya Tuhan kami, berilah kami kebaikan di dunia dan akhirat.",
        },
      ],
    });

    assert.equal(items.length, 2);
    assert.equal(items[0]?.grup, "Doa Harian");
    assert.deepEqual(items[0]?.tag, ["tidur", "harian"]);
    assert.equal(items[1]?.tr, "");
    assert.equal(items[1]?.tentang, "");
    assert.equal(items[1]?.grup, "Lainnya");
    assert.deepEqual(items[1]?.tag, []);
  });

  it("throws when payload wrapper or data is invalid", () => {
    assert.throws(() => parseDoaList(null), /tidak tersedia/);
    assert.throws(() => parseDoaList({ status: "error", data: [] }), /tidak tersedia/);
    assert.throws(() => parseDoaList({ status: "success", data: [] }), /kosong/);
  });
});

describe("extractDoaGroups & filterDoaList", () => {
  const sample: DoaItem[] = [
    {
      id: 1,
      nama: "Doa Sebelum Tidur",
      ar: "بِسْمِكَ اللّٰهُمَّ أَمُوْتُ وَأَحْيَا",
      tr: "Bismikallaahumma amuutu wa ahyaa",
      idn: "Dengan nama-Mu ya Allah, aku mati dan aku hidup.",
      tentang: "HR. Bukhari",
      grup: "Doa Harian",
      tag: ["tidur", "malam"],
    },
    {
      id: 2,
      nama: "Doa Masuk Masjid",
      ar: "اَللّٰهُمَّ افْتَحْ لِيْ أَبْوَابَ رَحْمَتِكَ",
      tr: "Allaahummaf-tah lii abwaaba rahmatik",
      idn: "Ya Allah, bukalah untukku pintu-pintu rahmat-Mu.",
      tentang: "HR. Muslim",
      grup: "Ibadah",
      tag: ["masjid"],
    },
  ];

  it("counts unique groups in order of appearance", () => {
    assert.deepEqual(extractDoaGroups(sample), [
      { name: "Doa Harian", count: 1 },
      { name: "Ibadah", count: 1 },
    ]);
  });

  it("filters by group, title, translation, tag, or exact id", () => {
    assert.deepEqual(
      filterDoaList(sample, "", "Ibadah").map((d) => d.id),
      [2]
    );
    assert.deepEqual(
      filterDoaList(sample, "malam").map((d) => d.id),
      [1]
    );
    assert.deepEqual(
      filterDoaList(sample, "rahmat").map((d) => d.id),
      [2]
    );
    assert.deepEqual(
      filterDoaList(sample, "1").map((d) => d.id),
      [1]
    );
  });
});

describe("parseTentangSegments", () => {
  const surahs: SurahRefSummary[] = [
    { nomor: 2, namaLatin: "Al-Baqarah" },
    { nomor: 3, namaLatin: "Ali 'Imran" },
    { nomor: 14, namaLatin: "Ibrahim" },
    { nomor: 18, namaLatin: "Al-Kahf" },
    { nomor: 23, namaLatin: "Al-Mu'minun" },
    { nomor: 24, namaLatin: "An-Nur" },
    { nomor: 28, namaLatin: "Al-Qasas" },
    { nomor: 39, namaLatin: "Az-Zumar" },
    { nomor: 87, namaLatin: "Al-A'la" },
    { nomor: 112, namaLatin: "Al-Ikhlas" },
  ];

  it("links bracketed QS and surah+ayat references to /surat/[nomor]#ayat-[ayat]", () => {
    const segments = parseTentangSegments(
      'Allah berfirman: "..." (Az-Zumar [39]: 42) dan (QS. Ibrahim [14]: 41).',
      surahs
    );

    assert.deepEqual(segments, [
      { type: "text", text: 'Allah berfirman: "..." (' },
      { type: "surah-link", text: "Az-Zumar [39]: 42", href: "/surat/39#ayat-42" },
      { type: "text", text: ") dan (" },
      { type: "surah-link", text: "QS. Ibrahim [14]: 41", href: "/surat/14#ayat-41" },
      { type: "text", text: ")." },
    ]);
  });

  it("links named surah references without ayat to /surat/[nomor] and ignores non-surah phrases", () => {
    const segments = parseTentangSegments(
      "Membaca surat Al-A'la, surah Al-Mukminun, dan surat Al-Ikhlas; bukan surat khusus atau surah Al-Quran.",
      surahs
    );

    assert.deepEqual(segments, [
      { type: "text", text: "Membaca " },
      { type: "surah-link", text: "surat Al-A'la", href: "/surat/87" },
      { type: "text", text: ", " },
      { type: "surah-link", text: "surah Al-Mukminun", href: "/surat/23" },
      { type: "text", text: ", dan " },
      { type: "surah-link", text: "surat Al-Ikhlas", href: "/surat/112" },
      { type: "text", text: "; bukan surat khusus atau surah Al-Quran." },
    ]);
  });

  it("does not turn hadith volume:page numbers into surah links", () => {
    const segments = parseTentangSegments("HR. Al-Bukhari 2:446, Muslim 4:2084.", surahs);
    assert.deepEqual(segments, [
      { type: "text", text: "HR. Al-Bukhari 2:446, Muslim 4:2084." },
    ]);
  });
});

describe("parseDoaId", () => {
  it("accepts positive integer strings and rejects invalid ids", () => {
    assert.equal(parseDoaId("4"), 4);
    assert.equal(parseDoaId("227"), 227);
    assert.equal(parseDoaId("0"), null);
    assert.equal(parseDoaId("-1"), null);
    assert.equal(parseDoaId("4abc"), null);
  });
});
