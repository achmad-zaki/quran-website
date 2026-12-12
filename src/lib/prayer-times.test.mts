import assert from "node:assert/strict";
import { test } from "node:test";
import { getPrayerClock, parsePrayerSchedule } from "./prayer-times.ts";

test("getPrayerClock handles day rollover across WIB (Jakarta) and WIT (Papua)", () => {
  // 2026-12-12 16:30 UTC -> 23:30 WIB (Dec 12) and 01:30 WIT (Dec 13)
  const now = new Date("2026-12-12T16:30:00Z");

  const jakarta = getPrayerClock("DKI Jakarta", now);
  assert.equal(jakarta.zone, "WIB");
  assert.equal(jakarta.date, "2026-12-12");
  assert.equal(jakarta.time, "23:30");
  assert.equal(jakarta.tomorrow, "2026-12-13");

  const papua = getPrayerClock("Papua", now);
  assert.equal(papua.zone, "WIT");
  assert.equal(papua.date, "2026-12-13");
  assert.equal(papua.time, "01:30");
  assert.equal(papua.tomorrow, "2026-12-14");
});

test("parsePrayerSchedule keeps valid times on a date when isya is null", () => {
  const days = parsePrayerSchedule({
    jadwal: [
      {
        tanggal_lengkap: "2026-12-12",
        imsak: "04:05",
        subuh: "04:15",
        terbit: "05:32",
        dhuha: "06:00",
        dzuhur: "11:48",
        ashar: "15:10",
        maghrib: "17:58",
        isya: null,
      },
    ],
  });

  const day = days.get("2026-12-12");
  assert.ok(day);
  assert.equal(day.subuh, "04:15");
  assert.equal(day.maghrib, "17:58");
  assert.equal(day.isya, undefined);
});
