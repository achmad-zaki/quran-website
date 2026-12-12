"use client";

import { Button } from "@/components/ui/button";
import { buildAyatAudioUrl } from "@/lib/quran-helpers";
import type { AyatSearchItem, AyatSearchResponse, SurahSearchItem } from "@/lib/quran-search";
import { DEFAULT_QARI, readingQari } from "@/lib/reading-preferences";
import { cn } from "@/lib/utils";
import {
  RiArrowRightLine,
  RiBookOpenLine,
  RiCheckLine,
  RiCloseLine,
  RiFileCopyLine,
  RiMicFill,
  RiMicLine,
  RiPauseFill,
  RiPlayFill,
  RiSearchLine,
} from "@remixicon/react";
import Link from "next/link";
import * as React from "react";

export function useAyatSearch() {
  const [query, setQuery] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [response, setResponse] = React.useState<AyatSearchResponse | null>(null);
  const [playingKey, setPlayingKey] = React.useState<string | null>(null);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [listening, setListening] = React.useState(false);

  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const abortRef = React.useRef<AbortController | null>(null);
  const recognitionRef = React.useRef<{ stop: () => void; abort: () => void } | null>(null);
  const lastSearchedRef = React.useRef("");

  const abortVoiceSearch = React.useCallback(() => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    recognition?.abort();
  }, []);

  function stopMedia() {
    audioRef.current?.pause();
    setPlayingKey(null);
    abortVoiceSearch();
    setListening(false);
  }

  function resetSearchResults() {
    lastSearchedRef.current = "";
    abortRef.current?.abort();
    abortRef.current = null;
    setResponse(null);
    setError(null);
    setLoading(false);
  }

  function updateQuery(value: string) {
    if (value.trim() !== query.trim()) resetSearchResults();
    setQuery(value);
  }

  const runSearch = React.useCallback(async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    lastSearchedRef.current = trimmed;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setQuery(trimmed);
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const res = await fetch(
        `/api/ayat/search?q=${encodeURIComponent(trimmed)}`,
        { signal: controller.signal }
      );
      const data = (await res.json()) as AyatSearchResponse & { error?: string };
      if (controller.signal.aborted) return;
      if (!res.ok) {
        setError(data.error ?? "Pencarian gagal. Coba lagi.");
        setResponse(null);
      } else {
        setResponse(data);
        if (data.semanticUnavailable) {
          setError("Pencarian makna ayat belum tersedia. Silakan coba lagi.");
        }
      }
    } catch {
      if (!controller.signal.aborted) {
        setError("Tidak dapat terhubung ke layanan pencarian ayat.");
      }
    } finally {
      if (abortRef.current === controller) {
        setLoading(false);
      }
    }
  }, []);

  React.useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2 || trimmed === lastSearchedRef.current) {
      return;
    }

    const timer = setTimeout(() => {
      if (trimmed !== lastSearchedRef.current) void runSearch(trimmed);
    }, 350);

    return () => clearTimeout(timer);
  }, [query, runSearch]);

  React.useEffect(() => {
    return () => {
      abortRef.current?.abort();
      audioRef.current?.pause();
      abortVoiceSearch();
    };
  }, [abortVoiceSearch]);

  const toggleAudio = (item: AyatSearchItem) => {
    const key = `${item.idSurat}:${item.nomorAyat}`;
    if (playingKey === key) {
      audioRef.current?.pause();
      setPlayingKey(null);
      return;
    }

    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.onended = () => setPlayingKey(null);
      audioRef.current.onerror = () => setPlayingKey(null);
    }

    const qariId = readingQari.get();
    audioRef.current.src = qariId === DEFAULT_QARI
      ? item.audioUrl
      : buildAyatAudioUrl(item.idSurat, item.nomorAyat, qariId);
    void audioRef.current.play().catch(() => setPlayingKey(null));
    setPlayingKey(key);
  };

  const copyAyat = async (item: AyatSearchItem) => {
    const key = `${item.idSurat}:${item.nomorAyat}`;
    const text = `${item.teksArab}\n\n"${item.terjemahanId}"\n(QS. ${item.namaSurat}: ${item.nomorAyat})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard blocked in non-secure context; ignore silently.
    }
  };

  const toggleVoiceSearch = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    type SpeechRec = {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult:
      | ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
      | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
      abort: () => void;
    };

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRec;
      webkitSpeechRecognition?: new () => SpeechRec;
    };
    const SpeechRecCtor = win.SpeechRecognition ?? win.webkitSpeechRecognition;

    if (!SpeechRecCtor) {
      setError("Browser ini belum mendukung pencarian suara.");
      return;
    }

    const recognition = new SpeechRecCtor();
    recognition.lang = "id-ID";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) return;
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      if (transcript) {
        void runSearch(transcript);
      }
    };

    recognition.onerror = () => {
      if (recognitionRef.current !== recognition) return;
      setListening(false);
      setError("Tidak dapat mengakses mikrofon atau suara tidak terdengar.");
    };

    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return;
      recognitionRef.current = null;
      setListening(false);
    };

    recognitionRef.current = recognition;
    setError(null);
    setListening(true);
    recognition.start();
  };

  const clearSearch = () => {
    resetSearchResults();
    setQuery("");
    audioRef.current?.pause();
    setPlayingKey(null);
  };

  return {
    query,
    setQuery: updateQuery,
    loading,
    error,
    response,
    playingKey,
    copiedKey,
    listening,
    runSearch,
    toggleAudio,
    copyAyat,
    toggleVoiceSearch,
    stopMedia,
    clearSearch,
  };
}

const MAX_POPOVER_RESULTS = 6;

export function SurahSearchSuggestions({
  surahs,
  onSelect,
}: {
  surahs: SurahSearchItem[];
  onSelect?: () => void;
}) {
  return (
    <nav aria-label="Saran surat" className="flex flex-col gap-2 border-t border-border pt-3">
      <p className="text-sm font-medium">Saran surat</p>
      <ul className="flex flex-wrap gap-2">
        {surahs.map((surah) => (
          <li key={surah.nomor}>
            <Button asChild variant="outline" size="sm">
              <Link href={`/surat/${surah.nomor}`} onClick={onSelect}>{surah.namaLatin}</Link>
            </Button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function HeroSearchBar({
  query,
  setQuery,
  listening,
  onSubmit,
  onClear,
  onVoice,
  children,
}: {
  query: string;
  setQuery: (v: string) => void;
  loading?: boolean;
  listening: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onClear: () => void;
  onVoice: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="relative w-full">
        <form
          onSubmit={onSubmit}
          className="flex w-full items-center rounded-full border border-border bg-card/90 p-1.5"
        >
          <label htmlFor="hero-ayat-input" className="sr-only">
            Cari ayat Al-Qur&apos;an berdasarkan makna atau nomor surat:ayat
          </label>
          <div className="relative flex flex-1 items-center">
            <RiSearchLine className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
            <input
              id="hero-ayat-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                listening
                  ? "Mendengarkan suara Anda..."
                  : "Cari makna (mis. sabar) atau surat:ayat (2:255)..."
              }
              className="h-11 w-full rounded-full bg-transparent pr-20 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <div className="absolute right-1 flex items-center">
              {query && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={onClear}
                  aria-label="Hapus kata kunci"
                  className="rounded-full text-muted-foreground"
                >
                  <RiCloseLine />
                </Button>
              )}
              <Button
                type="button"
                variant={listening ? "default" : "ghost"}
                size="icon"
                onClick={onVoice}
                aria-label={
                  listening
                    ? "Hentikan rekaman suara"
                    : "Cari ayat dengan suara"
                }
                aria-pressed={listening}
                className={cn(
                  "rounded-full",
                  listening ? "animate-pulse" : "text-primary"
                )}
              >
                {listening ? <RiMicFill /> : <RiMicLine />}
              </Button>
            </div>
          </div>
        </form>
        {children}
      </div>
    </div>
  );
}

export function HeroSearchResults({
  query,
  loading,
  error,
  response,
  playingKey,
  copiedKey,
  onRetry,
  onClear,
  onToggleAudio,
  onCopy,
  onQuickRef,
}: {
  query: string;
  loading: boolean;
  error: string | null;
  response: AyatSearchResponse | null;
  playingKey: string | null;
  copiedKey: string | null;
  onRetry: () => void;
  onClear: () => void;
  onToggleAudio: (item: AyatSearchItem) => void;
  onCopy: (item: AyatSearchItem) => void;
  onQuickRef: (ref: string) => void;
}) {
  if (!loading && !error && !response) return null;

  const visibleSurahs =
    response?.mode === "surat" && response.surahs
      ? response.surahs.slice(0, MAX_POPOVER_RESULTS)
      : [];
  const visibleResults = response
    ? response.results.slice(0, MAX_POPOVER_RESULTS)
    : [];
  const totalResults =
    response?.mode === "surat"
      ? (response.surahs?.length ?? 0)
      : (response?.results.length ?? 0);

  return (
    <div className="absolute top-full right-0 left-0 z-30 mt-2 max-h-[min(56vh,26rem)] overflow-y-auto rounded-md border border-border/80 bg-card/98 p-4 text-left shadow-xl backdrop-blur-md">
      {error && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 p-4 text-sm text-destructive sm:flex-row sm:items-center">
          <p>{error}</p>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Coba Lagi
          </Button>
        </div>
      )}

      {loading && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="h-5 w-48 animate-pulse rounded-md bg-secondary" />
            <div className="h-5 w-24 animate-pulse rounded-full bg-secondary" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-background/60 p-5"
              >
                <div className="h-4 w-32 animate-pulse rounded bg-secondary" />
                <div className="ml-auto h-7 w-4/5 animate-pulse rounded bg-secondary" />
                <div className="h-4 w-full animate-pulse rounded bg-secondary" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-secondary" />
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && !error && response && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex flex-col gap-0.5">
              <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {response.mode === "referensi"
                  ? "Hasil Referensi Ayat"
                  : response.mode === "surat"
                    ? "Pencarian Surat Terkait"
                    : "Hasil Pencarian Makna"}
              </p>
              <h2 className="font-serif text-base font-medium text-foreground sm:text-lg">
                {response.mode === "surat" ? (
                  <>
                    Ditemukan{" "}
                    <span className="tabular-nums text-primary">
                      {totalResults}
                    </span>{" "}
                    surat untuk &ldquo;{response.query}&rdquo;
                  </>
                ) : totalResults > MAX_POPOVER_RESULTS ? (
                  <>
                    Menampilkan{" "}
                    <span className="tabular-nums text-primary">
                      {MAX_POPOVER_RESULTS}
                    </span>{" "}
                    dari {totalResults} ayat untuk &ldquo;{response.query}&rdquo;
                  </>
                ) : (
                  <>
                    Ditemukan{" "}
                    <span className="tabular-nums text-primary">
                      {totalResults}
                    </span>{" "}
                    ayat untuk &ldquo;{response.query}&rdquo;
                  </>
                )}
              </h2>
            </div>
            <Button variant="outline" size="xs" onClick={onClear}>
              Tutup
            </Button>
          </div>

          {response.mode === "surat" && visibleSurahs.length === 0 ? (
            <p className="text-sm text-muted-foreground">Surat yang dicari tidak ditemukan.</p>
          ) : response.mode === "surat" ? (
            <div className="flex flex-col gap-2">
              {visibleSurahs.map((surah) => (
                <Link
                  key={surah.nomor}
                  href={`/surat/${surah.nomor}`}
                  className="flex items-center justify-between gap-3 rounded-md border border-border bg-background/60 p-3.5 transition-colors hover:border-primary/40 hover:bg-accent/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground tabular-nums">
                      {surah.nomor}
                    </span>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-foreground">
                        {surah.namaLatin}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {surah.arti} · {surah.jumlahAyat} Ayat ·{" "}
                        {surah.tempatTurun}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-xl text-primary"
                    >
                      {surah.nama}
                    </span>
                    <RiArrowRightLine className="size-4 text-muted-foreground" />
                  </div>
                </Link>
              ))}
            </div>
          ) : visibleResults.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-secondary/50 px-6 py-10 text-center">
              <RiBookOpenLine className="size-8 text-primary" />
              <p className="font-medium text-foreground">
                {response.mode === "referensi"
                  ? <>Surat atau ayat untuk referensi &ldquo;{response.query}&rdquo; tidak ditemukan.</>
                  : <>Belum ada ayat yang cocok untuk &ldquo;{query}&rdquo;.</>}
              </p>
              <p className="max-w-md text-sm text-muted-foreground">
                Coba gunakan kata kunci yang lebih umum atau masukkan nomor surat
                dan ayat seperti <span className="font-mono">2:255</span>.
              </p>
              <Button
                size="sm"
                onClick={() => onQuickRef("2:255")}
                className="mt-1"
              >
                Tampilkan Ayat Kursi (2:255)
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {visibleResults.map((item) => {
                const key = `${item.idSurat}:${item.nomorAyat}`;
                const isPlaying = playingKey === key;
                const isCopied = copiedKey === key;

                return (
                  <article
                    key={key}
                    className={cn(
                      "flex flex-col gap-2.5 rounded-md border p-3.5 transition-colors sm:p-4",
                      isPlaying
                        ? "border-primary/40 bg-accent/55"
                        : "border-border bg-background/60 hover:border-primary/25"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center rounded-md bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground tabular-nums">
                          QS. {item.namaSurat} : {item.nomorAyat}
                        </span>
                        {item.namaSuratArab && (
                          <span
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-base text-muted-foreground"
                          >
                            {item.namaSuratArab}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <Button
                          type="button"
                          variant={isPlaying ? "default" : "outline"}
                          size="xs"
                          onClick={() => onToggleAudio(item)}
                        >
                          {isPlaying ? (
                            <RiPauseFill data-icon="inline-start" />
                          ) : (
                            <RiPlayFill data-icon="inline-start" />
                          )}
                          <span>{isPlaying ? "Jeda" : "Murottal"}</span>
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => onCopy(item)}
                        >
                          {isCopied ? (
                            <RiCheckLine data-icon="inline-start" />
                          ) : (
                            <RiFileCopyLine data-icon="inline-start" />
                          )}
                          <span>{isCopied ? "Tersalin" : "Salin"}</span>
                        </Button>

                        <Button asChild variant="secondary" size="xs">
                          <Link
                            href={`/surat/${item.idSurat}#ayat-${item.nomorAyat}`}
                          >
                            <span>Baca</span>
                            <RiArrowRightLine data-icon="inline-end" />
                          </Link>
                        </Button>
                      </div>
                    </div>

                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-right text-xl leading-[2] text-foreground sm:text-2xl"
                    >
                      {item.teksArab}
                    </p>

                    <p className="line-clamp-2 text-pretty text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      &ldquo;{item.terjemahanId}&rdquo;
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {!loading && response?.mode === "semantik" && !!response.surahs?.length && (
        <div className="mt-3">
          <SurahSearchSuggestions surahs={response.surahs} />
        </div>
      )}
    </div>
  );
}
