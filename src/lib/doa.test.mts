import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  extractDoaGroups,
  filterDoaList,
  parseDoaList,
  type DoaItem,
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
