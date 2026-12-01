"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Icon } from "@/components/ui/icon";

type Sector = { slug: string; name: string; icon: string; imageUrl: string; summary: string; useCases: string[] };

const GRADIENTS = [
  "from-[#02060e] via-[#032f6c] to-[#0356c5]",
  "from-[#02060e] via-[#2a1a08] to-[#6e4a1b]",
  "from-[#02060e] via-[#03234f] to-[#3678da]",
  "from-[#1a1206] via-[#583714] to-[#8e6528]",
];

export function SectorsCarousel({ sectors }: { sectors: Sector[] }) {
  const track = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 320) + 20), behavior: "smooth" });
  };
  return (
    <div className="relative">
      <div className="mb-6 flex justify-end gap-2">
        <button type="button" onClick={() => scroll(-1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-white text-ink transition hover:border-gold-400 hover:text-gold-800" aria-label="Secteurs précédents">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => scroll(1)} className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-gold-200 to-gold-400 text-gold-900 shadow-gold transition hover:scale-105" aria-label="Secteurs suivants">
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
      <ul ref={track} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        {sectors.map((s, i) => (
          <li key={s.slug} className="w-[85%] shrink-0 snap-start sm:w-[340px]">
            <Link
              href={`/secteurs#${s.slug}`}
              className={`group relative flex h-[440px] flex-col overflow-hidden rounded-3xl bg-gradient-to-br p-7 text-white shadow-lift transition duration-500 hover:-translate-y-1.5 ${GRADIENTS[i % GRADIENTS.length]}`}
            >
              {s.imageUrl ? (
                <>
                  <Image src={s.imageUrl} alt={s.name} fill sizes="340px" className="object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-night via-night/75 to-night/10" aria-hidden />
                </>
              ) : (
                <>
                  <div className="bg-grid-night absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
                  <Icon name={s.icon} className="absolute -right-6 -bottom-6 h-48 w-48 text-white/[0.07] transition duration-700 group-hover:scale-110 group-hover:rotate-6" />
                </>
              )}
              <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-gold-200/40 backdrop-blur transition duration-500 group-hover:ring-gold-200/80">
                <Icon name={s.icon} className="h-7 w-7" />
              </span>
              <h3 className="relative mt-6 text-2xl font-bold text-white">{s.name}</h3>
              <p className="relative mt-2 text-white/70">{s.summary}</p>
              <ul className="relative mt-auto space-y-2">
                {s.useCases.slice(0, 3).map((u) => (
                  <li key={u} className="flex gap-2 text-sm text-white/85"><Check className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden />{u}</li>
                ))}
              </ul>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
