import Link from "next/link";
import { disciplines, Project } from "@/lib/content";

export default function ProjectCard({ project }: { project: Project }) {
  const disciplineLabel = disciplines.find(
    (d) => d.slug === project.discipline
  )?.label;

  return (
    <Link
      href={`/work/${project.slug}`}
      className="group flex flex-col gap-4 rounded-2xl border border-border p-6 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs uppercase tracking-[0.2em] text-primary">
          {disciplineLabel}
        </span>
        <span className="text-xs text-muted-foreground">{project.year}</span>
      </div>

      <h3 className="font-display text-2xl font-semibold text-foreground group-hover:text-primary">
        {project.title}
      </h3>

      <p className="text-sm leading-relaxed text-muted-foreground">
        {project.summary}
      </p>

      <ul className="mt-auto flex flex-wrap gap-2 pt-2">
        {project.tech.map((tech) => (
          <li
            key={tech}
            className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
          >
            {tech}
          </li>
        ))}
      </ul>
    </Link>
  );
}
