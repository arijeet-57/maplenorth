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
          description="Product design case studies — including the 3D and art craft — alongside DevOps and infrastructure work."
        />

        <nav
          aria-label="Filter by discipline"
          className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-b border-border"
        >
          {filters.map((filter) => {
            const isActive = filter.slug === activeDiscipline;
            const href = filter.slug ? `/work?discipline=${filter.slug}` : "/work";

            return (
              <Link
                key={filter.label}
                href={href}
                className={`-mb-px border-b-2 pb-3 text-sm transition-colors ${
                  isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:border-foreground/30 hover:text-foreground"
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
