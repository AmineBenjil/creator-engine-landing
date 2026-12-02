"use client";

import { RiPauseFill, RiPlayFill } from "@remixicon/react";
import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Placeholder from "@/components/ui/Placeholder";
import Rich from "@/components/ui/Rich";
import { useReduced, useSaveData } from "@/lib/prefs";

/*
  ui-spec §6.5 / UX 5. Muted loop, playsinline, autoplays once in view (after the entrance lands),
  visible pause/play (WCAG 2.2.2), pauses off screen and when the tab is hidden. Reduced motion or
  Save-Data: poster + play control, no autoplay. With no file yet it renders the placeholder only:
  no control, nothing pretending to play.
*/
export default function HeroVideo({
  src,
  poster,
  captions,
  description,
  tag,
  labels,
  startDelayMs = 1250,
}: {
  src: string | null;
  poster: string | null;
  captions: string | null;
  description: string;
  tag: string;
  labels: { play: string; pause: string };
  startDelayMs?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const inView = useInView(wrapRef, { amount: 0.3 });
  const reduced = useReduced();
  const saveData = useSaveData();
  const [ready, setReady] = useState(false); // entrance finished
  const [userPaused, setUserPaused] = useState<boolean | null>(null); // null = no user choice yet
  const [playing, setPlaying] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    timerRef.current = window.setTimeout(() => setReady(true), startDelayMs);
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [startDelayMs]);

  const autoAllowed = !reduced && !saveData;
  const wantsPlay = Boolean(src) && ready && inView && !hidden && (userPaused === false || (userPaused === null && autoAllowed));

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (wantsPlay) v.play().catch(() => setPlaying(false));
    else v.pause();
  }, [wantsPlay]);

  // progress thread: transform only, written straight to the DOM (no re-render per frame)
  useEffect(() => {
    if (!playing) return;
    const tick = () => {
      const v = videoRef.current;
      if (v && barRef.current && v.duration) barRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing]);

  return (
    <div ref={wrapRef} className="hero-video-inner">
      <span className="sr-only">
        <Rich text={description} />
      </span>
      {src ? (
        <>
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover object-center"
            src={src}
            poster={poster ?? undefined}
            muted
            loop
            playsInline
            preload={saveData ? "none" : "metadata"}
            aria-hidden="true"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          >
            {captions ? <track kind="captions" src={captions} srcLang="en" label="English" default /> : null}
          </video>
          <span
            className="vprog"
            aria-hidden="true"
            style={{ left: 60, right: 14, bottom: 31, opacity: playing || userPaused ? 1 : 0 }}
          >
            <span ref={barRef} style={{ transform: "scaleX(0)" }} />
          </span>
          <button
            type="button"
            className="vctrl"
            style={{ left: 12, bottom: 12 }}
            aria-label={playing ? labels.pause : labels.play}
            onClick={() => setUserPaused(playing)}
          >
            {playing ? <RiPauseFill size={18} aria-hidden="true" /> : <RiPlayFill size={18} aria-hidden="true" />}
          </button>
        </>
      ) : (
        <Placeholder ratio="9:16" tag={tag} tight />
      )}
    </div>
  );
}
