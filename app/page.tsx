import Container from "@/components/ui/Container";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import SkillsPreview from "@/components/sections/SkillsPreview";
import ProcessSection from "@/components/sections/ProcessSection";
import ContactCta from "@/components/sections/ContactCta";
import SectionHeading from "@/components/ui/SectionHeading";
import WorkGrid from "@/components/sections/WorkGrid";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";
import { projects } from "@/lib/content";

export default function Home() {
  const featuredProjects = projects.slice(0, 3);

  return (
    <>
      <Hero />
      <About />

      <section className="py-24">
        <Container>
          <Reveal>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading eyebrow="Selected work" title="Recent projects" />
              <Button href="/work" variant="secondary">
                View all work
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="mt-12">
              <WorkGrid projects={featuredProjects} />
            </div>
          </Reveal>
        </Container>
      </section>

      <SkillsPreview />
      <ProcessSection />
      <ContactCta />
    </>
  );
}
