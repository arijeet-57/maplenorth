import Link from "next/link";
import Container from "@/components/ui/Container";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { navLinks } from "@/lib/content";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-background/90 backdrop-blur">
      <Container className="flex h-20 items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-3 font-display text-xl font-semibold tracking-wide text-foreground"
        >
          <span
            data-leaf-mark
            className="neu-raised-sm inline-block h-9 w-9 rounded-full"
            aria-hidden="true"
          />
          maplenorth
        </Link>

        <div className="flex items-center gap-8">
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

          <ThemeToggle />
        </div>
      </Container>
    </header>
  );
}
