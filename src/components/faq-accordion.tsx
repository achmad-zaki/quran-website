"use client";

import { Accordion } from "radix-ui";
import { RiArrowDownSLine } from "@remixicon/react";

export interface FaqItem {
  category: string;
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <Accordion.Root
      type="single"
      collapsible
      className="flex flex-col gap-3"
    >
      {items.map((item, index) => (
        <Accordion.Item
          key={item.question}
          value={`faq-${index}`}
          className="overflow-hidden rounded-2xl border border-border bg-card transition-colors"
        >
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-foreground transition-colors hover:bg-accent/40">
              <div className="flex items-center gap-3">
                <span className="shrink-0 rounded-md bg-secondary px-2 py-0.5 text-[10px] font-semibold tracking-wider text-primary uppercase">
                  {item.category}
                </span>
                <span>{item.question}</span>
              </div>
              <RiArrowDownSLine className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="border-t border-border/70 px-5 py-4 text-sm leading-relaxed text-muted-foreground">
            {item.answer}
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
