import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";

export default function ContactCta() {
  return (
    <section className="py-32">
      <Container>
        <Reveal>
          <div className="border-t border-foreground/25 pt-16">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
              <h2 className="max-w-2xl font-display text-4xl font-semibold leading-tight text-foreground sm:text-6xl">
                Have something worth building?
              </h2>
              <div className="flex max-w-xl flex-col items-start gap-6 lg:items-end lg:text-right">
                <p className="text-lg leading-relaxed text-muted-foreground">
                  I&apos;m open to freelance work and full-time roles across
                  game development, 3D, and software engineering.
                </p>
                <Button href="/contact">Get in touch</Button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
