"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import Container from "@/components/ui/Container";
import Reveal from "@/components/ui/Reveal";
import { getProjectsByDiscipline, siteConfig, type Project } from "@/lib/content";

/* The workbench spread: serif masthead with tagline and live folio counter,
   then two framed discipline panels side by side —

   Design & Art                    DevOps & Deployment
   ┌──────┬────────────┐           ┌────────────────┬───────┐
   │ sq   │ wide       │           │                │ small │
   ├──────┼────────────┤           │  big square    ├───────┤
   │ sq   │ wide       │           │                │ small │
   └──────┴────────────┘           └────────────────┴───────┘

   Interaction model (fine pointers): each card tilts a few degrees toward
   the cursor while its artwork drifts the opposite way for depth, a warm
   gold spotlight tracks the pointer, and print-style crop marks register
   at the corners. Hovering a card also flips the masthead folio counter
   to that card's number. All of it collapses to plain color transitions
   under prefers-reduced-motion. */

const ART = [
  "/images/workbench/orbit.png",
  "/images/workbench/lattice.png",
  "/images/workbench/wave.png",
  "/images/workbench/nucleus.png",
];

const TILT_SPRING = { stiffness: 180, damping: 22, mass: 0.6 };

/* Corner crop marks, print-registration style: each is an L drawn with two
   borders, easing outward into place on hover/focus. */
const CROP_MARKS = [
  "left-3 top-3 border-l border-t",
  "right-3 top-3 border-r border-t",
  "bottom-3 left-3 border-b border-l",
  "bottom-3 right-3 border-b border-r",
];

function WorkbenchCard({
  index,
  project,
  art,
  compact = false,
  className = "",
  imageClassName = "",
  onActiveChange,
}: {
  index: number;
  project: Project;
  art: string;
  /* Compact cards (the small squares) drop the summary and CTA copy so the
     title stays legible at narrow widths. */
  compact?: boolean;
  className?: string;
  imageClassName?: string;
  onActiveChange: (index: number | null) => void;
}) {
  const reducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  /* Normalized pointer position inside the card, -0.5..0.5 on both axes. */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const rotateX = useSpring(
    useTransform(my, [-0.5, 0.5], [3.5, -3.5]),
    TILT_SPRING
  );
  const rotateY = useSpring(
    useTransform(mx, [-0.5, 0.5], [-5, 5]),
    TILT_SPRING
  );
  /* Artwork counter-drifts against the tilt, which is what sells the depth. */
  const artX = useSpring(useTransform(mx, [-0.5, 0.5], [9, -9]), TILT_SPRING);
  const artY = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), TILT_SPRING);

  function onPointerMove(e: React.PointerEvent<HTMLAnchorElement>) {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mx.set(px - 0.5);
    my.set(py - 0.5);
    /* Spotlight center — inherited by the overlay div below. */
    e.currentTarget.style.setProperty("--spot-x", `${px * 100}%`);
    e.currentTarget.style.setProperty("--spot-y", `${py * 100}%`);
  }

  function onEnter() {
    setHovered(true);
    onActiveChange(index);
  }

  function onLeave() {
    setHovered(false);
    onActiveChange(null);
    mx.set(0);
    my.set(0);
  }

  return (
    <Link
      href={`/work/${project.slug}`}
      onPointerMove={onPointerMove}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
      className={`group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background ${className}`}
      style={{ perspective: 1100 }}
    >
      <motion.div
        style={reducedMotion ? undefined : { rotateX, rotateY }}
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-background-elevated transition-shadow duration-500 group-hover:shadow-[0_24px_60px_-30px_rgba(143,43,18,0.35)] ${
          compact ? "p-4 sm:p-6" : "p-5 sm:p-8"
        }`}
      >
        {/* Artwork bleeds past the card edge so the parallax drift never
            exposes a seam; text sits on its cream field above it. */}
        <motion.div
          className="absolute -inset-4"
          style={reducedMotion ? undefined : { x: artX, y: artY }}
          animate={{ scale: hovered && !reducedMotion ? 1.04 : 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image
            src={art}
            alt=""
            fill
            sizes="(max-width: 1024px) 60vw, 30vw"
            className={`object-cover ${imageClassName}`}
          />
        </motion.div>

        {/* Gold spotlight tracking the pointer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(320px circle at var(--spot-x, 50%) var(--spot-y, 50%), color-mix(in srgb, var(--gold) 30%, transparent), transparent 70%)",
            mixBlendMode: "soft-light",
          }}
        />

        {/* Crop marks registering at the corners */}
        {CROP_MARKS.map((pos) => (
          <span
            key={pos}
            aria-hidden="true"
            className={`pointer-events-none absolute h-4 w-4 scale-50 border-primary opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-70 group-focus-visible:scale-100 group-focus-visible:opacity-70 ${pos}`}
          />
        ))}

        <div className="relative flex max-w-xs flex-col gap-3">
          <span className="flex items-center gap-2 text-xs tracking-[0.35em] text-primary">
            <span
              aria-hidden="true"
              className="h-px w-0 bg-primary transition-all duration-500 group-hover:w-6"
            />
            0{index + 1}
          </span>
          <h3
            className={`font-semibold uppercase text-foreground transition-colors duration-300 group-hover:text-primary ${
              compact
                ? "text-xs tracking-[0.15em] sm:text-sm"
                : "text-sm tracking-[0.25em] sm:text-lg"
            }`}
          >
            {project.title}
          </h3>
          {!compact && (
            <p className="hidden text-sm leading-relaxed tracking-wide text-muted-foreground sm:block">
              {project.summary}
            </p>
          )}
        </div>

        <span
          className={`relative flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-primary ${
            compact ? "mt-4" : "mt-6"
          }`}
        >
          {!compact && "View project"}
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-300 group-hover:translate-x-1.5"
          >
            &rarr;
          </span>
        </span>
      </motion.div>
    </Link>
  );
}

function PanelHeading({ label }: { label: string }) {
  return (
    <h3 className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-primary">
      <span className="h-px w-10 bg-primary" aria-hidden="true" />
      {label}
    </h3>
  );
}

/* The colored cover over a panel. Sits on the frame with the panel's title;
   on hover (or keyboard focus inside the panel) it slides off — the main
   sheet first, a contrasting lining trailing behind it — and stays off for
   as long as the pointer remains in the panel. Hidden entirely on devices
   without hover, where the contents are simply visible. */
function PanelCurtain({
  title,
  meta,
  direction,
  sheet,
  lining,
}: {
  title: string;
  meta: string;
  direction: "left" | "right";
  sheet: string;
  lining: string;
}) {
  const out =
    direction === "left"
      ? "group-hover/panel:-translate-x-[102%] group-focus-within/panel:-translate-x-[102%]"
      : "group-hover/panel:translate-x-[102%] group-focus-within/panel:translate-x-[102%]";
  const hintArrow = direction === "left" ? "←" : "→";

  return (
    <>
      <div
        className={`absolute inset-0 z-20 flex flex-col justify-between p-6 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:none)]:hidden sm:p-8 ${out} ${sheet}`}
      >
        <div className="flex items-baseline justify-between gap-4 text-[11px] uppercase tracking-[0.3em] opacity-80">
          <span>{meta}</span>
          <span aria-hidden="true">{hintArrow}</span>
        </div>
        <h3 className="font-display text-3xl leading-[1.05] tracking-tight sm:text-4xl lg:text-5xl">
          {title}
        </h3>
        <span className="text-[11px] uppercase tracking-[0.3em] opacity-80">
          Hover to open
        </span>
      </div>
      <div
        aria-hidden="true"
        className={`absolute inset-0 z-10 transition-transform delay-100 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:none)]:hidden ${out} ${lining}`}
      />
    </>
  );
}

export default function Workbench() {
  const design = getProjectsByDiscipline("product-design").slice(0, 4);
  const devops = getProjectsByDiscipline("devops").slice(0, 3);
  const [active, setActive] = useState<number | null>(null);

  if (design.length < 4 || devops.length < 3) return null;

  const total = design.length + devops.length;
  const folio = active === null ? "··" : `0${active + 1}`;

  return (
    <section className="py-24">
      <Container>
        {/* Masthead: serif wordmark, tagline alongside, live folio counter
            right — it reads the card currently under the pointer. */}
        <Reveal>
          <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-4">
            <div className="flex flex-wrap items-start gap-x-8 gap-y-3">
              <h2 className="font-display text-5xl leading-none tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                Workbench
              </h2>
              <p className="max-w-[16rem] pt-2 text-[11px] uppercase leading-relaxed tracking-[0.25em] text-muted-foreground">
                {siteConfig.tagline}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="flex items-baseline gap-1.5 pt-2 text-sm tracking-[0.3em] text-primary"
            >
              <motion.span
                key={folio}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="inline-block min-w-[2ch] text-right"
              >
                {folio}
              </motion.span>
              / 0{total}
            </span>
          </div>
        </Reveal>

        {/* Two framed discipline panels: equal widths, and on desktop the
            DevOps frame stretches to exactly the Design frame's height —
            the big lead card absorbs the difference. */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-6">
          {/* Design & Art — two rows of [square, wide]. Column widths of
              2fr/3fr with aspect-square and aspect-[3/2] cards give both
              cells in a row the same height. */}
          <div className="flex flex-col">
            {/* Fallback label for touch devices, where the curtain is hidden */}
            <Reveal className="mb-4 [@media(hover:hover)]:hidden">
              <PanelHeading label="Design & Art" />
            </Reveal>
            <div className="group/panel relative grid flex-1 grid-cols-[2fr_3fr] gap-3 overflow-hidden rounded-3xl border-2 border-foreground/60 p-3 sm:gap-4 sm:p-4">
              <PanelCurtain
                title="Design & Art"
                meta={`01 · ${design.length} pieces`}
                direction="left"
                sheet="bg-primary-deep text-primary-foreground"
                lining="bg-gold"
              />
              <Reveal>
                <WorkbenchCard
                  index={0}
                  project={design[0]!}
                  art={ART[0]!}
                  compact
                  className="aspect-square w-full"
                  onActiveChange={setActive}
                />
              </Reveal>
              <Reveal delay={0.08}>
                <WorkbenchCard
                  index={1}
                  project={design[1]!}
                  art={ART[1]!}
                  className="aspect-[3/2] w-full"
                  imageClassName="object-right"
                  onActiveChange={setActive}
                />
              </Reveal>
              <Reveal delay={0.16}>
                <WorkbenchCard
                  index={2}
                  project={design[2]!}
                  art={ART[2]!}
                  compact
                  className="aspect-square w-full"
                  onActiveChange={setActive}
                />
              </Reveal>
              <Reveal delay={0.24}>
                <WorkbenchCard
                  index={3}
                  project={design[3]!}
                  art={ART[3]!}
                  className="aspect-[3/2] w-full"
                  imageClassName="object-right"
                  onActiveChange={setActive}
                />
              </Reveal>
            </div>
          </div>

          {/* DevOps & Deployment — big lead card, two compact cards stacked
              beside it splitting its height. Square on mobile; on desktop it
              gives up the aspect and fills the panel instead. */}
          <div className="flex flex-col">
            {/* Fallback label for touch devices, where the curtain is hidden */}
            <Reveal delay={0.1} className="mb-4 [@media(hover:hover)]:hidden">
              <PanelHeading label="DevOps & Deployment" />
            </Reveal>
            <div className="group/panel relative grid flex-1 grid-cols-[3fr_2fr] gap-3 overflow-hidden rounded-3xl border-2 border-foreground/60 p-3 sm:gap-4 sm:p-4">
              <PanelCurtain
                title="DevOps & Deployment"
                meta={`02 · ${devops.length} pieces`}
                direction="right"
                sheet="bg-foreground text-background"
                lining="bg-primary-deep"
              />
              <Reveal delay={0.1} className="lg:h-full">
                <WorkbenchCard
                  index={4}
                  project={devops[0]!}
                  art={ART[3]!}
                  className="aspect-square w-full lg:aspect-auto lg:h-full"
                  onActiveChange={setActive}
                />
              </Reveal>
              <div className="flex flex-col gap-3 sm:gap-4">
                <Reveal delay={0.18} className="flex-1">
                  <WorkbenchCard
                    index={5}
                    project={devops[1]!}
                    art={ART[0]!}
                    compact
                    className="h-full w-full"
                    imageClassName="object-left"
                    onActiveChange={setActive}
                  />
                </Reveal>
                <Reveal delay={0.26} className="flex-1">
                  <WorkbenchCard
                    index={6}
                    project={devops[2]!}
                    art={ART[2]!}
                    compact
                    className="h-full w-full"
                    imageClassName="object-left"
                    onActiveChange={setActive}
                  />
                </Reveal>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
