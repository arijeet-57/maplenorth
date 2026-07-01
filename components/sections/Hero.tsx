import Link from "next/link";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <Container className="flex min-h-[85vh] flex-col justify-center gap-8 py-24 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <span className="text-xs uppercase tracking-[0.3em] text-primary">
            Creative development
          </span>
          <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.05] text-foreground sm:text-6xl">
            Games, 3D, and software — built with the same care.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            I&apos;m a developer working across game development, 3D and
            creative coding, software engineering, and systems work. This is
            a record of that work — not a highlight reel of one discipline.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button href="/work">View the work</Button>
            <Button href="/contact" variant="secondary">
              Get in touch
            </Button>
          </div>
        </div>

        <div
          data-leaf-hero-slot
          className="flex h-64 w-64 shrink-0 items-center justify-center rounded-full border border-border/60 bg-background-elevated lg:h-96 lg:w-96"
          aria-hidden="true"
        >
          <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Leaf mark
          </span>
        </div>
      </Container>

      <Container className="pb-16">
        <Link
          href="#about"
          className="text-xs uppercase tracking-[0.3em] text-muted-foreground transition-colors hover:text-foreground"
        >
          Scroll to learn more
        </Link>
      </Container>
    </section>
  );
}
