import { afterEach, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import {
  matchSurahsByName,
  parseAyatRef,
  quran,
  searchAyat,
  type SurahSearchItem,
} from "./quran-search.ts";
import { buildAyatAudioUrl, filterSurahs, parseSurahNumber, QARI_OPTIONS } from "./quran-helpers.ts";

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
  it("pads surah and ayat numbers to 3 digits and respects qariId", () => {
    assert.equal(
      buildAyatAudioUrl(2, 255),
      "https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/002255.mp3"
    );
    assert.equal(
      buildAyatAudioUrl(114, 6),
      "https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/114006.mp3"
    );
    assert.equal(
      buildAyatAudioUrl(2, 255, "03"),
      "https://cdn.equran.id/audio-partial/Abdurrahman-as-Sudais/002255.mp3"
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

  it("filters surahs consistently by name, meaning, exact number, and tempatTurun", () => {
    const list: SurahSearchItem[] = [
      { nomor: 1, nama: "الفاتحة", namaLatin: "Al-Fatihah", arti: "Pembukaan", jumlahAyat: 7, tempatTurun: "Mekah" },
      { nomor: 11, nama: "هود", namaLatin: "Hud", arti: "Hud", jumlahAyat: 123, tempatTurun: "Mekah" },
      { nomor: 114, nama: "الناس", namaLatin: "An-Nas", arti: "Manusia", jumlahAyat: 6, tempatTurun: "Madinah" },
    ];
    assert.deepEqual(filterSurahs(list, "1").map((s) => s.nomor), [1]);
    assert.deepEqual(filterSurahs(list, "manusia").map((s) => s.nomor), [114]);
    assert.deepEqual(filterSurahs(list, "", "Madinah").map((s) => s.nomor), [114]);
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

describe("searchAyat", () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it("returns empty results for blank queries", async () => {
    const res = await searchAyat("   ");
    assert.deepEqual(res, { query: "", mode: "semantik", results: [] });
  });

  it("keeps invalid verse references out of semantic and surah-name search", async () => {
    const getSurat = mock.method(quran, "getSurat", async () => { throw new Error("Unexpected lookup"); });
    const searchSurat = mock.method(quran, "searchSurat", async () => []);
    const vectorSearch = mock.method(globalThis, "fetch", async () => { throw new Error("Unexpected lookup"); });

    for (const query of ["2:0", "115:1", "0:1", "QS. 2:-1", "2:1000"]) {
      assert.deepEqual(await searchAyat(query), { query, mode: "referensi", results: [] });
    }
    assert.equal(getSurat.mock.callCount(), 0);
    assert.equal(searchSurat.mock.callCount(), 0);
    assert.equal(vectorSearch.mock.callCount(), 0);
  });

  it("resolves surah:ayat references via quran.getSurat", async () => {
    mock.method(quran, "getSurat", async () => ({
      nomor: 2,
      nama: "البقرة",
      namaLatin: "Al-Baqarah",
      ayat: [
        {
          nomorAyat: 255,
          teksArab: "اللّٰهُ لَآ اِلٰهَ اِلَّا هُوَ",
          teksLatin: "Allāhu lā ilāha illā huw(a).",
          teksIndonesia: "Allah, tidak ada tuhan selain Dia.",
          audio: { "05": "https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/002255.mp3" },
        },
      ],
    }));

    const res = await searchAyat("2:255");
    assert.equal(res.mode, "referensi");
    assert.equal(res.results.length, 1);
    assert.equal(res.results[0]?.namaSurat, "Al-Baqarah");
    assert.equal(res.results[0]?.nomorAyat, 255);
  });

  it("only shows a misspelled surah as a suggestion unless explicitly requested", async () => {
    mock.method(quran, "searchSurat", async () => []);
    mock.method(quran, "getAllSurat", async () => [
      {
        nomor: 36,
        nama: "يس",
        namaLatin: "Yasin",
        arti: "Yasin",
        jumlahAyat: 83,
        tempatTurun: "Mekah",
      },
    ]);
    const vectorSearch = mock.method(globalThis, "fetch", async () => Response.json({ hasil: [] }));

    const res = await searchAyat("yasing");
    assert.equal(res.mode, "semantik");
    assert.equal(res.surahs?.[0]?.nomor, 36);
    for (const query of ["Yasin", "يٰسٓ", "surat yasing"]) {
      const exact = await searchAyat(query);
      assert.equal(exact.mode, "surat");
      assert.equal(exact.surahs?.[0]?.nomor, 36);
    }
    assert.equal(vectorSearch.mock.callCount(), 1);
  });

  it("returns semantic hits for rahmat alongside the fuzzy Ar-Rahman suggestion", async () => {
    mock.method(quran, "searchSurat", async () => []);
    mock.method(quran, "getAllSurat", async () => [
      { nomor: 55, nama: "الرحمن", namaLatin: "Ar-Rahman", arti: "Maha Pengasih", jumlahAyat: 78, tempatTurun: "Madinah" },
    ]);
    mock.method(globalThis, "fetch", async () =>
      new Response(
        JSON.stringify({
          hasil: [
            {
              skor: 0.92,
              data: {
                id_surat: 2,
                nama_surat: "Al-Baqarah",
                nama_surat_arab: "البقرة",
                nomor_ayat: 153,
                teks_arab: "يٰٓاَيُّهَا الَّذِيْنَ اٰمَنُوا اسْتَعِيْنُوْا بِالصَّبْرِ",
                teks_latin: "Yā ayyuhal-lażīna āmanusta‘īnū biṣ-ṣabr(i)",
                terjemahan_id: "Wahai orang-orang yang beriman! Mohonlah pertolongan dengan sabar.",
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const res = await searchAyat("rahmat");
    assert.equal(res.mode, "semantik");
    assert.equal(res.results.length, 1);
    assert.equal(res.results[0]?.idSurat, 2);
    assert.equal(res.results[0]?.nomorAyat, 153);
    assert.equal(res.surahs?.[0]?.nomor, 55);
  });

  it("keeps suggestions available without reporting an empty semantic search during an outage", async () => {
    mock.method(quran, "searchSurat", async () => [
      { nomor: 114, nama: "الناس", namaLatin: "An-Nas", arti: "Manusia", jumlahAyat: 6, tempatTurun: "Mekah" },
    ]);
    mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));

    const res = await searchAyat("manusia");
    assert.equal(res.mode, "semantik");
    assert.equal(res.semanticUnavailable, true);
    assert.equal(res.surahs?.[0]?.nomor, 114);
  });

  it("reports a semantic search failure when no fallback matches", async () => {
    mock.method(quran, "searchSurat", async () => []);
    mock.method(quran, "getAllSurat", async () => []);
    mock.method(globalThis, "fetch", async () => new Response("error", { status: 503 }));

    await assert.rejects(searchAyat("topik tidak ada"), /Semantic search failed/);
  });

  it("returns empty results when the vector API succeeds without matches", async () => {
    mock.method(quran, "searchSurat", async () => []);
    mock.method(quran, "getAllSurat", async () => []);
    mock.method(globalThis, "fetch", async () => Response.json({ hasil: [] }));

    const res = await searchAyat("topik tidak ada");
    assert.deepEqual(res, { query: "topik tidak ada", mode: "semantik", results: [] });
  });

  it("does not re-throw when surah lookup fails and vector API returns empty", async () => {
    const searchSuratMock = mock.method(quran, "searchSurat", async () => {
      throw new Error("Surah API unavailable");
    });
    mock.method(globalThis, "fetch", async () => Response.json({ hasil: [] }));

    const res = await searchAyat("kesabaran");
    assert.deepEqual(res, { query: "kesabaran", mode: "semantik", results: [] });
    assert.equal(searchSuratMock.mock.callCount(), 1);
  });
});
