export const PRAYER_TIMES = [
  ["imsak", "Imsak"],
  ["subuh", "Subuh"],
  ["terbit", "Terbit"],
  ["dhuha", "Dhuha"],
  ["dzuhur", "Zuhur"],
  ["ashar", "Asar"],
  ["maghrib", "Magrib"],
  ["isya", "Isya"],
] as const;

export const PRAYERS = PRAYER_TIMES.filter(
  (entry) => entry[0] !== "imsak" && entry[0] !== "terbit" && entry[0] !== "dhuha",
);

type PrayerTime = (typeof PRAYER_TIMES)[number][0];
type DailySchedule = Partial<Record<PrayerTime, string>>;

export function getPrayerClock(province: string, now: Date) {
  let timeZone = "Asia/Jakarta";
  let zone = "WIB";

  if (/^(Maluku|Papua)/.test(province)) {
    timeZone = "Asia/Jayapura";
    zone = "WIT";
  } else if (/^(Bali|Gorontalo|Nusa Tenggara|Sulawesi|Kalimantan (Selatan|Timur|Utara))/.test(province)) {
    timeZone = "Asia/Makassar";
    zone = "WITA";
  }

  const date = new Intl.DateTimeFormat("sv-SE", { timeZone, dateStyle: "short" }).format(now);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone, timeStyle: "short" }).format(now);
  const dateLabel = new Intl.DateTimeFormat("id-ID", { timeZone, dateStyle: "full" }).format(now);
  const nextDay = new Date(`${date}T00:00:00Z`);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);

  return { date, time, dateLabel, timeZone, zone, tomorrow: nextDay.toISOString().slice(0, 10) };
}

export function parseLocations(data: unknown) {
  if (
    !Array.isArray(data) ||
    !data.length ||
    !data.every((name): name is string => typeof name === "string" && name.trim() !== "")
  ) {
    throw new Error("Daftar wilayah tidak tersedia");
  }
  return data;
}

export function parsePrayerSchedule(data: unknown) {
  if (!data || typeof data !== "object" || !("jadwal" in data) || !Array.isArray(data.jadwal)) {
    throw new Error("Jadwal tidak tersedia");
  }

  const days = new Map<string, DailySchedule>();
  for (const value of data.jadwal as unknown[]) {
    if (!value || typeof value !== "object" || !("tanggal_lengkap" in value)) continue;
    const entry = value as Record<string, unknown>;
    const date = entry.tanggal_lengkap;
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;

    const times: Partial<Record<PrayerTime, string>> = {};
    for (const [key] of PRAYER_TIMES) {
      const time = entry[key];
      if (typeof time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(time)) times[key] = time;
    }
    if (Object.keys(times).length > 0) {
      days.set(date, times);
    }
  }
  return days;
}
