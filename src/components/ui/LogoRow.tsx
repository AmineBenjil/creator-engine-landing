import Image from "next/image";
import { RiErrorWarningLine } from "@remixicon/react";
import Reveal from "@/components/Reveal";
import { trust, type Logo } from "@/content/page";
import { STAGGER } from "@/lib/motion";

/*
  ui-spec §6.11 / §5.3. One quiet, static, centred row (no marquee). Real logos render monochrome;
  unconfirmed ones are 140×40 placeholders with their marker below the box. Works for 1–3 logos.
*/
export default function LogoRow({ logos, tone }: { logos: Logo[]; tone: "light" | "night" }) {
  const night = tone === "night";
  const anyPlaceholder = logos.some((l) => !l.src);
  return (
    <ul
      className={`flex flex-wrap items-center gap-x-6 gap-y-8 ${night ? "justify-start" : "justify-center md:gap-x-16"} ${
        anyPlaceholder ? "pb-16" : ""
      }`}
    >
      {logos.map((l, i) => (
        <Reveal as="li" key={l.name} delay={i * STAGGER.tight} className="relative">
          {l.src ? (
            <Image
              src={l.src}
              alt={l.name}
              width={140}
              height={night ? 22 : 28}
              className={`w-auto max-w-[140px] object-contain ${night ? "h-[22px]" : "h-6 md:h-7"}`}
              style={{ filter: night ? "brightness(0) invert(1)" : "grayscale(1) brightness(0)", opacity: night ? 0.7 : 0.72 }}
            />
          ) : (
            <>
              {/* the slot is the logo box only (96×24 phones, 140×40 up), so the row previews the real layout */}
              <span className="relative block h-6 w-24 overflow-hidden rounded-6 md:h-10 md:w-[140px]" role="img" aria-label={l.name}>
                <span className="ph" data-confirm="" style={{ outlineOffset: -3, outlineWidth: 1.5 }} />
              </span>
              <span
                className="absolute left-1/2 top-full mt-2 flex w-[112px] -translate-x-1/2 items-start gap-1 rounded-6 px-1.5 py-1 font-mono text-[10px] font-medium leading-[1.35] md:w-[150px]"
                style={{ background: "var(--confirm-bg)", color: "var(--confirm-ink)", boxShadow: "inset 0 0 0 1px var(--confirm-edge)" }}
                data-confirm=""
              >
                <RiErrorWarningLine size={12} aria-hidden="true" className="mt-px flex-none" />
                {trust.confirm(l.name)}
              </span>
            </>
          )}
        </Reveal>
      ))}
    </ul>
  );
}
