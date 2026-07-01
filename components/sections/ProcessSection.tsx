import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";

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
    title: "Polish",
    description:
      "The last 10% — feel, edge cases, the details that separate finished from functional.",
  },
];

export default function ProcessSection() {
  return (
    <section className="border-b border-border/60 py-24">
      <Container>
        <SectionHeading eyebrow="Process" title="How I work" />

        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div key={step.number}>
              <span className="font-display text-3xl text-primary">
                {step.number}
              </span>
              <h3 className="mt-3 font-display text-xl font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
