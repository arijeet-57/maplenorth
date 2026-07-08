import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";

export default function About() {
  return (
    <section id="about" className="py-24">
      <Container className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
        <Reveal>
          <SectionHeading
            eyebrow="About"
            title="Designer up front, operator underneath."
            description="Product design and DevOps look like opposite ends of the stack, but they're the same job: notice friction, remove it. The 3D and art work here isn't a side lane — it's what product design looks like when the craft gets pushed."
          />
        </Reveal>

        <Reveal delay={0.15} className="max-w-md">
          <p className="text-base leading-relaxed text-muted-foreground">
            Short bio placeholder — replace with a real paragraph covering
            background, how product design and DevOps ended up as one
            practice, and what you&apos;re looking for next.
          </p>
          <div className="mt-6">
            <Button href="/about" variant="secondary">
              Read more
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
