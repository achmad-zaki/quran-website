function normalize(value: string) {
  return value.toLowerCase().replace(/\./g, "").replace(/\s+/g, " ").trim();
}

function provinceName(value: string) {
  const name = normalize(value);
  if (/^(?:dki |dk |daerah khusus (?:ibukota |ibu kota )?)?jakarta$/.test(name)) return "jakarta";
  if (/^(?:di |daerah istimewa )?yogyakarta$/.test(name)) return "yogyakarta";
  return name;
}

function regionName(value: string) {
  return normalize(value).replace(/^kab(?:upaten)?\s+/, "kabupaten ").replace(/^kota administrasi /, "kota ");
}

export async function locatePrayerRegion(signal: AbortSignal) {
  if (!navigator.geolocation) {
    throw new Error("Browser ini tidak mendukung deteksi lokasi.");
  }

  const { coords } = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, ({ code }) => {
      reject(new Error(
        code === 1 ? "Izin lokasi ditolak. Izinkan akses lokasi di pengaturan browser untuk mencoba lagi."
          : code === 3 ? "Deteksi lokasi terlalu lama. Coba lagi."
          : "Lokasi perangkat tidak dapat dibaca.",
      ));
    }, { timeout: 10_000, maximumAge: 0 });
  });

  const query = new URLSearchParams({
    latitude: coords.latitude.toFixed(4),
    longitude: coords.longitude.toFixed(4),
    localityLanguage: "id",
  });
  const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?${query}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
    cache: "no-store",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw new Error("Layanan deteksi lokasi tidak dapat diakses.");

  const { countryCode, principalSubdivision, city, localityInfo } = await response.json() ?? {};
  if (countryCode && countryCode !== "ID") throw new Error("Jadwal lokasi otomatis hanya tersedia di Indonesia.");
  if (countryCode !== "ID") throw new Error("Wilayah lokasi Anda tidak dapat dikenali.");

  const areas: unknown = localityInfo?.administrative;
  const administrative: { name: string; adminLevel: number; description?: string; isoCode?: string }[] =
    Array.isArray(areas)
      ? areas.filter((area) => typeof area?.name === "string")
      : [];
  const provinces = administrative.filter((area) => area.adminLevel === 4);
  const province = provinces.find((area) => typeof area.isoCode === "string" && area.isoCode.startsWith("ID-"))?.name
    ?? (typeof principalSubdivision === "string" ? principalSubdivision : "");
  const names = administrative
    .filter((area) => area.adminLevel === 5 || area.adminLevel === 6)
    .map(({ name, description }) => {
      const explicit = regionName(name);
      if (/^(kabupaten|kota) /.test(explicit)) return explicit;
      const kind = typeof description === "string" ? /^(kabupaten|kota)\b/i.exec(description)?.[1] : null;
      return kind ? `${kind.toLowerCase()} ${explicit}` : explicit;
    });
  if (typeof city === "string" && city) names.push(regionName(city));
  return { province, names };
}

export function matchPrayerProvince(provinces: string[], candidate: string) {
  return provinces.find((name) => provinceName(name) === provinceName(candidate));
}

export function matchPrayerCity(cities: string[], candidates: string[], province: string) {
  const withoutKind = (name: string) => regionName(name).replace(/^(?:kabupaten|kota) /, "");
  const typedNames = new Set(candidates.filter((name) => /^(kabupaten|kota) /.test(name)).map(withoutKind));
  for (const candidate of candidates) {
    const exact = cities.find((name) => regionName(name) === candidate);
    if (exact) return exact;

    if (/^(kabupaten|kota) /.test(candidate) || typedNames.has(candidate)) continue;
    const matches = cities.filter((name) => withoutKind(name) === candidate);
    if (matches.length === 1) return matches[0];
    if (matches.length > 1) return undefined;
  }
  if (provinceName(province) === "jakarta" && candidates.some((name) => /^(?:kota )?jakarta(?: (?:barat|pusat|selatan|timur|utara))?$/.test(name))) {
    return cities.find((name) => regionName(name) === "kota jakarta");
  }
}
