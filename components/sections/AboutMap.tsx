"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Container from "@/components/ui/Container";
import { siteConfig } from "@/lib/content";
import { LEAF_PATH } from "@/lib/leaf";

/* The about constellation, after the mockup, with a staged entrance that
   mirrors the site intro:

     intro   →  "More than code" pops in, centered on dark maple
     settle  →  the headline flies to its column while the backdrop
                crossfades to the page cream
     hub     →  the central leaf node pops in, asking to be clicked
     open    →  clicking the hub springs every topic node out of it,
                then the map is fully interactive

   Nodes open on hover (with a grace period, so the pointer can travel to
   the card) and on click/focus. The detail card is anchored beside the node
   that opened it, flipping to whichever side has room.

   Node positions live in MAP-space (800×600); the SVG connector layer and
   the absolutely-positioned nodes share that coordinate system, so the
   dotted lines always meet their icons no matter the rendered size. */

type Phase = "intro" | "settle" | "hub" | "open";

/* Stage colors, mirroring IntroLoader and the globals.css tokens */
const DARK_MAPLE = "#240905";
const CREAM = "#fbe4d3"; /* --background */
const INK = "#2b241f"; /* --foreground */
const GOLD = "#c98a2e"; /* --gold */
const MAPLE = "#b23a1f"; /* --primary */

const MAP_W = 800;
const MAP_H = 600;
const CENTER = { x: 400, y: 280 };

type NodeRow = { label: string; sub?: string; meta?: string };

type MapNode = {
  id: string;
  title: string;
  desc: string;
  icon: keyof typeof ICON_PATHS;
  x: number;
  y: number;
  /* Metro-style trace: start (under the hub) → each point → icon.
     Every segment must be exactly horizontal, vertical, or 45° — that
     discipline is what keeps the dotted lines looking regular. */
  start?: { x: number; y: number };
  points: { x: number; y: number }[];
  /* Which side of the icon the label sits, and how it clears the line */
  labelSide?: "left" | "right";
  labelAlign?: "center" | "above" | "below";
  rows: NodeRow[];
  cta?: { label: string; href: string };
};

/* Placeholder rows are marked — swap in real content before launch.
   Education rows come from the mockup. */
const NODES: MapNode[] = [
  {
    id: "background",
    title: "Background",
    desc: "Where I come from, what shaped me and my core values.",
    icon: "person",
    x: 180,
    y: 134,
    start: { x: 400, y: 264 },
    points: [{ x: 310, y: 264 }],
    rows: [
      { label: "Placeholder — roots", sub: "Where you grew up, what shaped you" },
      { label: "Product design + DevOps", sub: "One practice, two lanes" },
    ],
  },
  {
    id: "education",
    title: "Education",
    desc: "My academic journey and continuous learning along the way.",
    icon: "cap",
    x: 740,
    y: 134,
    start: { x: 400, y: 264 },
    points: [{ x: 530, y: 134 }],
    labelSide: "left",
    labelAlign: "above",
    rows: [
      { label: "BCA (Online)", sub: "Amity University Online", meta: "2024 – Present" },
      { label: "Higher Secondary (12th)", sub: "CBSE Board", meta: "2022" },
      { label: "Secondary (10th)", sub: "CBSE Board", meta: "2020" },
    ],
  },
  {
    id: "experience",
    title: "Experience",
    desc: "A timeline of work, projects and places I've contributed.",
    icon: "code",
    x: 160,
    y: 446,
    start: { x: 400, y: 296 },
    points: [{ x: 310, y: 296 }],
    rows: [
      { label: "Placeholder — role", sub: "Company / freelance", meta: "2024 –" },
      { label: "Selected projects", sub: "Design and infrastructure work" },
    ],
    cta: { label: "View work", href: "/work" },
  },
  {
    id: "resume",
    title: "Resume",
    desc: "A detailed overview of my skills, tools and professional profile.",
    icon: "file",
    x: 640,
    y: 280,
    points: [],
    rows: [
      { label: "Full profile", sub: "Skills, tools and experience as a PDF" },
    ],
    cta: { label: "View resume", href: siteConfig.resumeUrl },
  },
  {
    id: "skills",
    title: "Skills",
    desc: "Technologies, tools and frameworks I work with and keep improving.",
    icon: "star",
    x: 740,
    y: 426,
    start: { x: 400, y: 296 },
    points: [{ x: 530, y: 426 }],
    labelSide: "left",
    labelAlign: "below",
    rows: [
      { label: "Product design", sub: "Research, interaction, design systems" },
      { label: "3D, art & motion", sub: "Blender, Three.js, shaders" },
      { label: "DevOps", sub: "CI/CD, containers, IaC, observability" },
    ],
    cta: { label: "Full toolkit", href: "#skills" },
  },
  {
    id: "design-thinking",
    title: "Design Thinking",
    desc: "How I approach problems, ideate solutions and create meaningful outcomes.",
    icon: "bulb",
    x: 290,
    y: 390,
    points: [],
    rows: [
      { label: "Discover → Prototype", sub: "Start from the constraint" },
      { label: "Build → Operate", sub: "Ship it, watch it, keep it healthy" },
    ],
  },
  {
    id: "curiosity",
    title: "Curiosity",
    desc: "Always exploring. Always learning. Forever curious.",
    icon: "compass",
    x: 510,
    y: 550,
    points: [{ x: 510, y: 390 }],
    rows: [
      { label: "Placeholder — currently exploring", sub: "A tool, field or idea" },
    ],
  },
];

/* Fly-out timing: node i leaves the hub at STAGGER intervals and takes
   TRAVEL_S to ride its trace; the trace mask draws on the same clock.
   STAGGER > TRAVEL_S keeps the sequence strictly one node at a time. */
const FLY_BASE = 0.15;
const FLY_STAGGER = 1.25;
const TRAVEL_S = 1.1;

function flyDelay(i: number) {
  return FLY_BASE + i * FLY_STAGGER;
}

function traceWaypoints(node: MapNode) {
  return [node.start ?? CENTER, ...node.points, { x: node.x, y: node.y }];
}

function traceD(node: MapNode) {
  const [first, ...rest] = traceWaypoints(node);
  return `M ${first!.x} ${first!.y} ${rest
    .map((p) => `L ${p.x} ${p.y}`)
    .join(" ")}`;
}

/* Keyframe times proportional to segment lengths, so the node moves at a
   steady pace along the whole trace instead of racing short segments. */
function traceTimes(node: MapNode) {
  const wps = traceWaypoints(node);
  const cumulative = [0];
  let total = 0;
  for (let i = 1; i < wps.length; i++) {
    total += Math.hypot(wps[i]!.x - wps[i - 1]!.x, wps[i]!.y - wps[i - 1]!.y);
    cumulative.push(total);
  }
  return cumulative.map((len) => (total === 0 ? 0 : len / total));
}

/* Scattered decorative dots, in map-space */
const SPECKLES: [number, number][] = [
  [140, 40], [560, 60], [720, 250], [50, 260], [760, 320],
  [40, 540], [330, 200], [580, 470], [140, 570], [390, 480], [700, 540],
];

/* Minimal 24×24 stroke icons */
const ICON_PATHS: Record<string, React.ReactNode> = {
  person: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c1.4-3.4 4-5 7-5s5.6 1.6 7 5" />
    </>
  ),
  cap: (
    <>
      <path d="M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5Z" />
      <path d="M6.5 11.5v4.2c0 1.2 2.5 2.8 5.5 2.8s5.5-1.6 5.5-2.8v-4.2" />
      <path d="M21.5 9.5v5" />
    </>
  ),
  code: (
    <>
      <path d="m8 8-4.5 4L8 16" />
      <path d="m16 8 4.5 4L16 16" />
      <path d="m13.5 5-3 14" />
    </>
  ),
  file: (
    <>
      <path d="M6 3h8l4 4v14H6V3Z" />
      <path d="M14 3v4h4" />
      <path d="M9 12h6M9 15.5h6" />
    </>
  ),
  star: (
    <path d="m12 4 2.3 4.9 5.2.7-3.8 3.7.9 5.2L12 16l-4.6 2.5.9-5.2-3.8-3.7 5.2-.7L12 4Z" />
  ),
  bulb: (
    <>
      <path d="M12 3.5a6 6 0 0 1 3.5 10.9c-.8.6-1 1.6-1 2.6h-5c0-1-.2-2-1-2.6A6 6 0 0 1 12 3.5Z" />
      <path d="M10 20.5h4" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="6" width="17" height="12.5" rx="1.5" />
      <path d="m4.5 7.5 7.5 6 7.5-6" />
    </>
  ),
};

function NodeIcon({
  name,
  className = "",
}: {
  name: keyof typeof ICON_PATHS;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

/* The deep-red detail card for the active node */
function NodeCard({
  node,
  onClose,
}: {
  node: MapNode;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.98 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="w-full rounded-2xl bg-primary-deep text-primary-foreground shadow-[0_30px_70px_-30px_rgba(143,43,18,0.6)]"
    >
      <div className="flex items-center justify-between gap-4 border-b border-primary-foreground/25 px-7 py-4">
        <span className="flex items-center gap-3 text-sm uppercase tracking-[0.3em]">
          <NodeIcon name={node.icon} className="h-6 w-6" />
          {node.title}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${node.title}`}
          className="rounded-full p-1 transition-colors hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <ul className="flex flex-col gap-4 px-7 py-5">
        {node.rows.map((row) => (
          <li key={row.label} className="flex items-baseline gap-3">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 translate-y-[-1px] rounded-full bg-primary-foreground/70"
            />
            <span className="flex-1">
              <span className="block text-base font-semibold">{row.label}</span>
              {row.sub && (
                <span className="block text-sm opacity-75">{row.sub}</span>
              )}
            </span>
            {row.meta && (
              <span className="shrink-0 text-sm opacity-75">{row.meta}</span>
            )}
          </li>
        ))}
      </ul>

      {node.cta && (
        <div className="border-t border-primary-foreground/25 px-7 py-4">
          <Link
            href={node.cta.href}
            className="group flex items-center justify-between text-sm uppercase tracking-[0.3em] transition-colors hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60"
          >
            {node.cta.label}
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1.5"
            >
              &rarr;
            </span>
          </Link>
        </div>
      )}
    </motion.div>
  );
}

export default function AboutMap() {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("intro");
  /* While true, every node wears its filled color — they fly out lit one
     by one, then all relax to the light outline style once the last one
     has landed. */
  const [flash, setFlash] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = NODES.find((n) => n.id === activeId) ?? null;
  const closeTimer = useRef<number | null>(null);

  /* px per map-unit, so the fly-out can start every node at the hub */
  const mapRef = useRef<HTMLDivElement>(null);
  const [unit, setUnit] = useState(0);

  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const measure = () => setUnit(el.clientWidth / MAP_W);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Stage the entrance; reduced motion skips straight to the open map */
  useEffect(() => {
    if (reducedMotion) {
      setPhase("open");
      return;
    }
    const t1 = window.setTimeout(() => setPhase("settle"), 1500);
    const t2 = window.setTimeout(() => setPhase("hub"), 2900);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [reducedMotion]);

  /* Lit fly-out: the last node lands ~8.8s after the hub click
     (0.15 + 6×1.25 stagger + 1.1 travel), so relax shortly after. */
  useEffect(() => {
    if (phase !== "open" || reducedMotion) return;
    setFlash(true);
    const t = window.setTimeout(() => setFlash(false), 9200);
    return () => window.clearTimeout(t);
  }, [phase, reducedMotion]);

  /* Hover model: opening cancels any pending close; leaving a node or the
     card schedules a close shortly after, so the pointer can cross the gap
     between them without the card vanishing. */
  function openNode(id: string) {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setActiveId(id);
  }

  function scheduleClose() {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setActiveId(null), 500);
  }

  useEffect(() => {
    return () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!activeId) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveId(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeId]);

  const settled = phase !== "intro";
  const mapOpen = phase === "open";

  return (
    <section className="overflow-hidden py-20 lg:h-screen lg:py-0">
      {/* Stage backdrop: dark maple under the popped headline, crossfading
          to the page cream as the headline flies to its column */}
      <AnimatePresence>
        {(phase === "intro" || phase === "settle") && (
          <motion.div
            aria-hidden="true"
            className="fixed inset-0 z-[95]"
            initial={{ backgroundColor: DARK_MAPLE, opacity: 1 }}
            animate={{
              backgroundColor: phase === "intro" ? DARK_MAPLE : CREAM,
              opacity: phase === "intro" ? 1 : 0,
            }}
            exit={{ opacity: 0 }}
            transition={{
              backgroundColor: { duration: 0.9, ease: [0.65, 0, 0.35, 1] },
              opacity: {
                duration: 0.7,
                ease: "easeOut",
                delay: phase === "settle" ? 0.4 : 0,
              },
            }}
          />
        )}
      </AnimatePresence>

      <Container className="lg:h-full">
        {/* One viewport frame on desktop: the grid fills the screen minus
            the fixed navbar, and the map is height-capped to match. */}
        <div className="grid grid-cols-1 gap-14 lg:h-full lg:grid-cols-[14rem_1fr] lg:items-center lg:gap-3 lg:pb-2 lg:pt-20">
          {/* Editorial headline block */}
          <div className="max-w-md">
            <motion.span
              initial={false}
              animate={{ opacity: settled ? 1 : 0, y: settled ? 0 : 14 }}
              transition={{ duration: 0.5, delay: 0.55 }}
              className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-primary"
            >
              <span className="h-px w-10 bg-primary" aria-hidden="true" />
              About me
            </motion.span>

            {/* The headline lives in a container that is fullscreen-centered
                during the intro and in normal column flow afterwards; the
                `layout` prop FLIPs it between the two positions. */}
            <div
              className={
                phase === "intro"
                  ? "fixed inset-0 z-[96] flex items-center justify-center px-6"
                  : "relative z-[96] mt-6"
              }
            >
              <motion.h1
                layout
                initial={reducedMotion ? false : { scale: 0.5, opacity: 0 }}
                animate={{
                  scale: 1,
                  opacity: 1,
                  color: phase === "intro" ? CREAM : INK,
                }}
                transition={{
                  layout: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
                  scale: { type: "spring", stiffness: 170, damping: 16, delay: 0.15 },
                  opacity: { duration: 0.35, delay: 0.15 },
                  color: { duration: 0.6 },
                }}
                className={`font-display tracking-tight ${
                  phase === "intro"
                    ? "text-center text-5xl leading-[1.05] sm:text-7xl"
                    : "text-5xl leading-[1.05] sm:text-6xl"
                }`}
              >
                More than code
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    backgroundColor: phase === "intro" ? GOLD : MAPLE,
                  }}
                  transition={{ duration: 0.6 }}
                  className="ml-2 inline-block h-3 w-3 sm:h-3.5 sm:w-3.5"
                />
              </motion.h1>
            </div>

            <motion.p
              initial={false}
              animate={{ opacity: settled ? 1 : 0, y: settled ? 0 : 14 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="mt-8 text-base leading-relaxed text-muted-foreground"
            >
              A curious mind driven by design thinking, problem solving and
              building impactful digital experiences.
            </motion.p>

            <motion.div
              initial={false}
              animate={{ opacity: settled ? 1 : 0, y: settled ? 0 : 14 }}
              transition={{ duration: 0.5, delay: 0.82 }}
            >
              <a
                href={siteConfig.resumeUrl}
                className="group mt-8 inline-flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-primary transition-colors hover:text-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                View resume
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1.5"
                >
                  &rarr;
                </span>
              </a>
            </motion.div>
          </div>

          {/* Desktop constellation */}
          <div className="hidden lg:flex lg:h-full lg:items-center lg:justify-center">
            <div
              ref={mapRef}
              className="relative w-full max-w-[calc((100vh-6.5rem)*4/3)]"
              style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}
            >
              {/* Dotted connectors + speckles */}
              <svg
                viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full text-primary"
                aria-hidden="true"
              >
                {mapOpen && (
                  <>
                    {/* Each dotted trace is revealed through a mask whose
                        solid stroke draws from the hub outward on the same
                        clock as its node's travel — the dots appear to be
                        laid down behind the moving node. */}
                    <defs>
                      {NODES.map((node, i) => (
                        <mask
                          key={node.id}
                          id={`trace-${node.id}`}
                          maskUnits="userSpaceOnUse"
                          x="0"
                          y="0"
                          width={MAP_W}
                          height={MAP_H}
                        >
                          {/* pathLength keyframes mirror the node's waypoint
                              times exactly (the fraction drawn at waypoint k
                              IS times[k]), so the line tip and the traveling
                              node stay in lockstep through every bend. */}
                          <motion.path
                            d={traceD(node)}
                            fill="none"
                            stroke="#fff"
                            strokeWidth="10"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={reducedMotion ? false : { pathLength: 0 }}
                            animate={{
                              pathLength: reducedMotion ? 1 : traceTimes(node),
                            }}
                            transition={{
                              duration: TRAVEL_S,
                              delay: flyDelay(i),
                              times: traceTimes(node),
                              ease: "easeInOut",
                            }}
                          />
                        </mask>
                      ))}
                    </defs>
                    {NODES.map((node) => (
                      <path
                        key={node.id}
                        d={traceD(node)}
                        mask={`url(#trace-${node.id})`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="0.1 9"
                        opacity={activeId === node.id ? 0.9 : 0.4}
                        className="transition-opacity duration-300"
                      />
                    ))}
                  </>
                )}
                {(phase === "hub" || mapOpen) && (
                  <motion.g
                    initial={reducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                  >
                    {SPECKLES.map(([sx, sy]) => (
                      <circle
                        key={`${sx}-${sy}`}
                        cx={sx}
                        cy={sy}
                        r="1.5"
                        fill="currentColor"
                        opacity="0.3"
                      />
                    ))}
                  </motion.g>
                )}
              </svg>

              {/* Central leaf hub — pops in asking for the click that
                  springs the map open */}
              <AnimatePresence>
                {(phase === "hub" || mapOpen) && (
                  <motion.div
                    className="absolute z-20"
                    style={{
                      left: `${(CENTER.x / MAP_W) * 100}%`,
                      top: `${(CENTER.y / MAP_H) * 100}%`,
                      x: "-50%",
                      y: "-50%",
                    }}
                    initial={reducedMotion ? false : { scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 16 }}
                  >
                    {/* Pulse ring, only while waiting for the click */}
                    {phase === "hub" && !reducedMotion && (
                      <motion.span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-full border-2 border-primary"
                        animate={{ scale: [1, 1.8], opacity: [0.55, 0] }}
                        transition={{
                          duration: 1.6,
                          repeat: Infinity,
                          ease: "easeOut",
                        }}
                      />
                    )}
                    <motion.button
                      type="button"
                      onClick={() => phase === "hub" && setPhase("open")}
                      whileHover={phase === "hub" ? { scale: 1.08 } : undefined}
                      whileTap={phase === "hub" ? { scale: 0.94 } : undefined}
                      aria-label="Open the map"
                      tabIndex={phase === "hub" ? 0 : -1}
                      className={`flex h-16 w-16 items-center justify-center rounded-full bg-primary shadow-[0_12px_30px_-10px_rgba(143,43,18,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                        mapOpen ? "pointer-events-none" : ""
                      }`}
                    >
                      <svg
                        viewBox="0 0 100 100"
                        className="h-9 w-9"
                        aria-hidden="true"
                      >
                        <path d={LEAF_PATH} fill="var(--primary-foreground)" />
                      </svg>
                    </motion.button>
                    <AnimatePresence>
                      {phase === "hub" && (
                        <motion.span
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.4, delay: 0.35 }}
                          className="pointer-events-none absolute left-1/2 top-full mt-4 -translate-x-1/2 whitespace-nowrap text-[11px] uppercase tracking-[0.3em] text-primary"
                        >
                          Click here
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Topic nodes — spring out of the hub when it's clicked.
                  Labels are placed per node so they clear the trace lines:
                  beside the icon by default, above/below the horizontal
                  runs for the right-edge nodes. */}
              {mapOpen &&
                NODES.map((node, i) => {
                  /* The node rides its own trace: keyframes through every
                     waypoint (as px offsets from its resting spot), paced
                     by segment length to match the mask draw. */
                  const wps = traceWaypoints(node);
                  const xs = wps.map((p) => (p.x - node.x) * unit);
                  const ys = wps.map((p) => (p.y - node.y) * unit);
                  const times = traceTimes(node);
                  const delay = flyDelay(i);

                  return (
                  <motion.div
                    key={node.id}
                    className="absolute h-12 w-12"
                    style={{
                      left: `calc(${(node.x / MAP_W) * 100}% - 24px)`,
                      top: `calc(${(node.y / MAP_H) * 100}% - 24px)`,
                    }}
                    initial={
                      reducedMotion
                        ? false
                        : { x: xs[0], y: ys[0], scale: 0.3, opacity: 0 }
                    }
                    animate={
                      reducedMotion
                        ? { x: 0, y: 0, scale: 1, opacity: 1 }
                        : { x: xs, y: ys, scale: 1, opacity: 1 }
                    }
                    transition={{
                      x: { duration: TRAVEL_S, delay, times, ease: "easeInOut" },
                      y: { duration: TRAVEL_S, delay, times, ease: "easeInOut" },
                      opacity: { duration: 0.25, delay },
                      scale: { duration: 0.6, delay, ease: "easeOut" },
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        activeId === node.id
                          ? setActiveId(null)
                          : openNode(node.id)
                      }
                      onMouseEnter={() => openNode(node.id)}
                      onMouseLeave={scheduleClose}
                      onFocus={() => openNode(node.id)}
                      onBlur={scheduleClose}
                      aria-expanded={activeId === node.id}
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                        activeId === node.id
                          ? "scale-110 border-primary bg-primary text-primary-foreground"
                          : flash
                            ? "border-primary/50 bg-primary/20 text-primary"
                            : "border-primary/40 bg-background text-primary hover:border-primary"
                      }`}
                    >
                      <NodeIcon name={node.icon} className="h-5 w-5" />
                      <span className="sr-only">{node.title}</span>
                    </button>
                    <span
                      className={`absolute block w-40 ${
                        (node.labelSide ?? "right") === "left"
                          ? "right-full mr-4 text-right"
                          : "left-full ml-4"
                      } ${
                        node.labelAlign === "above"
                          ? "bottom-1/2 mb-5"
                          : node.labelAlign === "below"
                            ? "top-1/2 mt-5"
                            : "top-1/2 -translate-y-1/2"
                      }`}
                    >
                      <span className="block text-base font-semibold text-foreground">
                        {node.title}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                        {node.desc}
                      </span>
                    </span>
                  </motion.div>
                  );
                })}

              {/* Detail card: one fixed slot for every node, in the quiet
                  band between the headline column and the constellation */}
              <AnimatePresence>
                {mapOpen && active && (
                  <div
                    key={active.id}
                    className="absolute -left-48 top-1/2 z-30 w-96 -translate-y-1/2"
                    onMouseEnter={() => openNode(active.id)}
                    onMouseLeave={scheduleClose}
                  >
                    <NodeCard node={active} onClose={() => setActiveId(null)} />
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Mobile: the same nodes as a tappable list, card opens inline */}
          <motion.div
            initial={false}
            animate={{ opacity: settled ? 1 : 0, y: settled ? 0 : 20 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex flex-col gap-2 lg:hidden"
          >
            {NODES.map((node) => (
              <div key={node.id} className="border-t border-foreground/25">
                <button
                  type="button"
                  onClick={() =>
                    setActiveId(activeId === node.id ? null : node.id)
                  }
                  aria-expanded={activeId === node.id}
                  className="flex w-full items-start gap-4 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                      activeId === node.id
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-primary/40 text-primary"
                    }`}
                  >
                    <NodeIcon name={node.icon} className="h-5 w-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-base font-semibold text-foreground">
                      {node.title}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                      {node.desc}
                    </span>
                  </span>
                </button>
                <AnimatePresence>
                  {activeId === node.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5">
                        <NodeCard
                          node={node}
                          onClose={() => setActiveId(null)}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
