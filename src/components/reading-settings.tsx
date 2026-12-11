"use client";

import { RiCloseLine, RiSettings3Line } from "@remixicon/react";
import { Popover } from "radix-ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { getQariList } from "@/lib/quran-helpers";
import {
  READING_SIZES,
  readingQari,
  readingSize,
  useReadingQari,
  useReadingSize,
} from "@/lib/reading-preferences";

export function ReadingSettings({
  mobile,
  dark,
  onThemeChange,
}: {
  mobile: boolean;
  dark: boolean;
  onThemeChange: (dark: boolean) => void;
}) {
  const size = useReadingSize();
  const sizeIndex = READING_SIZES.indexOf(size);
  const qariId = useReadingQari();

  const trigger = (
    <Button type="button" variant="ghost" size="icon" aria-label="Pengaturan bacaan" className="rounded-full">
      <RiSettings3Line aria-hidden="true" />
    </Button>
  );

  const controls = (
    <div className="grid gap-4">
      <fieldset className="grid gap-2">
        <legend className="mb-2 font-medium">Ukuran teks bacaan</legend>
        <div className="flex items-center justify-between gap-2 rounded-xl border border-border p-1">
          <Button
            type="button"
            variant="secondary"
            aria-label="Perkecil teks bacaan"
            className="min-h-11 min-w-11 md:min-h-9"
            disabled={sizeIndex === 0}
            onClick={() => readingSize.set(READING_SIZES[sizeIndex - 1].id)}
          >
            A−
          </Button>
          <output className="font-medium">{size.label}</output>
          <Button
            type="button"
            variant="secondary"
            aria-label="Perbesar teks bacaan"
            className="min-h-11 min-w-11 md:min-h-9"
            disabled={sizeIndex === READING_SIZES.length - 1}
            onClick={() => readingSize.set(READING_SIZES[sizeIndex + 1].id)}
          >
            A+
          </Button>
        </div>
        <div className="rounded-xl bg-muted/60 px-3 py-2">
          <p dir="rtl" lang="ar" className="font-arabic leading-relaxed" style={{ fontSize: `${1.875 * size.scale}rem` }}>
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </p>
          <p className="leading-relaxed text-muted-foreground" style={{ fontSize: `${size.scale}rem` }}>
            Dengan nama Allah Yang Maha Pengasih, Maha Penyayang.
          </p>
        </div>
      </fieldset>

      <div className="grid gap-2">
        <label htmlFor="reading-qari" className="font-medium">Qori</label>
        <Select value={qariId} onValueChange={readingQari.set}>
          <SelectTrigger id="reading-qari" className="w-full max-md:min-h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" className="w-(--radix-select-trigger-width)">
            <SelectGroup>
              {getQariList().map((qari) => (
                <SelectItem key={qari.id} value={qari.id} className="max-md:min-h-11">
                  {qari.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <label className="flex min-h-10 items-center justify-between gap-4 border-t border-border pt-3 font-medium">
        Mode gelap
        <Switch checked={dark} onCheckedChange={onThemeChange} />
      </label>
    </div>
  );

  if (mobile) {
    return (
      <Dialog>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent
          className="inset-x-0 top-auto bottom-0 max-h-[calc(100dvh-1rem)] max-w-none translate-x-0 translate-y-0 gap-4 overflow-y-auto overscroll-contain rounded-t-3xl rounded-b-none px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:max-w-none data-open:zoom-in-100 data-closed:zoom-out-100 data-open:slide-in-from-bottom data-closed:slide-out-to-bottom"
          aria-describedby={undefined}
          showCloseButton={false}
        >
          <div className="flex items-center justify-between gap-3">
            <DialogTitle>Pengaturan bacaan</DialogTitle>
            <DialogClose asChild>
              <Button type="button" variant="ghost" size="icon-lg" aria-label="Tutup pengaturan bacaan">
                <RiCloseLine aria-hidden="true" />
              </Button>
            </DialogClose>
          </div>
          {controls}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Popover.Root>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-label="Pengaturan bacaan"
          align="end"
          sideOffset={10}
          className="z-50 max-h-(--radix-popover-content-available-height) w-80 max-w-(--radix-popover-content-available-width) overflow-y-auto rounded-2xl border border-border bg-popover p-4 text-sm text-popover-foreground shadow-lg"
        >
          <h2 className="mb-4 text-base font-semibold">Pengaturan bacaan</h2>
          {controls}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
