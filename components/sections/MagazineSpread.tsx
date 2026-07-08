import Link from "next/link";
import Container from "@/components/ui/Container";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import { disciplines, projects, type DisciplineSlug } from "@/lib/content";

const steps = [
  {
    number: "01",
    title: "Concept",
    description:
      "Start from the constraint, not the tool — what has to be true for this to work at all.",
  },
  {
    number: "02",
    title: "Prototype",
    description:
      "Build the smallest version that proves or disproves the concept, fast and disposable.",
  },
  {
    number: "03",
    title: "Build",
    description:
      "Once the prototype holds up, rebuild it properly — structure, tests, the parts that don't show.",
  },
  {
    number: "04",
    title: "Operate",
    description:
      "Shipping isn't done — watch it run, measure what users feel, and keep it healthy.",
  },
];

const toolkit = [
  {
    label: "Product Design",
    items: [
      "User research",
      "Interaction design",
      "Design systems",
      "Prototyping",
      "Figma",
    ],
  },
  {
    label: "3D, Art & Motion",
    items: ["Blender", "Three.js", "Shaders", "Motion design", "Illustration"],
  },
  {
    label: "DevOps",
    items: ["CI/CD", "Docker", "Kubernetes", "Terraform", "Observability"],
  },
];

function disciplineLabel(slug: DisciplineSlug) {
  return disciplines.find((d) => d.slug === slug)?.label ?? slug;
}

function ArticleKicker({
  label,
  year,
}: {
  label: string;
  year: number;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-xs uppercase tracking-[0.2em] text-primary">
        {label}
      </span>
      <span className="text-xs text-muted-foreground">{year}</span>
    </div>
  );
}

export default function MagazineSpread() {
  const [lead, ...rest] = projects.slice(0, 3);
  const secondary = rest;

  if (!lead) return null;

  return (
    <section className="py-24">
      <Container>
        {/* Masthead — issue line between heavy rules, like a journal folio */}
        <Reveal>
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-y-2 border-foreground/60 py-3">
            <span className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-primary">
              <span className="h-px w-10 bg-primary" aria-hidden="true" />
              The workbench
            </span>
            <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
              Vol. 01 &middot; Selected work &mdash; Process &mdash; Toolkit
            </span>
          </div>
        </Reveal>

        {/* Spread body — three ruled columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Lead feature */}
          <Reveal className="border-b border-foreground/25 lg:col-span-6 lg:border-b-0 lg:border-r lg:pr-10">
            <article className="flex h-full flex-col gap-5 py-10">
              <ArticleKicker
                label={disciplineLabel(lead.discipline)}
                year={lead.year}
              />
              <Link
                href={`/work/${lead.slug}`}
                className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                <h3 className="font-display text-3xl font-semibold leading-[1.1] text-foreground transition-colors duration-300 group-hover:text-primary sm:text-4xl">
                  {lead.title}
                  <span
                    aria-hidden="true"
                    className="ml-4 inline-block -translate-x-2 text-2xl opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                  >
                    &rarr;
                  </span>
                </h3>
              </Link>
              <p className="text-lg leading-relaxed text-muted-foreground first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-5xl first-letter:font-semibold first-letter:leading-[0.8] first-letter:text-primary">
                {lead.summary} {lead.description}
              </p>
              <p className="mt-auto border-t border-foreground/25 pt-4 text-xs tracking-wide text-muted-foreground">
                {lead.tech.join(" · ")} &middot; {lead.role}
              </p>
            </article>
          </Reveal>

          {/* Secondary features */}
          <div className="flex flex-col border-b border-foreground/25 lg:col-span-3 lg:border-b-0 lg:border-r lg:px-10">
            {secondary.map((project, i) => (
              <Reveal
                key={project.slug}
                delay={0.1 + i * 0.08}
                className={
                  i > 0 ? "border-t border-foreground/25" : undefined
                }
              >
                <article className="flex flex-col gap-4 py-10">
                  <ArticleKicker
                    label={disciplineLabel(project.discipline)}
                    year={project.year}
                  />
                  <Link
                    href={`/work/${project.slug}`}
                    className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                  >
                    <h3 className="font-display text-2xl font-semibold text-foreground transition-colors duration-300 group-hover:text-primary">
                      {project.title}
                      <span
                        aria-hidden="true"
                        className="ml-3 inline-block -translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                      >
                        &rarr;
                      </span>
                    </h3>
                  </Link>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {project.summary}
                  </p>
                  <p className="text-xs tracking-wide text-muted-foreground">
                    {project.tech.join(" · ")}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>

          {/* Process sidebar — a numbered index column */}
          <Reveal delay={0.2} className="lg:col-span-3 lg:pl-10">
            <aside className="flex h-full flex-col py-10">
              <h3 className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-primary">
                <span className="h-px w-10 bg-primary" aria-hidden="true" />
                How I work
              </h3>
              <ol className="mt-6 flex flex-col">
                {steps.map((step, i) => (
                  <li
                    key={step.number}
                    className={`group py-5 ${
                      i > 0 ? "border-t border-foreground/25" : ""
                    }`}
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-display text-3xl font-semibold text-foreground/15 transition-colors duration-300 group-hover:text-primary">
                        {step.number}
                      </span>
                      <h4 className="font-display text-xl font-semibold text-foreground">
                        {step.title}
                      </h4>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </li>
                ))}
              </ol>
            </aside>
          </Reveal>
        </div>

        {/* Toolkit index strip */}
        <Reveal delay={0.1}>
          <div className="border-t-2 border-foreground/60 pt-8">
            <div className="grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-3">
              {toolkit.map((group) => (
                <div key={group.label}>
                  <h4 className="text-xs uppercase tracking-[0.25em] text-primary">
                    {group.label}
                  </h4>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {group.items.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Folio foot — continue to the archive */}
        <Reveal delay={0.15}>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-foreground/25 pt-8">
            <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
              Continued in the full archive
            </span>
            <Button href="/work" variant="secondary">
              View all work
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
