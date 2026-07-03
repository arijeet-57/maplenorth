import Image from "next/image";
import Reveal from "@/components/ui/Reveal";
import FallingLeaves from "@/components/sections/FallingLeaves";
import { disciplines } from "@/lib/content";

/* Feathers the hero image's borders into the page background. Only the
   outer edges fade — the image itself stays at full opacity. */
const edgeFade = {
  maskImage:
    "linear-gradient(to right, transparent 0%, #000 12%, #000 88%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 14%, #000 84%, transparent 100%)",
  maskComposite: "intersect",
  WebkitMaskImage:
    "linear-gradient(to right, transparent 0%, #000 12%, #000 88%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 14%, #000 84%, transparent 100%)",
  WebkitMaskComposite: "source-in",
} as const;

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={edgeFade}
      >
        <Image
          src="/images/hero.jpeg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[70%_center]"
        />
      </div>

      <FallingLeaves />

      <div className="relative flex min-h-[92vh] flex-col justify-between px-6 pb-12 pt-40 sm:px-10 lg:px-14">
        <div className="max-w-4xl">
          <Reveal>
            <span className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-primary">
              <span className="h-px w-10 bg-primary" aria-hidden="true" />
              Creative development
            </span>
          </Reveal>
          <Reveal delay={0.12}>
            <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.05] text-foreground sm:text-6xl lg:text-8xl">
              Games, 3D, and software — built with the same care.
            </h1>
          </Reveal>
        </div>

        <Reveal delay={0.25}>
          <div className="flex flex-col gap-6 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">
              {disciplines.map((d, i) => (
                <li key={d.slug} className="flex items-center gap-3">
                  {i > 0 && <span aria-hidden="true">&middot;</span>}
                  {d.label}
                </li>
              ))}
            </ul>
            <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
              Scroll &darr;
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
