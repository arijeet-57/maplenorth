# maplenorth — Project Development Plan

A dark-themed portfolio and multi-discipline showcase, built around a single
strong identity mark (a maple leaf) instead of generic SaaS visual language.
The site spans several skill domains — game development, 3D/creative coding,
software/web development, and engineering — rather than a single-track dev
portfolio, so the work grid needs to read as one coherent body of work across
disciplines, not four disconnected mini-sites.

## 1. Brand & creative direction

| Decision | Choice | Why |
| --- | --- | --- |
| Theme | Dark-first (no light mode toggle in v1) | Matches "showcase" tone, makes accent color and motion pop |
| Identity mark | A single custom maple leaf mark (SVG, hand-drawn/vector, not an emoji or icon-font glyph) | Recurring motif: logo, cursor accent, section dividers, loading state, favicon |
| Brand color | Maple red (`~ hsl(355 70% 48%)`) as the *only* accent, against near-black background and off-white text | Avoids the purple→blue gradient AI tell; one strong color reads more premium than a gradient |
| Typography | One display serif or slab for headings (leaf/nature-adjacent, e.g. Fraunces or Newsreader), one clean sans for body (e.g. Inter or Geist) | Contrast between display and body signals intentional type system, not framework defaults |
| Layout | Asymmetric hero (large leaf mark right-aligned or as background watermark, text left-aligned), alternating section alignment | Centered-everything is a known AI tell |
| Motion identity | The leaf "falls," rotates, and settles on load and on section transitions; scroll progress subtly rotates/parallaxes the leaf mark (used once, with restraint, not as global parallax) | Gives the site one memorable signature animation instead of generic fade-ins everywhere |

## 2. Tech stack

- **Framework:** Next.js 14+ (App Router, TypeScript)
- **Styling:** Tailwind CSS with a token-based config (colors/spacing/radius/type scale — no hardcoded hex or px in components)
- **Animation:**
  - **Framer Motion** — component-level motion: entrances, hover/tap states, page/section transitions, staggered reveals on grids (projects, skills)
  - **GSAP + ScrollTrigger** — the signature maple-leaf animation, scroll-scrubbed timelines, and any SVG path/morph work that Framer Motion doesn't cover well
  - Rule of thumb going in: Framer Motion owns React component state-driven motion; GSAP owns the scroll-timeline and SVG choreography for the leaf. Avoid running both libraries on the same element.
- **Components:** shadcn/ui primitives (button, card, input) re-tokenized to the brand, supplemented with hand-picked 21st.dev components for hero/nav/footer patterns, then re-copy and re-animate to fit
- **Deployment:** Vercel (or static export if no server features are needed)
- **Fonts:** next/font (Google Fonts, self-hosted — no runtime FOUT)

## 3. Information architecture / sections

1. **Nav** — logo mark (leaf) + name, links to sections, resume/contact CTA. Sticky, background blurs on scroll.
2. **Hero** — name, one-line positioning statement, leaf mark as the dominant visual (large, animated on load), primary CTA (View Work) + secondary (Contact/Resume).
3. **About** — short bio, focused on "creative development" angle — what that means concretely (motion, interaction design, front-end craft), not a generic paragraph.
4. **Skills / Toolkit** — grouped by discipline rather than one flat list:
   - **Game Development** — engines/tools (e.g. Unity, Unreal, Godot), gameplay systems, tooling
   - **3D & Creative Coding** — modeling/DCC tools (Blender, Maya), shaders, WebGL/Three.js, generative work
   - **Software Development** — languages, frameworks, frontend/backend stack
   - **Engineering** — systems, pipelines, architecture, infra, whatever "engineering" means concretely for you (embedded? tooling? build systems?)
   Avoid the "3 identical icon cards" pattern — use a denser grid, tag-cloud styling, or per-discipline weight/emphasis differences instead.
5. **Selected Work** — a filterable/categorized project grid spanning the disciplines above, each entry with: title, discipline tag(s), one-line outcome-focused description, tech tags, link, and a distinct visual treatment per project (not identical cards). Game/3D projects favor video clips or interactive/GIF previews over static screenshots where possible. A lightweight category filter (All / Game Dev / 3D / Development / Engineering) keeps the grid navigable as it grows instead of becoming a long undifferentiated list.
6. **Process / Approach** (optional but recommended for "creative development" positioning) — a short section on how you work (concept → prototype → build → polish), reinforces the craft narrative.
7. **Contact / Footer** — direct contact method(s), social/GitHub/LinkedIn, small leaf mark reprise, copyright.

## 4. Build phases

### Phase 0 — Foundation (this step)
- [x] Project development plan (this document)
- [x] README.md
- [ ] Confirm real content inputs needed from you: name/handle, bio, real project list + links/screenshots, contact method, resume (yes/no)

### Phase 1 — Scaffold
- Init Next.js + TypeScript + Tailwind project
- Wire dark-mode-only token set (background/foreground/primary/secondary/muted/border/ring) in `globals.css` + `tailwind.config.ts`
- Install Framer Motion + GSAP (`gsap`, `@gsap/react` for `useGSAP`)
- Set up fonts (display + sans) via `next/font`
- Build base primitives: `Button`, `Card`, `Container`, `SectionHeading`

### Phase 2 — Identity mark
- Produce/vectorize the maple leaf SVG (single path, optimized, no unnecessary nodes)
- Build reusable `<MapleLeaf />` component accepting size/color/animation props
- Prototype the signature GSAP timeline: entrance (fall + rotate + settle) and scroll-scrub variant

### Phase 3 — Sections
- Build Nav, Hero, About, Skills, Work grid, Process, Footer in order
- Apply Framer Motion: staggered reveals on Skills/Work grids, hover states on project cards, nav scroll-state transition
- Apply GSAP: hero leaf entrance, scroll-linked leaf motion tying sections together

### Phase 4 — Content pass
- Replace all placeholder copy with real content (no lorem ipsum, no "Your Title Here")
- Real project screenshots/clips, real links
- Write actual bio and process copy in your voice

### Phase 5 — Polish & QA
- Responsive check at 375 / 768 / 1280+ 
- Focus-visible states on all interactive elements, alt text on all images
- Reduce-motion support (`prefers-reduced-motion`) for both Framer Motion and GSAP timelines
- Lighthouse pass (performance/accessibility/SEO), image optimization, font loading check
- Cross-browser check (Chrome/Firefox/Safari)

### Phase 6 — Deploy
- Deploy to Vercel, connect domain (if applicable)
- Set up basic analytics (optional) and OpenGraph/meta tags for link previews

## 5. Definition of done (per component)

Every shipped component must:
- Reference design tokens only — no hardcoded hex/pixel values
- Be mobile-first responsive across three breakpoints
- Include at least one intentional motion moment (Framer Motion or GSAP)
- Have real, specific copy — never placeholder text
- Have visible hover/focus/active/disabled states where interactive
- Pass the gut check: *would this embarrass you if a hiring manager screenshotted it?*

## 6. Open questions to resolve before Phase 1

- Real name / handle to display
- Do you have an existing maple leaf mark/logo, or should one be designed from scratch as an SVG?
- Which disciplines to feature and in what proportion (game dev / 3D / development / engineering — any others, e.g. AI/ML, embedded, VFX?)
- List of real projects per discipline (with links/repos/screenshots or video clips — game/3D work especially benefits from clips over stills)
- Preferred contact method(s) shown on-site
- Resume: hosted as PDF link, or skip entirely?
