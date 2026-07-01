# maplenorth

A dark-themed personal portfolio and multi-discipline showcase — game
development, 3D/creative coding, software development, and engineering — built
around a maple leaf as the core identity mark. Designed to demonstrate craft
and motion work across disciplines, not just list projects.

See [`PROJECT_PLAN.md`](./PROJECT_PLAN.md) for the full design direction, phased
build plan, and open questions before implementation starts.

## Stack

- **Next.js** (App Router, TypeScript)
- **Tailwind CSS** — token-based theme (dark only)
- **Framer Motion** — component-level motion, staggered reveals, hover/tap states
- **GSAP + ScrollTrigger** — signature leaf animation, scroll-scrubbed timelines
- **shadcn/ui** + selected **21st.dev** components as a starting point, re-tokenized to brand

## Design principles

- One accent color (maple red), near-black background, off-white text — no gradients
- Asymmetric layouts — not everything centered
- One signature motion moment (the leaf), not animation on every element
- Real content only — no placeholder copy or stock imagery in the final build

## Status

Foundation stage — plan and structure defined, implementation not yet started.
See "Open questions" in `PROJECT_PLAN.md` for the inputs needed before Phase 1
(scaffolding) begins.

## Getting started

_Not yet scaffolded._ Once Phase 1 starts, this section will include:

```bash
npm install
npm run dev
```

## Project structure (planned)

```
app/                  # Next.js App Router pages
components/
  ui/                 # Design system primitives (button, card, container, input)
  sections/           # Hero, About, Skills, Work, Process, Footer
  leaf/               # Maple leaf SVG + GSAP animation component
lib/                  # Utilities, constants (tokens, content data)
public/               # Static assets, images, favicon
```
