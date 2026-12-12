import assert from "node:assert/strict";
import { test } from "node:test";
import { matchPrayerCity, matchPrayerProvince } from "./prayer-location.ts";

test("matches province aliases to the available schedule names", () => {
  const provinces = ["DKI Jakarta", "D.I. Yogyakarta", "Jawa Barat"];
  assert.equal(matchPrayerProvince(provinces, "Jakarta"), "DKI Jakarta");
  assert.equal(matchPrayerProvince(provinces, "Daerah Istimewa Yogyakarta"), "D.I. Yogyakarta");
  assert.equal(matchPrayerProvince(provinces, "Jawa"), undefined);
});

test("keeps city and regency schedules distinct and handles Jakarta's shared schedule", () => {
  const cities = ["Kab. Bogor", "Kota Bogor", "Kota Bandung"];
  assert.equal(matchPrayerCity(cities, ["kabupaten bogor"], "Jawa Barat"), "Kab. Bogor");
  assert.equal(matchPrayerCity(cities, ["bogor"], "Jawa Barat"), undefined);
  assert.equal(matchPrayerCity(cities, ["kabupaten bandung", "bandung"], "Jawa Barat"), undefined);
  assert.equal(matchPrayerCity(["Kota Jakarta"], ["kota jakarta pusat"], "DKI Jakarta"), "Kota Jakarta");
  assert.equal(matchPrayerCity(["Kota Jakarta", "Kab. Kepulauan Seribu"], ["kabupaten kepulauan seribu"], "DKI Jakarta"), "Kab. Kepulauan Seribu");
});
