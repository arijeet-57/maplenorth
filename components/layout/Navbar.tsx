import Link from "next/link";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { navLinks } from "@/lib/content";

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav
        aria-label="Primary"
        className="flex h-20 w-full items-center justify-between px-6 sm:px-10 lg:px-14"
      >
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

        <ul className="flex items-center gap-8">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <ThemeToggle />
          </li>
        </ul>
      </nav>
    </header>
  );
}
