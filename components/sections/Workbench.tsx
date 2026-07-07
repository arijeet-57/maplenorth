import Link from "next/link";
import Image from "next/image";
import Container from "@/components/ui/Container";
import Reveal from "@/components/ui/Reveal";
import { projects, siteConfig } from "@/lib/content";

/* The workbench spread, laid out after references/workbench/workbench.png:
   a serif masthead with tagline and folio counter, then a bento grid of
   four artwork cards — one tall on the left, two stacked on the right,
   one full-width strip below. Copy comes from the site's project data. */

const ART = [
  "/images/workbench/orbit.png",
  "/images/workbench/lattice.png",
  "/images/workbench/wave.png",
  "/images/workbench/nucleus.png",
];

function WorkbenchCard({
  index,
  slug,
  title,
  summary,
  art,
  className = "",
  imageClassName = "",
}: {
  index: number;
  slug: string;
  title: string;
  summary: string;
  art: string;
  className?: string;
  imageClassName?: string;
}) {
  return (
    <Link
      href={`/work/${slug}`}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-background-elevated p-8 transition-shadow duration-500 hover:shadow-[0_24px_60px_-30px_rgba(143,43,18,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background sm:p-10 ${className}`}
    >
      {/* Artwork fills the card; text sits on its cream field */}
      <Image
        src={art}
        alt=""
        fill
        sizes="(max-width: 1024px) 100vw, 50vw"
        className={`object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${imageClassName}`}
      />

      <div className="relative flex max-w-xs flex-col gap-4">
        <span className="text-xs tracking-[0.35em] text-primary">
          0{index + 1}
        </span>
        <h3 className="text-base font-semibold uppercase tracking-[0.25em] text-foreground transition-colors duration-300 group-hover:text-primary sm:text-lg">
          {title}
        </h3>
        <p className="text-sm leading-relaxed tracking-wide text-muted-foreground">
          {summary}
        </p>
      </div>

      <span className="relative mt-10 flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-primary">
        View project
        <span
          aria-hidden="true"
          className="inline-block transition-transform duration-300 group-hover:translate-x-1.5"
        >
          &rarr;
        </span>
      </span>
    </Link>
  );
}

export default function Workbench() {
  const featured = projects.slice(0, 4);
  const [first, second, third, fourth] = featured;

  if (!first || !second || !third || !fourth) return null;

  return (
    <section className="py-24">
      <Container>
        {/* Masthead: serif wordmark, tagline alongside, folio counter right */}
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
            <span className="pt-2 text-sm tracking-[0.3em] text-primary">
              / 0{featured.length}
            </span>
          </div>
        </Reveal>

        {/* Bento grid: tall lead card, two stacked cards, full-width strip */}
        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-2 lg:grid-rows-[repeat(2,minmax(0,1fr))]">
          <Reveal className="lg:row-span-2">
            <WorkbenchCard
              index={0}
              slug={first.slug}
              title={first.title}
              summary={first.summary}
              art={ART[0]!}
              className="aspect-square h-full w-full"
            />
          </Reveal>
          <Reveal delay={0.1}>
            <WorkbenchCard
              index={1}
              slug={second.slug}
              title={second.title}
              summary={second.summary}
              art={ART[1]!}
              className="aspect-[3/2] h-full w-full lg:aspect-auto lg:min-h-[19rem]"
              imageClassName="object-right"
            />
          </Reveal>
          <Reveal delay={0.18}>
            <WorkbenchCard
              index={2}
              slug={third.slug}
              title={third.title}
              summary={third.summary}
              art={ART[2]!}
              className="aspect-[3/2] h-full w-full lg:aspect-auto lg:min-h-[19rem]"
              imageClassName="object-right"
            />
          </Reveal>
          <Reveal delay={0.26} className="lg:col-span-2">
            <WorkbenchCard
              index={3}
              slug={fourth.slug}
              title={fourth.title}
              summary={fourth.summary}
              art={ART[3]!}
              className="aspect-[3/2] w-full sm:aspect-[2.4/1] lg:aspect-[3.6/1]"
            />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
