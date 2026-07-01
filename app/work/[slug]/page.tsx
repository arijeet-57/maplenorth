import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { disciplines, getProjectBySlug, projects } from "@/lib/content";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  return { title: project ? `${project.title} — maplenorth` : "Not found" };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) notFound();

  const disciplineLabel = disciplines.find(
    (d) => d.slug === project.discipline
  )?.label;

  return (
    <section className="py-24">
      <Container className="max-w-3xl">
        <Link
          href="/work"
          className="text-xs uppercase tracking-[0.3em] text-muted-foreground transition-colors hover:text-foreground"
        >
          &larr; All work
        </Link>

        <div className="mt-6 flex items-center gap-4">
          <span className="text-xs uppercase tracking-[0.2em] text-primary">
            {disciplineLabel}
          </span>
          <span className="text-xs text-muted-foreground">{project.year}</span>
        </div>

        <h1 className="mt-4 font-display text-5xl font-semibold leading-tight text-foreground">
          {project.title}
        </h1>

        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          {project.description}
        </p>

        <dl className="mt-10 grid grid-cols-1 gap-6 border-y border-border/60 py-8 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Role
            </dt>
            <dd className="mt-2 text-sm text-foreground">{project.role}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Stack
            </dt>
            <dd className="mt-2 flex flex-wrap gap-2">
              {project.tech.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
                >
                  {tech}
                </span>
              ))}
            </dd>
          </div>
        </dl>

        <div className="mt-10 flex flex-wrap gap-4">
          {project.liveUrl && (
            <Button href={project.liveUrl}>View live</Button>
          )}
          {project.repoUrl && (
            <Button href={project.repoUrl} variant="secondary">
              View source
            </Button>
          )}
          {!project.liveUrl && !project.repoUrl && (
            <span className="text-sm text-muted-foreground">
              Links coming soon.
            </span>
          )}
        </div>
      </Container>
    </section>
  );
}
