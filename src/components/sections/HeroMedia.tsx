"use client";

import Image from "next/image";
import { motion } from "motion/react";
import HeroVideo from "@/components/ui/HeroVideo";
import Placeholder from "@/components/ui/Placeholder";
import Rich from "@/components/ui/Rich";
import { hero } from "@/content/page";
import { EASE } from "@/lib/motion";
import { useReduced } from "@/lib/prefs";

/*
  ui-spec §4.2 / §7.4: the mat fades in, the thread draws down, the screen rises, then the video lands on it.
  Copy never animates (LCP). Both media boxes are reserved at final size before anything loads.
*/
export default function HeroMedia() {
  const reduced = useReduced();
  const t = (delay: number, duration: number) => (reduced ? { duration: 0 } : { duration, delay, ease: EASE });
  const { screen, video } = hero.media;

  return (
    <div className="hero-stage">
      <motion.div
        data-reveal=""
        className="hero-mat mat-grid"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={t(0, 0.6)}
        aria-hidden="true"
      >
        <motion.span
          data-reveal=""
          className="thread-v absolute inset-y-0 left-0 w-[3px] origin-top"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={t(0.3, 1.2)}
        />
      </motion.div>

      <span
        aria-hidden="true"
        className="hero-crop crop crop-tl"
        style={{ left: "calc(var(--screen-l) - 24px)", top: "calc(var(--screen-t) - 24px)" }}
      />
      <span
        aria-hidden="true"
        className="hero-crop crop crop-tr"
        style={{ left: "calc(var(--screen-l) + var(--screen-w) + 6px)", top: "calc(var(--screen-t) - 24px)" }}
      />

      <motion.figure
        data-reveal=""
        className="hero-screen"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={t(0.15, 0.7)}
      >
        {screen.src ? (
          <Image src={screen.src} alt={screen.alt} fill sizes="640px" className="object-cover object-left-top" priority />
        ) : (
          <>
            <Placeholder ratio="Product screen · 16:10 stage" tag={hero.media.confirm} />
            <span className="sr-only">
              <Rich text={screen.alt} />
            </span>
          </>
        )}
      </motion.figure>

      <motion.figure
        data-reveal=""
        className="hero-video"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={t(0.45, 0.8)}
      >
        <HeroVideo
          src={video.src}
          poster={video.poster}
          captions={video.captions}
          description={video.description}
          tag={video.shortConfirm}
          labels={hero.videoControls}
          startDelayMs={reduced ? 0 : 1250}
        />
      </motion.figure>
    </div>
  );
}
