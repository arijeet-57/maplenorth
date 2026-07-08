"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const INTERACTIVE_SELECTOR =
  "a, button, [role='button'], [data-cursor='pointer']";

/* Arrow-leaf hybrid: a pointer arrow whose trailing edge is serrated like a
   maple leaf, with the stalk as the arrow tail. Tip sits at viewBox (3, 2). */
const ARROW_PATH =
  "M3 2 L9 26 L12 23 L14.5 29.5 L17.5 28.2 L15 22 L19.5 24 L18.3 19.2 L23.5 19.5 L19.8 14.8 L23.5 12 L17.8 11.2 L19 6.8 L13.8 8.6 Z";

const ARROW_SIZE = 36;
/* Pointer hotspot: the visible arrow apex, in rendered pixels. The path
   vertex is at viewBox (3, 2), but the 1.5-unit round-joined stroke bulges
   the apex ~0.75 units outward along the tip bisector, to ~(2.56, 1.4). */
const TIP_X = (2.56 / 32) * ARROW_SIZE;
const TIP_Y = (1.4 / 32) * ARROW_SIZE;
/* Hover state: gold-ringed circle with the leaf inside. */
const CIRCLE_SIZE = 52;

const GOLD = "#f2ca73";

const GLOW_OFF = "drop-shadow(0 0 0px rgba(224, 90, 43, 0))";
const GLOW_ON = "drop-shadow(0 0 7px rgba(224, 90, 43, 0.85))";
const GLOW_STRONG = "drop-shadow(0 0 12px rgba(224, 90, 43, 1))";

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const reducedMotion = useReducedMotion();

  /* Position is written straight to the DOM in the pointermove handler —
     synchronously, off React's and Framer's frame loops — so the cursor
     never waits on a render or an animation tick. */
  const cursorRef = useRef<HTMLDivElement>(null);
  const hasMoved = useRef(false);
  const hoveringRef = useRef(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    setEnabled(true);
    document.documentElement.classList.add("has-custom-cursor");

    function onPointerMove(e: PointerEvent) {
      const el = cursorRef.current;
      if (el) {
        el.style.transform = `translate3d(${e.clientX - TIP_X}px, ${
          e.clientY - TIP_Y
        }px, 0)`;
      }
      if (!hasMoved.current) {
        hasMoved.current = true;
        setVisible(true);
      }
    }
    function onMouseOver(e: MouseEvent) {
      const target = e.target as Element | null;
      const next = !!target?.closest?.(INTERACTIVE_SELECTOR);
      /* Only touch React state on an actual change — mouseover fires on
         every element boundary while moving, and re-renders cost frames. */
      if (next !== hoveringRef.current) {
        hoveringRef.current = next;
        setHovering(next);
      }
    }
    function onPointerDown() {
      setPressed(true);
    }
    function onPointerUp() {
      setPressed(false);
    }
    function onLeaveWindow() {
      setVisible(false);
    }
    function onEnterWindow() {
      setVisible(true);
    }

    /* pointerrawupdate (Chromium) delivers input before it's coalesced to
       the frame rate, shaving a frame of cursor latency; elsewhere fall
       back to pointermove. */
    const moveEvent =
      "onpointerrawupdate" in window ? "pointerrawupdate" : "pointermove";
    window.addEventListener(moveEvent, onPointerMove as EventListener);
    window.addEventListener("mouseover", onMouseOver);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    document.documentElement.addEventListener("mouseleave", onLeaveWindow);
    document.documentElement.addEventListener("mouseenter", onEnterWindow);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener(moveEvent, onPointerMove as EventListener);
      window.removeEventListener("mouseover", onMouseOver);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.documentElement.removeEventListener("mouseleave", onLeaveWindow);
      document.documentElement.removeEventListener("mouseenter", onEnterWindow);
    };
  }, []);

  if (!enabled) return null;

  const spring = reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 500, damping: 30 };

  return (
    /* Outer div: positioned only via the direct style.transform writes in
       onPointerMove; will-change keeps it on its own compositor layer.
       Framer animates opacity on the inner div and never owns the transform. */
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] will-change-transform"
      style={{ transform: "translate3d(-100px, -100px, 0)" }}
    >
      <motion.div
        initial={false}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.15 }}
      >
      {/* default state: arrow-leaf hybrid, tip at the pointer */}
      <motion.svg
        width={ARROW_SIZE}
        height={ARROW_SIZE}
        viewBox="0 0 32 32"
        className="absolute left-0 top-0"
        /* Scale about the apex so the press-shrink never moves the tip off
           the hotspot. 8% / 4.4% ≈ (2.56, 1.4) of the 32-unit viewBox. */
        style={{ transformOrigin: "8% 4.4%" }}
        animate={
          hovering
            ? { opacity: 0, scale: 0.55, filter: GLOW_OFF }
            : {
                opacity: 1,
                scale: pressed ? 0.88 : 1,
                filter: pressed ? GLOW_STRONG : GLOW_OFF,
              }
        }
        transition={spring}
      >
        <defs>
          <linearGradient id="cursor-arrow-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e05a2b" />
            <stop offset="1" stopColor="#9c2e12" />
          </linearGradient>
        </defs>
        <path
          d={ARROW_PATH}
          fill="url(#cursor-arrow-grad)"
          stroke={GOLD}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </motion.svg>

      {/* hover state: a translucent gold-ringed circle centered on the
          pointer, glowing — no leaf */}
      <motion.svg
        width={CIRCLE_SIZE}
        height={CIRCLE_SIZE}
        viewBox="0 0 100 100"
        className="absolute"
        style={{
          left: TIP_X - CIRCLE_SIZE / 2,
          top: TIP_Y - CIRCLE_SIZE / 2,
        }}
        initial={false}
        animate={
          hovering
            ? {
                opacity: 1,
                scale: pressed ? 0.82 : 1,
                rotate: 0,
                filter: pressed ? GLOW_STRONG : GLOW_ON,
              }
            : { opacity: 0, scale: 0.4, rotate: -30, filter: GLOW_OFF }
        }
        transition={spring}
      >
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="rgba(224, 90, 43, 0.14)"
          stroke={GOLD}
          strokeWidth="3"
        />
      </motion.svg>

      {/* click burst: short rays flicking out from the tip */}
      {!reducedMotion && (
        <motion.svg
          width="30"
          height="30"
          viewBox="0 0 24 24"
          className="absolute"
          style={{ left: -20, top: -20, transformOrigin: "100% 100%" }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={
            pressed
              ? { opacity: [0, 1, 0], scale: [0.5, 1, 1.2] }
              : { opacity: 0, scale: 0.5 }
          }
          transition={pressed ? { duration: 0.35 } : { duration: 0.1 }}
        >
          <path
            d="M13 21 L8.5 16.5 M11 12 L15 15.5 M6 13 L10.5 17.5"
            stroke="#e05a2b"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </motion.svg>
      )}
      </motion.div>
    </div>
  );
}
