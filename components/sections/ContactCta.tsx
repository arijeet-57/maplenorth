import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";

export default function ContactCta() {
  return (
    <section className="py-24">
      <Container className="flex flex-col items-start gap-6">
        <h2 className="font-display text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
          Have something worth building?
        </h2>
        <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
          I&apos;m open to freelance work and full-time roles across game
          development, 3D, and software engineering.
        </p>
        <Button href="/contact">Get in touch</Button>
      </Container>
    </section>
  );
}
