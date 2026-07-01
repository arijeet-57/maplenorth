import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import SkillsPreview from "@/components/sections/SkillsPreview";
import Button from "@/components/ui/Button";

export const metadata = {
  title: "About — maplenorth",
};

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-border/60 py-24">
        <Container className="max-w-3xl">
          <SectionHeading eyebrow="About" title="About me" />

          <div className="mt-8 flex flex-col gap-6 text-lg leading-relaxed text-muted-foreground">
            <p>
              Placeholder bio — replace with a real first-person paragraph:
              background, how you got into development, and what draws you
              across game dev, 3D, and software engineering rather than
              picking one lane.
            </p>
            <p>
              Placeholder — a second paragraph on what &quot;creative
              development&quot; means in practice for you, and what kind of
              work or role you&apos;re looking for next.
            </p>
          </div>

          <div className="mt-10">
            <Button href="/contact" variant="secondary">
              Get in touch
            </Button>
          </div>
        </Container>
      </section>

      <SkillsPreview />
    </>
  );
}
