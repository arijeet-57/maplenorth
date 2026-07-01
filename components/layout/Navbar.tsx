import Link from "next/link";
import Container from "@/components/ui/Container";
import { navLinks } from "@/lib/content";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 font-display text-xl font-semibold tracking-wide text-foreground"
        >
          <span
            data-leaf-mark
            className="inline-block h-6 w-6 rounded-full border border-primary/60"
            aria-hidden="true"
          />
          maplenorth
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </Container>
    </header>
  );
}
