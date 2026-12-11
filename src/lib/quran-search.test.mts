import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildAyatAudioUrl,
  matchSurahsByName,
  parseAyatRef,
  type SurahSearchItem,
} from "./quran-search.ts";
import { parseSurahNumber, QARI_OPTIONS } from "./quran-helpers.ts";

describe("parseAyatRef", () => {
  it("parses standard surah:ayat format", () => {
    assert.deepEqual(parseAyatRef("2:255"), { surat: 2, ayat: 255 });
    assert.deepEqual(parseAyatRef("QS. 36 : 1"), { surat: 36, ayat: 1 });
    assert.deepEqual(parseAyatRef("qs 18.10"), { surat: 18, ayat: 10 });
  });

  it("rejects out-of-range or text queries", () => {
    assert.equal(parseAyatRef("0:1"), null);
    assert.equal(parseAyatRef("115:1"), null);
    assert.equal(parseAyatRef("2:0"), null);
    assert.equal(parseAyatRef("sabar menghadapi ujian"), null);
  });
});

describe("buildAyatAudioUrl", () => {
  it("pads surah and ayat numbers to 3 digits", () => {
    assert.equal(
      buildAyatAudioUrl(2, 255),
      "https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/002255.mp3"
    );
    assert.equal(
      buildAyatAudioUrl(114, 6),
      "https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/114006.mp3"
    );
  });
});

describe("parseSurahNumber & QARI_OPTIONS", () => {
  it("accepts valid surah numbers 1..114 and rejects invalid inputs", () => {
    assert.equal(parseSurahNumber("1"), 1);
    assert.equal(parseSurahNumber("36"), 36);
    assert.equal(parseSurahNumber("114"), 114);
    assert.equal(parseSurahNumber("0"), null);
    assert.equal(parseSurahNumber("115"), null);
    assert.equal(parseSurahNumber("abc"), null);
  });

  it("exposes 6 qari options with default 05", () => {
    assert.equal(QARI_OPTIONS.length, 6);
    assert.equal(QARI_OPTIONS[0]?.id, "05");
  });
});

describe("matchSurahsByName", () => {
  const sampleSurahs: SurahSearchItem[] = [
    {
      nomor: 1,
      nama: "الفاتحة",
      namaLatin: "Al-Fatihah",
      arti: "Pembukaan",
      jumlahAyat: 7,
      tempatTurun: "Mekah",
    },
    {
      nomor: 18,
      nama: "الكهف",
      namaLatin: "Al-Kahfi",
      arti: "Gua",
      jumlahAyat: 110,
      tempatTurun: "Mekah",
    },
    {
      nomor: 34,
      nama: "سبأ",
      namaLatin: "Saba'",
      arti: "Saba'",
      jumlahAyat: 54,
      tempatTurun: "Mekah",
    },
    {
      nomor: 36,
      nama: "يس",
      namaLatin: "Yasin",
      arti: "Yasin",
      jumlahAyat: 83,
      tempatTurun: "Mekah",
    },
  ];

  it("matches surah names including typos like yasing", () => {
    const res = matchSurahsByName("yasing", sampleSurahs);
    assert.equal(res[0]?.nomor, 36);
    assert.equal(res[0]?.namaLatin, "Yasin");
  });

  it("matches surah names without al- prefix", () => {
    const res = matchSurahsByName("kahfi", sampleSurahs);
    assert.equal(res[0]?.nomor, 18);
  });

  it("does not misclassify topic words like sabar as surah Saba", () => {
    const res = matchSurahsByName("sabar", sampleSurahs);
    assert.equal(res.length, 0);
  });
});
