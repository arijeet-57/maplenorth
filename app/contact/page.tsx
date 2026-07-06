import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";
import { socialLinks } from "@/lib/content";

export const metadata = {
  title: "Contact — maplenorth",
};

export default function ContactPage() {
  const email = socialLinks.find((link) => link.href.startsWith("mailto:"));

  return (
    <section className="py-24">
      <Container className="max-w-2xl">
        <SectionHeading
          eyebrow="Contact"
          title="Let's talk"
          description="Open to freelance work and full-time roles across game development, 3D, and software development. The fastest way to reach me is email."
        />

        <div className="mt-10 flex flex-wrap gap-4">
          {email && <Button href={email.href}>{email.href.replace("mailto:", "")}</Button>}
        </div>

        <div className="mt-12 border-t border-foreground/25 pt-8">
          <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
            Elsewhere
          </span>
          <ul className="mt-4 flex flex-col items-start gap-2">
            {socialLinks
              .filter((link) => !link.href.startsWith("mailto:"))
              .map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline text-sm text-foreground/80 transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
