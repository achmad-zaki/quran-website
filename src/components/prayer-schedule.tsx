"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { locatePrayerRegion, matchPrayerCity, matchPrayerProvince } from "@/lib/prayer-location";
import { getPrayerClock, parseLocations, parsePrayerSchedule, PRAYER_TIMES, PRAYERS } from "@/lib/prayer-times";
import { cn } from "@/lib/utils";
import { RiCrosshair2Line, RiHaze2Line, RiHazeLine, RiMoonLine, RiSunCloudyLine, RiSunFoggyLine, RiSunLine } from "@remixicon/react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

const API = "https://equran.id/api/v2/shalat";
const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const DAILY_TIMES = PRAYER_TIMES.filter((entry) => entry[0] !== "imsak");
const DAILY_TIME_ICONS = {
  subuh: RiSunFoggyLine,
  terbit: RiHaze2Line,
  dhuha: RiSunLine,
  dzuhur: RiSunLine,
  ashar: RiSunCloudyLine,
  maghrib: RiHazeLine,
  isya: RiMoonLine,
};

function cityPath(province: string) {
  return `/kabkota?${new URLSearchParams({ provinsi: province })}`;
}

async function fetchPrayerData<T>(path: string, parse: (data: unknown) => T, signal: AbortSignal) {
  const response = await fetch(`${API}${path}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
  });
  const payload = response.ok ? await response.json() : null;
  if (payload?.code !== 200) throw new Error("Data jadwal tidak tersedia");
  return parse(payload.data);
}

function usePrayerData<T>(path: string | null, parse: (data: unknown) => T) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; data?: T }>();
  const key = `${path}:${attempt}`;

  useEffect(() => {
    if (!path) return;

    const controller = new AbortController();
    const load = async () => {
      try {
        const data = await fetchPrayerData(path, parse, controller.signal);
        if (!controller.signal.aborted) setResult({ key, data });
      } catch {
        if (!controller.signal.aborted) setResult({ key });
      }
    };

    void load();
    return () => controller.abort();
  }, [key, parse, path]);

  const current = result?.key === key ? result : undefined;
  return {
    data: current?.data,
    failed: Boolean(path && current && !current.data),
    retry: () => setAttempt((value) => value + 1),
  };
}

function LocationSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options?: string[];
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">{label}</label>
      <Select value={value} onValueChange={onChange} disabled={!options}>
        <SelectTrigger id={id} className="w-full min-w-0">
          <SelectValue placeholder={value || `Pilih ${label.toLowerCase()}`} />
        </SelectTrigger>
        <SelectContent position="popper" align="start">
          <SelectGroup>
            {options?.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

function subscribeToClock(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000);
  return () => window.clearInterval(timer);
}

function getCurrentMinute() {
  return Math.floor(Date.now() / 60_000);
}

function getCurrentSecond() {
  return Math.floor(Date.now() / 1000);
}

function LocalClock({ timeZone, zone }: { timeZone: string; zone: string }) {
  const second = useSyncExternalStore(subscribeToClock, getCurrentSecond, () => null);
  if (second === null) return null;

  const time = new Intl.DateTimeFormat("en-GB", { timeZone, timeStyle: "medium" }).format(second * 1000);
  return (
    <div className="flex flex-col text-right">
      <span className="text-xs text-muted-foreground">Jam setempat</span>
      <p className="font-semibold tabular-nums">
        <time dateTime={time}>{time}</time>{" "}
        <span className="text-xs font-medium text-muted-foreground">{zone}</span>
      </p>
    </div>
  );
}

export function PrayerSchedule() {
  const minute = useSyncExternalStore(subscribeToClock, getCurrentMinute, () => null);
  const [province, setProvince] = useState("DKI Jakarta");
  const [city, setCity] = useState("Kota Jakarta");
  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);
  const [locationStatus, setLocationStatus] = useState<{ state: "loading" | "success" | "error"; message: string }>();
  const locationRequest = useRef<AbortController | null>(null);

  const clock = minute === null ? null : getPrayerClock(province, new Date(minute * 60_000));
  const provinces = usePrayerData("/provinsi", parseLocations);
  const cities = usePrayerData(cityPath(province), parseLocations);

  useEffect(() => () => locationRequest.current?.abort(), []);

  function stopLocationDetection() {
    locationRequest.current?.abort();
    locationRequest.current = null;
    setLocationStatus(undefined);
  }

  async function detectCurrentLocation() {
    const controller = new AbortController();
    locationRequest.current?.abort();
    locationRequest.current = controller;
    const { signal } = controller;
    setLocationStatus({ state: "loading", message: "Mendeteksi lokasi perangkat…" });

    try {
      const region = await locatePrayerRegion(signal);
      const availableProvinces = provinces.data ?? await fetchPrayerData("/provinsi", parseLocations, signal);
      const detectedProvince = matchPrayerProvince(availableProvinces, region.province);
      if (!detectedProvince) throw new Error("Provinsi lokasi ini tidak tersedia.");

      const availableCities = (detectedProvince === province ? cities.data : undefined)
        ?? await fetchPrayerData(cityPath(detectedProvince), parseLocations, signal);
      const detectedCity = matchPrayerCity(availableCities, region.names, detectedProvince);
      if (signal.aborted) return;
      if (!detectedCity) {
        setProvince(detectedProvince);
        setCity("");
        throw new Error("Kabupaten/kota belum bisa ditentukan.");
      }

      setProvince(detectedProvince);
      setCity(detectedCity);
      setLocationStatus({ state: "success", message: `Lokasi jadwal: ${detectedCity}, ${detectedProvince}.` });
    } catch (error) {
      if (signal.aborted) return;
      const message = error instanceof Error && error.constructor === Error ? error.message : "Deteksi lokasi gagal.";
      setLocationStatus({ state: "error", message: `${message} Anda bisa memilih wilayah secara manual.` });
    } finally {
      if (locationRequest.current === controller) locationRequest.current = null;
    }
  }

  function monthPath(date: string) {
    const [tahun, bulan] = date.split("-");
    return `?${new URLSearchParams({ provinsi: province, kabkota: city, bulan, tahun })}`;
  }

  const schedulePath = clock && city ? monthPath(clock.date) : null;
  const schedule = usePrayerData(schedulePath, parsePrayerSchedule);
  const today = clock && schedule.data?.get(clock.date);
  const nextPrayer =
    clock &&
    today &&
    PRAYERS.find(([key]) => {
      const prayerTime = today[key];
      return prayerTime !== undefined && prayerTime >= clock.time;
    })?.[0];
  const tomorrowPath = clock && monthPath(clock.tomorrow);
  const afterIsya = Boolean(today?.isya && !nextPrayer);
  const nextSchedulePath = afterIsya && tomorrowPath !== schedulePath ? tomorrowPath : null;
  const nextMonth = usePrayerData(nextSchedulePath, parsePrayerSchedule);
  const tomorrow = clock && (tomorrowPath === schedulePath ? schedule.data : nextMonth.data)?.get(clock.tomorrow);
  const locationError = provinces.failed ? provinces : cities.failed ? cities : null;

  const currentPeriod = clock?.date.slice(0, 7);
  const period = selectedPeriod ?? currentPeriod;
  const [year, month] = period?.split("-") ?? [];
  const monthName = month ? MONTH_NAMES[Number(month) - 1] : "";
  const monthlyPath = city && period ? monthPath(period) : null;
  const extraMonth = usePrayerData(
    monthlyPath !== schedulePath && monthlyPath !== nextSchedulePath ? monthlyPath : null,
    parsePrayerSchedule,
  );
  const monthly = monthlyPath === schedulePath ? schedule : monthlyPath === nextSchedulePath ? nextMonth : extraMonth;
  const monthDays = monthly.data
    ? [...monthly.data.keys()].filter((date) => date.slice(0, 7) === period).sort()
    : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="grid gap-3 min-[400px]:grid-cols-2">
          <LocationSelect
            label="Provinsi"
            value={province}
            options={provinces.data}
            onChange={(value) => {
              stopLocationDetection();
              setProvince(value);
              setCity("");
            }}
          />
          <LocationSelect label="Kabupaten/kota" value={city} options={cities.data} onChange={(value) => {
            stopLocationDetection();
            setCity(value);
          }} />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            disabled={locationStatus?.state === "loading"}
            aria-describedby="current-location-note"
            onClick={() => void detectCurrentLocation()}
          >
            <RiCrosshair2Line data-icon="inline-start" aria-hidden="true" />
            Gunakan lokasi saat ini
          </Button>
          <p id="current-location-note" className="text-xs text-muted-foreground">
            Dengan izin Anda, koordinat dikirim ke BigDataCloud untuk mencari kabupaten/kota.
          </p>
        </div>
        {locationStatus?.state === "error" ? (
          <p role="alert" className="text-sm text-destructive">{locationStatus.message}</p>
        ) : (
          <p role="status" className="text-sm text-muted-foreground empty:hidden">{locationStatus?.message}</p>
        )}
      </div>
      {locationError && (
        <div className="flex items-center justify-between gap-3">
          <p role="alert" className="text-destructive">Daftar wilayah gagal dimuat.</p>
          <Button variant="outline" size="sm" onClick={locationError.retry}>Coba lagi</Button>
        </div>
      )}

      <section aria-labelledby="today-heading" className="flex flex-col gap-3 text-sm">
        <header className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
          <div>
            <h2 id="today-heading" className="font-heading text-2xl font-medium">Jadwal hari ini</h2>
            {clock && <time dateTime={clock.date} className="text-muted-foreground">{clock.dateLabel}</time>}
          </div>
          {clock && <LocalClock timeZone={clock.timeZone} zone={clock.zone} />}
        </header>
        {clock && today ? (
          <>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
              {DAILY_TIMES.map(([key, label]) => {
                const Icon = DAILY_TIME_ICONS[key];
                const upcoming = nextPrayer === key;
                const time = today[key];

                return (
                  <li
                    key={key}
                    className={cn(
                      "flex min-h-28 min-w-0 flex-col gap-2 rounded-2xl border px-3 py-3",
                      upcoming
                        ? "border-primary/45 bg-accent text-accent-foreground"
                        : "border-border bg-card text-card-foreground",
                    )}
                  >
                    <span className="flex items-center gap-1.5 font-medium">
                      <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
                      {label}
                    </span>
                    {time ? (
                      <time className="text-2xl leading-none font-semibold tabular-nums" dateTime={time}>{time}</time>
                    ) : (
                      <span className="text-sm text-muted-foreground">Tidak tersedia</span>
                    )}
                    {upcoming && <span className="text-xs font-semibold text-primary">Berikutnya</span>}
                  </li>
                );
              })}
            </ul>
            {afterIsya && (
              tomorrow?.subuh ? (
                <p className="rounded-xl bg-accent px-3 py-2 text-accent-foreground">
                  <span className="font-semibold">Berikutnya:</span>{" "}
                  Subuh besok, <time className="tabular-nums" dateTime={`${clock.tomorrow}T${tomorrow.subuh}`}>{tomorrow.subuh}</time> {clock.zone}
                </p>
              ) : nextMonth.failed ? (
                <div className="flex items-center justify-between gap-3">
                  <p role="alert" className="text-destructive">Jadwal Subuh besok gagal dimuat.</p>
                  <Button variant="outline" size="sm" onClick={nextMonth.retry}>Coba lagi</Button>
                </div>
              ) : (
                <p role="status" className="text-muted-foreground">
                  {tomorrowPath === schedulePath || nextMonth.data ? "Jadwal Subuh besok belum tersedia." : "Memuat jadwal Subuh besok…"}
                </p>
              )
            )}
          </>
        ) : schedule.failed ? (
          <div className="flex items-center justify-between gap-3">
            <p role="alert" className="text-destructive">Jadwal sholat gagal dimuat.</p>
            <Button variant="outline" size="sm" onClick={schedule.retry}>Coba lagi</Button>
          </div>
        ) : (
          <p role="status" className="py-3 text-muted-foreground">
            {!city ? "Pilih kabupaten/kota untuk melihat jadwal." : schedule.data ? "Jadwal untuk tanggal ini belum tersedia." : "Memuat jadwal sholat…"}
          </p>
        )}
      </section>
      <section aria-labelledby="monthly-heading" className="flex min-w-0 flex-col gap-3 border-t border-border pt-6">
        <h2 id="monthly-heading" className="font-heading text-2xl font-medium">Jadwal bulanan</h2>
        {period && (
          <form
            key={currentPeriod}
            className="flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const values = new FormData(event.currentTarget);
              setSelectedPeriod(`${Number(values.get("tahun"))}-${values.get("bulan")}`);
            }}
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-none">
              <label htmlFor="prayer-month" className="text-xs font-medium text-muted-foreground">Bulan</label>
              <Select name="bulan" defaultValue={month}>
                <SelectTrigger id="prayer-month" className="w-full sm:w-36"><SelectValue /></SelectTrigger>
                <SelectContent position="popper">
                  <SelectGroup>
                    {MONTH_NAMES.map((name, index) => (
                      <SelectItem key={name} value={String(index + 1).padStart(2, "0")}>{name}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-24 flex-col gap-1.5">
              <label htmlFor="prayer-year" className="text-xs font-medium text-muted-foreground">Tahun</label>
              <Input id="prayer-year" name="tahun" type="number" min={1000} max={9999} defaultValue={year} required />
            </div>
            <Button type="submit" variant="outline" className="rounded-full">Tampilkan</Button>
          </form>
        )}
        {monthly.failed ? (
          <div className="flex items-center justify-between gap-3">
            <p role="alert" className="text-sm text-destructive">Jadwal {monthName} {year} gagal dimuat.</p>
            <Button variant="outline" size="sm" onClick={monthly.retry}>Coba lagi</Button>
          </div>
        ) : monthDays.length ? (
          <>
            <p id="monthly-period" className="text-sm text-muted-foreground">{city} · {monthName} {year} · {clock?.zone}</p>
            <Table
              aria-labelledby="monthly-heading monthly-period"
              containerProps={{
                tabIndex: 0,
                role: "region",
                "aria-label": "Gulir tabel jadwal secara horizontal",
                className: "rounded-md border border-border bg-card focus-visible:ring-2 focus-visible:ring-ring",
              }}
            >
              <TableHeader className="bg-muted/55">
                <TableRow>
                  <TableHead scope="col" className="h-10 px-2">Tanggal</TableHead>
                  {PRAYER_TIMES.map(([key, label]) => (
                    <TableHead key={key} scope="col" className="h-10 px-2 text-right">{label}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody className="tabular-nums">
                {monthDays.map((date) => {
                  const times = monthly.data?.get(date);
                  return (
                    <TableRow key={date} className={cn(date === clock?.date && "bg-accent hover:bg-accent")}>
                      <TableHead scope="row" className="h-auto px-2 py-2">
                        <time dateTime={date} aria-current={date === clock?.date ? "date" : undefined}>{Number(date.slice(-2))} {monthName.slice(0, 3)}</time>
                      </TableHead>
                      {PRAYER_TIMES.map(([key]) => (
                        <TableCell key={key} className="px-2 py-2 text-right">
                          {times?.[key] ?? <span aria-label="Tidak tersedia">—</span>}
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </>
        ) : (
          <p role="status" className="text-sm text-muted-foreground">
            {!city ? "Pilih kabupaten/kota untuk melihat jadwal bulanan." : monthly.data ? "Jadwal bulan ini belum tersedia." : "Memuat jadwal bulanan…"}
          </p>
        )}
      </section>
    </div>
  );
}
