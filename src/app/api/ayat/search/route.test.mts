import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { NextRequest } from "next/server.js";
import { quran } from "../../../../lib/quran-search.ts";
import { GET } from "./route.ts";

afterEach(() => {
  mock.restoreAll();
  delete process.env.TRUST_PROXY;
  delete process.env.VERCEL;
});

describe("GET /api/ayat/search", () => {
  it("returns 400 when q is empty or exceeds 120 characters", async () => {
    const emptyRes = await GET(new NextRequest("http://localhost:3000/api/ayat/search?q="));
    assert.equal(emptyRes.status, 400);

    const longQuery = "a".repeat(121);
    const longRes = await GET(
      new NextRequest(`http://localhost:3000/api/ayat/search?q=${longQuery}`)
    );
    assert.equal(longRes.status, 400);
  });

  it("sets Cache-Control to no-store when semanticUnavailable is true", async () => {
    mock.method(quran, "searchSurat", async () => [
      { nomor: 114, nama: "الناس", namaLatin: "An-Nas", arti: "Manusia", jumlahAyat: 6, tempatTurun: "Mekah" },
    ]);
    mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));

    const res = await GET(new NextRequest("http://localhost:3000/api/ayat/search?q=manusia"));
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
  });

  it("returns 429 with Retry-After after 30 requests from the same trusted IP", async () => {
    process.env.TRUST_PROXY = "true";
    mock.method(quran, "searchSurat", async () => []);
    mock.method(quran, "getAllSurat", async () => []);
    mock.method(globalThis, "fetch", async () => Response.json({ hasil: [] }));

    const makeReq = () =>
      new NextRequest("http://localhost:3000/api/ayat/search?q=sabar", {
        headers: { "x-forwarded-for": "203.0.113.99" },
      });

    for (let i = 0; i < 30; i++) {
      const okRes = await GET(makeReq());
      assert.equal(okRes.status, 200);
    }

    const limitedRes = await GET(makeReq());
    assert.equal(limitedRes.status, 429);
    const retryAfter = Number(limitedRes.headers.get("retry-after"));
    assert.ok(Number.isInteger(retryAfter) && retryAfter > 0);
  });
});
