import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

/* Two disciplines, three columns: product design gets two — its core
   practice and its 3D/art/motion craft — DevOps gets the third. */
const skillGroups = [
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

export default function SkillsPreview() {
  return (
    <section className="py-24">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Toolkit" title="What I work with" />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((group, i) => (
            <Reveal key={group.label} delay={i * 0.08}>
              <div className="group border-t border-foreground/25 pt-5 transition-colors duration-300 hover:border-primary">
                <h3 className="font-display text-xl font-semibold text-foreground transition-colors duration-300 group-hover:text-primary">
                  {group.label}
                </h3>
                <ul className="mt-4 flex flex-col gap-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="text-sm text-muted-foreground transition-all duration-200 hover:translate-x-1 hover:text-foreground"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
