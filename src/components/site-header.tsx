"use client";

import * as React from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  RiCloseLine,
  RiMenuLine,
  RiMoonLine,
  RiSunLine,
} from "@remixicon/react";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { label: "Pencarian", href: "/#pencarian" },
  { label: "Keunggulan", href: "/#keunggulan" },
  { label: "Cara Kerja", href: "/#cara-kerja" },
  { label: "114 Surat", href: "/#daftar-surat" },
  { label: "Tanya Jawab", href: "/#faq" },
];

export function BrandLogo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex flex-col items-start gap-0.5 leading-none"
    >
      <span
        dir="rtl"
        lang="ar"
        className="font-arabic text-2xl font-bold tracking-normal text-primary transition-opacity group-hover:opacity-85"
      >
        نُورُ القُرْآن
      </span>
      <span className="text-[10px] font-semibold tracking-[0.28em] text-muted-foreground uppercase">
        Nurul Quran
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const dark = mounted && resolvedTheme === "dark";

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme(dark ? "light" : "dark");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border/50 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <BrandLogo />

        <nav
          aria-label="Navigasi Utama"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={dark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
            className="rounded-xl text-foreground/80"
          >
            {dark ? <RiSunLine /> : <RiMoonLine />}
          </Button>

          <Button asChild size="lg" className="hidden px-5 sm:inline-flex">
            <Link href="/surat/1">Baca Al-Qur&apos;an</Link>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
            className="rounded-xl md:hidden"
          >
            {mobileOpen ? <RiCloseLine /> : <RiMenuLine />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border/60 bg-card px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
              >
                {item.label}
              </Link>
            ))}
            <Button asChild className="mt-2 w-full">
              <Link href="/surat/1" onClick={() => setMobileOpen(false)}>
                Baca Al-Qur&apos;an
              </Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
