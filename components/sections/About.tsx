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
            title="One developer, four disciplines."
            description="Most portfolios pick a lane. Mine doesn't, because the work doesn't either — a rendering bug in a game engine and a flaky CI pipeline get solved with the same instinct for finding the actual cause."
          />
        </Reveal>

        <Reveal delay={0.15} className="max-w-md">
          <p className="text-base leading-relaxed text-muted-foreground">
            Short bio placeholder — replace with a real paragraph covering
            background, what &quot;creative development&quot; means in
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
