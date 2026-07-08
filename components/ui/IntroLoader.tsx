"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LEAF_POINTS, LEAF_PATH, LEAF_FILL, LEAF_GLOW, LEAF_GOLD } from "@/lib/leaf";

/* Intro sequence, one hard page load per visit:
   dark maple hold → surface warms to light maple while a maple leaf
   springs in → the leaf melts into a wobbling blob (clip-path morph:
   both shapes share the same 26 polygon points) → the blob spreads
   until it swallows the whole viewport → the wordmark condenses in on
   top of the blob and a scroll prompt appears → the first scroll swaps
   the wordmark for a personal intro (photo, name, story) still on the
   goo → the second scroll wipes the sheet away right-to-left,
   revealing the page underneath.
   Skipped entirely under prefers-reduced-motion. */

const DARK_MAPLE = "#240905";
const LIGHT_MAPLE = "#fbe4d3";
const MAPLE_RED = "#8c2318";

const LETTERS = "MapleNorth".split("");

const PHASES = ["dark", "leaf", "blob", "spread", "hold", "about", "peel", "done"] as const;
type Phase = (typeof PHASES)[number];

const SHUTTER_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

/* Leaf → blob morph: both shapes are SVG paths built from the same
   number of anchor points in a 0-100 viewBox (apex first, clockwise),
   one cubic segment per point, so Framer Motion can interpolate the
   `d` attribute. The leaf shape is LEAF_POINTS from lib/leaf — the
   exact silhouette traced from references/leaf.png — with its control
   handles collapsed onto the anchors (sharp, jagged edges); the blobs
   use smooth tangent handles (round, gooey edges). */
function sharpPath(points: [number, number][]): string {
  let d = `M ${points[0]![0]} ${points[0]![1]}`;
  for (let i = 0; i < points.length; i++) {
    const [ax, ay] = points[i]!;
    const [bx, by] = points[(i + 1) % points.length]!;
    d += ` C ${ax} ${ay}, ${bx} ${by}, ${bx} ${by}`;
  }
  return d + " Z";
}

function blobPath(seed: number): string {
  const n = LEAF_POINTS.length; // must match the leaf so the morph interpolates
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const r = 40 + 5 * Math.sin(i * 2.1 + seed) + 2.5 * Math.sin(i * 0.9 + seed * 2);
    pts.push([50 + r * Math.cos(angle), 50 + r * Math.sin(angle)]);
  }
  // Smooth closed cubic: handles follow the chord between each point's neighbours
  let d = `M ${pts[0]![0].toFixed(1)} ${pts[0]![1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n]!;
    const a = pts[i]!;
    const b = pts[(i + 1) % n]!;
    const next = pts[(i + 2) % n]!;
    const c1x = (a[0] + (b[0] - prev[0]) / 6).toFixed(1);
    const c1y = (a[1] + (b[1] - prev[1]) / 6).toFixed(1);
    const c2x = (b[0] - (next[0] - a[0]) / 6).toFixed(1);
    const c2y = (b[1] - (next[1] - a[1]) / 6).toFixed(1);
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }
  return d + " Z";
}

const LEAF = sharpPath(LEAF_POINTS);
const BLOB_A = blobPath(0);
const BLOB_B = blobPath(2.3);
const BLOB_C = blobPath(4.1);

export default function IntroLoader() {
  const [phase, setPhase] = useState<Phase>("dark");
  const [coverScale, setCoverScale] = useState(24);
  const touchStartY = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    // Scale needed for the blob to over-cover the viewport diagonal,
    // with headroom for its wobbling edges (border-radius + inner scale).
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const blobPx = Math.min(Math.max(128, vw * 0.2), 208);
    setCoverScale((Math.hypot(vw, vh) / blobPx) * 1.6);
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      setPhase("done");
      return;
    }
    const timers = [
      setTimeout(() => setPhase("leaf"), 900),
      setTimeout(() => setPhase("blob"), 2200),
      setTimeout(() => setPhase("spread"), 4200),
      setTimeout(() => setPhase("hold"), 5900),
    ];
    return () => timers.forEach(clearTimeout);
  }, [reduceMotion]);

  // Wait for a scroll gesture (wheel, swipe up, or keyboard) to advance:
  // hold → about (personal intro) → peel. The arming delay keeps one
  // swipe's momentum from blowing through both stages.
  useEffect(() => {
    if (phase !== "hold" && phase !== "about") return;
    const next: Phase = phase === "hold" ? "about" : "peel";
    const armedAt = Date.now();
    const trigger = () => {
      if (Date.now() - armedAt > 800) setPhase(next);
    };
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 0) trigger();
    };
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "PageDown", " "].includes(e.key)) trigger();
    };
    const onTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (e: TouchEvent) => {
      const start = touchStartY.current;
      const y = e.touches[0]?.clientY;
      if (start !== null && y !== undefined && start - y > 24) trigger();
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== "peel") return;
    const timer = setTimeout(() => setPhase("done"), 1250);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "done") return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [phase]);

  if (phase === "done") return null;

  const step = PHASES.indexOf(phase);
  const emerged = step >= PHASES.indexOf("leaf");
  const gooed = step >= PHASES.indexOf("blob");
  const spread = step >= PHASES.indexOf("spread");
  const covered = step >= PHASES.indexOf("hold");
  const aboutOn = step >= PHASES.indexOf("about");
  const peeling = phase === "peel";
  const prompting = phase === "hold" || phase === "about";

  return (
    <div aria-hidden className="fixed inset-0 z-[200] overflow-hidden">
      {/* Opening act: shutters + blob, unmounted once the blob covers everything */}
      {!covered && (
        <>
          <div className="absolute inset-0" style={{ backgroundColor: DARK_MAPLE }} />

          {/* Front panel: carries the background crossfade and the blob */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ backgroundColor: DARK_MAPLE }}
            animate={{
              backgroundColor: phase === "dark" ? DARK_MAPLE : LIGHT_MAPLE,
            }}
            transition={{ backgroundColor: { duration: 1.1, ease: [0.65, 0, 0.35, 1] } }}
          >
            {/* Leaf → blob: a maple leaf springs in, melts into a wobbling
                blob (clip-path morph), then spreads to swallow the viewport */}
            <motion.div
              className="absolute"
              style={{ width: "clamp(8rem, 20vw, 13rem)", height: "clamp(8rem, 20vw, 13rem)" }}
              initial={{ scale: 0, rotate: -18 }}
              animate={
                spread
                  ? { scale: coverScale, rotate: 0 }
                  : emerged
                    ? { scale: 1, rotate: 0 }
                    : { scale: 0, rotate: -18 }
              }
              transition={
                spread
                  ? { duration: 1.1, ease: SHUTTER_EASE }
                  : { type: "spring", stiffness: 170, damping: 13, mass: 1.1 }
              }
            >
              {/* The brand leaf arrives in its exact reference look — flat
                  orange with a soft glow — then loses the glow and deepens
                  to maple red as it melts into the goo */}
              <svg
                className="h-full w-full"
                viewBox="0 0 100 100"
                style={{
                  filter: spread ? "none" : gooed ? "drop-shadow(0 0 0px rgba(250, 101, 21, 0))" : LEAF_GLOW,
                  transition: "filter 1.2s ease",
                }}
              >
                <motion.path
                  initial={{ d: LEAF, fill: LEAF_FILL }}
                  animate={
                    gooed
                      ? {
                          d: [LEAF, BLOB_A, BLOB_B, BLOB_C, BLOB_A, BLOB_B],
                          fill: MAPLE_RED,
                        }
                      : { d: LEAF, fill: LEAF_FILL }
                  }
                  transition={
                    gooed
                      ? {
                          d: {
                            duration: 4.6,
                            times: [0, 0.18, 0.4, 0.6, 0.8, 1],
                            ease: "easeInOut",
                          },
                          fill: { duration: 1.4, ease: "easeInOut" },
                        }
                      : { duration: 0.3 }
                  }
                />
              </svg>
            </motion.div>
          </motion.div>
        </>
      )}

      {/* Red sheet: seamlessly replaces the spread blob (same color, full
          cover), then wipes off-screen right-to-left to reveal the page */}
      {covered && (
        <motion.div
          className="absolute inset-0"
          style={{ backgroundColor: MAPLE_RED }}
          initial={{ x: "0%" }}
          animate={{ x: peeling ? "-100%" : "0%" }}
          transition={{ duration: 1.1, ease: SHUTTER_EASE }}
        />
      )}

      {/* Wordmark: condenses in on top of the page-filling blob — light on
          dark, crowned by a small gold leaf and grounded by a drawn gold
          hairline with a one-line tagline. The column exits as one. */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <motion.div
          className="flex flex-col items-center gap-6 px-6 text-center"
          animate={{ opacity: aboutOn ? 0 : 1, y: aboutOn ? -16 : 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <motion.svg
            width="22"
            height="22"
            viewBox="0 0 100 100"
            initial={{ opacity: 0, scale: 0.4, rotate: -28 }}
            animate={
              spread
                ? { opacity: 1, scale: 1, rotate: 0 }
                : { opacity: 0, scale: 0.4, rotate: -28 }
            }
            transition={{ duration: 0.6, ease: [0.33, 1, 0.68, 1], delay: 0.45 }}
          >
            <path d={LEAF_PATH} fill={LEAF_GOLD} />
          </motion.svg>

          <h1
            className="relative leading-none tracking-tight"
            style={{
              fontFamily: "var(--font-display), system-ui, sans-serif",
              fontSize: "clamp(2.5rem, 9vw, 7rem)",
              color: LIGHT_MAPLE,
            }}
          >
            {LETTERS.map((letter, i) => (
              <motion.span
                key={i}
                className="inline-block"
                initial={{ opacity: 0, scale: 1.35, y: 10, filter: "blur(14px)" }}
                animate={
                  spread
                    ? { opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }
                    : { opacity: 0, scale: 1.35, y: 10, filter: "blur(14px)" }
                }
                transition={{
                  duration: 0.6,
                  ease: [0.33, 1, 0.68, 1],
                  delay: 0.55 + i * 0.05,
                }}
              >
                {letter}
              </motion.span>
            ))}
          </h1>

          <motion.div
            className="h-px w-24"
            style={{ backgroundColor: LEAF_GOLD, transformOrigin: "center" }}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={spread ? { scaleX: 1, opacity: 0.9 } : { scaleX: 0, opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.33, 1, 0.68, 1], delay: 1.2 }}
          />

          <motion.p
            className="text-[11px] uppercase tracking-[0.4em]"
            style={{ color: LIGHT_MAPLE }}
            initial={{ opacity: 0, y: 10 }}
            animate={spread ? { opacity: 0.75, y: 0 } : { opacity: 0, y: 10 }}
            transition={{ duration: 0.6, ease: [0.33, 1, 0.68, 1], delay: 1.35 }}
          >
            Code, craft & a little maple
          </motion.p>
        </motion.div>
      </div>

      {/* Personal intro: second beat on the goo — a full-bleed photo tinted
          into the red, with name + story on the left. Swap the placeholder
          hero.jpeg for a real portrait when there is one. */}
      {aboutOn && (
        <motion.div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          animate={{ opacity: peeling ? 0 : 1, x: peeling ? -32 : 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.33, 1, 0.68, 1] }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero.jpeg"
              alt=""
              className="h-full w-full object-cover"
              style={{ filter: "saturate(0.85) contrast(1.05)" }}
            />
            {/* Red wash, heaviest on the left so the text sits on near-solid goo */}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(90deg, ${MAPLE_RED} 0%, ${MAPLE_RED}ea 32%, ${MAPLE_RED}8c 65%, ${MAPLE_RED}59 100%)`,
              }}
            />
          </motion.div>

          <div className="absolute inset-0 flex items-center">
            <div className="flex max-w-xl flex-col items-start gap-5 px-8 text-left sm:px-16 lg:px-24">
              <motion.div
                className="flex items-center gap-3"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.33, 1, 0.68, 1], delay: 0.2 }}
              >
                <span className="h-px w-7" style={{ backgroundColor: LEAF_GOLD }} />
                <span
                  className="text-[10px] uppercase tracking-[0.4em]"
                  style={{ color: LEAF_GOLD }}
                >
                  Meet the maker
                </span>
              </motion.div>

              <motion.h2
                className="leading-none tracking-tight"
                style={{
                  fontFamily: "var(--font-display), system-ui, sans-serif",
                  fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
                  color: LIGHT_MAPLE,
                }}
                initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.6, ease: [0.33, 1, 0.68, 1], delay: 0.3 }}
              >
                Arijeet Roy
              </motion.h2>

              <motion.p
                className="text-[11px] uppercase tracking-[0.35em]"
                style={{ color: LIGHT_MAPLE, opacity: 0.85 }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 0.85, y: 0 }}
                transition={{ duration: 0.6, ease: [0.33, 1, 0.68, 1], delay: 0.45 }}
              >
                Product Designer · DevOps Engineer
              </motion.p>

              <motion.p
                className="max-w-md text-sm leading-relaxed sm:text-base"
                style={{ color: LIGHT_MAPLE, opacity: 0.75 }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 0.75, y: 0 }}
                transition={{ duration: 0.6, ease: [0.33, 1, 0.68, 1], delay: 0.6 }}
              >
                {"I design products end to end — interfaces, 3D, art — and run the infrastructure that ships them. MapleNorth is my corner of the internet: part portfolio, part playground."}
              </motion.p>

              <motion.p
                className="text-[11px] uppercase tracking-[0.3em]"
                style={{ color: LEAF_GOLD }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 0.9, y: 0 }}
                transition={{ duration: 0.6, ease: [0.33, 1, 0.68, 1], delay: 0.75 }}
              >
                {"Scroll on — the leaves will show you around"}
              </motion.p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Scroll prompt: appears once the blob has settled over the page */}
      <motion.div
        className="pointer-events-none absolute bottom-10 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3"
        style={{ color: LIGHT_MAPLE }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: prompting ? 1 : 0, y: prompting ? 0 : 12 }}
        transition={{ duration: 0.6, ease: "easeOut", delay: phase === "hold" ? 0.9 : 0 }}
      >
        <span className="text-[11px] uppercase tracking-[0.35em]">Scroll</span>
        <motion.svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity }}
        >
          <path d="M12 5v14M19 12l-7 7-7-7" />
        </motion.svg>
      </motion.div>
    </div>
  );
}
