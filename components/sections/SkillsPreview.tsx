import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";

const skillGroups = [
  {
    label: "Game Development",
    items: ["Unity", "Godot", "C#", "Gameplay systems", "Level design"],
  },
  {
    label: "3D & Creative Coding",
    items: ["Three.js", "WebGL", "Blender", "Shaders", "Procedural generation"],
  },
  {
    label: "Software Development",
    items: ["TypeScript", "Next.js", "React", "PostgreSQL", "Node.js"],
  },
  {
    label: "Engineering",
    items: ["CI/CD", "Docker", "Terraform", "Systems design", "Observability"],
  },
];

export default function SkillsPreview() {
  return (
    <section className="py-24">
      <Container>
        <SectionHeading eyebrow="Toolkit" title="What I work with" />

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {skillGroups.map((group) => (
            <div key={group.label} className="neu-raised rounded-2xl p-6">
              <h3 className="font-display text-xl font-semibold text-foreground">
                {group.label}
              </h3>
              <ul className="mt-4 flex flex-col gap-2">
                {group.items.map((item) => (
                  <li key={item} className="text-sm text-muted-foreground">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
