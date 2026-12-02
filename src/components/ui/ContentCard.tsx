"use client";

import { RiPlayFill, RiVolumeUpLine } from "@remixicon/react";
import { forwardRef, useEffect, useRef, useState } from "react";
import Placeholder from "@/components/ui/Placeholder";
import Rich from "@/components/ui/Rich";
import { examples, type ContentExample } from "@/content/page";

/*
  ui-spec §6.9 / UX 10. One card: 9:16 media, then format · brand · creator below (never over the work).
  `playing` is decided by the parent (desktop hover/focus, or the centred card on phones), so only one
  video moves at a time. Click / Enter opens the lightbox. Placeholders show no play control.
*/
export function exampleLabel(ex: ContentExample) {
  return {
    format: ex.format ?? examples.tokens.format,
    brand: ex.brand ?? examples.tokens.brand,
    creator: ex.creator ?? examples.tokens.creator,
  };
}

export function exampleAccessibleName(ex: ContentExample, n: number) {
  if (ex.format && ex.creator && ex.brand) return examples.lightboxLabel(ex.format, ex.creator, ex.brand);
  return examples.open(n);
}

type Props = {
  ex: ContentExample;
  n: number;
  playing: boolean;
  onOpen: () => void;
  onIntent?: (on: boolean) => void;
  className?: string;
};

const ContentCard = forwardRef<HTMLButtonElement, Props>(function ContentCard(
  { ex, n, playing, onOpen, onIntent, className = "" },
  ref,
) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const label = exampleLabel(ex);
  const isVideo = ex.kind === "video" && Boolean(ex.src);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) v.play().catch(() => setIsPlaying(false));
    else {
      v.pause();
      v.currentTime = 0; // leaving returns to the poster
    }
  }, [playing]);

  useEffect(() => {
    if (!isPlaying) return;
    const tick = () => {
      const v = videoRef.current;
      if (v && barRef.current && v.duration) barRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying]);

  return (
    <button
      ref={ref}
      type="button"
      aria-haspopup="dialog"
      aria-label={exampleAccessibleName(ex, n)}
      onClick={onOpen}
      onPointerEnter={() => onIntent?.(true)}
      onPointerLeave={() => onIntent?.(false)}
      onFocus={() => onIntent?.(true)}
      onBlur={() => onIntent?.(false)}
      className={`card-btn group block w-full text-left outline-none ${className}`}
    >
      <span className="card-media relative block aspect-[9/16] overflow-hidden rounded-16 bg-card">
        {ex.src ? (
          ex.kind === "recommendation" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={ex.src} alt="" className="absolute inset-0 h-full w-full bg-paper-2 object-contain p-4" />
          ) : (
            <>
              <video
                ref={videoRef}
                className="absolute inset-0 h-full w-full object-cover object-center"
                src={ex.src}
                muted
                loop
                playsInline
                preload="none"
                aria-hidden="true"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
              />
              {ex.poster ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={ex.poster}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ease-out"
                  style={{ opacity: isPlaying ? 0 : 1 }}
                />
              ) : null}
            </>
          )
        ) : (
          <Placeholder ratio="9:16 poster" tag={ex.confirm} tagStyle={{ bottom: 14, fontSize: 10.5 }} />
        )}

        {isVideo ? (
          <>
            <span
              className="vprog transition-opacity duration-300"
              aria-hidden="true"
              style={{ left: 14, right: 68, bottom: 33, opacity: isPlaying ? 1 : 0 }}
            >
              <span ref={barRef} style={{ transform: "scaleX(0)" }} />
            </span>
            <span className="vctrl" aria-hidden="true" style={{ right: 12, bottom: 12, width: 44, height: 44 }}>
              {isPlaying ? <RiVolumeUpLine size={20} /> : <RiPlayFill size={20} />}
            </span>
          </>
        ) : null}
      </span>
      <span className="mt-3.5 grid gap-1">
        <span className="t-mono-label text-muted">
          <Rich text={label.format} />
        </span>
        <span className="text-[16px] font-semibold leading-[1.3] text-ink">
          <Rich text={label.brand} />
        </span>
        <span className="text-[14px] leading-[1.4] text-ink-2">
          <Rich text={label.creator} />
        </span>
      </span>
    </button>
  );
});

export default ContentCard;
