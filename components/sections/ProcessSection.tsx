import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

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
    <section className="py-24">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Process" title="How I work" />
        </Reveal>

        <div className="mt-12">
          {steps.map((step, i) => (
            <Reveal key={step.number} delay={i * 0.06}>
              <div className="group grid grid-cols-1 gap-2 border-t border-foreground/25 py-8 transition-colors duration-300 hover:border-primary sm:grid-cols-[8rem_16rem_1fr] sm:gap-8">
                <span className="font-display text-5xl font-semibold text-foreground/15 transition-colors duration-300 group-hover:text-primary">
                  {step.number}
                </span>
                <h3 className="font-display text-2xl font-semibold text-foreground sm:self-center">
                  {step.title}
                </h3>
                <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:self-center">
                  {step.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
