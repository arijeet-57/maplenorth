"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LeafMark from "@/components/ui/LeafMark";
import { navLinks } from "@/lib/content";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-border bg-background/85 backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <nav
        aria-label="Primary"
        className={`flex w-full items-center justify-between px-6 transition-all duration-300 sm:px-10 lg:px-14 ${
          scrolled ? "h-16" : "h-20"
        }`}
      >
        <Link
          href="/"
          className="flex items-center gap-3 font-display text-xl font-semibold tracking-wide text-foreground"
        >
          <LeafMark className="h-8 w-8 transition-transform duration-500 hover:rotate-[20deg]" />
          MapleNorth
        </Link>

        <ul className="flex items-center gap-8">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                data-active={pathname.startsWith(link.href)}
                className="group relative block px-3 py-1.5 text-xs uppercase tracking-[0.2em] text-muted-foreground transition-colors duration-300 hover:text-foreground data-[active=true]:text-foreground after:absolute after:-bottom-1 after:left-1/2 after:h-1 after:w-1 after:-translate-x-1/2 after:rounded-full after:bg-primary after:opacity-0 after:transition-opacity data-[active=true]:after:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span className="sr-only">{link.label}</span>
                <span aria-hidden="true">
                  {link.label.split("").map((char, i) => (
                    <span
                      key={i}
                      className="inline-block transition-all duration-300 ease-out group-hover:-translate-y-[3px] group-hover:text-primary"
                      style={{ transitionDelay: `${i * 30}ms` }}
                    >
                      {char === " " ? " " : char}
                    </span>
                  ))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
