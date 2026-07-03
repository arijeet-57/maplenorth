import Link from "next/link";
import { disciplines, Project } from "@/lib/content";

export default function ProjectCard({ project }: { project: Project }) {
  const disciplineLabel = disciplines.find(
    (d) => d.slug === project.discipline
  )?.label;

  return (
    <Link
      href={`/work/${project.slug}`}
      className="group flex flex-col gap-4 border-t border-foreground/25 pb-10 pt-6 transition-colors duration-300 hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs uppercase tracking-[0.2em] text-primary">
          {disciplineLabel}
        </span>
        <span className="text-xs text-muted-foreground">{project.year}</span>
      </div>

      <h3 className="font-display text-3xl font-semibold text-foreground transition-colors duration-300 group-hover:text-primary">
        {project.title}
        <span
          aria-hidden="true"
          className="ml-3 inline-block -translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
        >
          &rarr;
        </span>
      </h3>

      <p className="text-sm leading-relaxed text-muted-foreground">
        {project.summary}
      </p>

      <p className="mt-auto pt-2 text-xs tracking-wide text-muted-foreground">
        {project.tech.join(" · ")}
      </p>
    </Link>
  );
}
