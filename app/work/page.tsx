import Link from "next/link";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import WorkGrid from "@/components/sections/WorkGrid";
import {
  disciplines,
  projects,
  type DisciplineSlug,
} from "@/lib/content";

export const metadata = {
  title: "Work — maplenorth",
};

function isDisciplineSlug(value: string | undefined): value is DisciplineSlug {
  return disciplines.some((d) => d.slug === value);
}

export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ discipline?: string }>;
}) {
  const { discipline } = await searchParams;
  const activeDiscipline = isDisciplineSlug(discipline) ? discipline : undefined;

  const filteredProjects = activeDiscipline
    ? projects.filter((project) => project.discipline === activeDiscipline)
    : projects;

  const filters = [{ slug: undefined, label: "All" }, ...disciplines];

  return (
    <section className="py-24">
      <Container>
        <SectionHeading
          eyebrow="Work"
          title="Selected projects"
          description="Spanning game development, 3D and creative coding, software development, and engineering."
        />

        <nav
          aria-label="Filter by discipline"
          className="mt-10 flex flex-wrap gap-3"
        >
          {filters.map((filter) => {
            const isActive = filter.slug === activeDiscipline;
            const href = filter.slug ? `/work?discipline=${filter.slug}` : "/work";

            return (
              <Link
                key={filter.label}
                href={href}
                className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                  isActive
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {filter.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-12">
          <WorkGrid projects={filteredProjects} />
        </div>
      </Container>
    </section>
  );
}
