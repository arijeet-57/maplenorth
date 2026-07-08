// Placeholder content for the wireframe stage. Every project below is a
// stand-in — swap in real work, links, and copy before launch.

export const siteConfig = {
  name: "MapleNorth",
  tagline: "Product design and DevOps, practiced as one craft.",
  description:
    "Portfolio of a product designer and DevOps engineer — interface craft, 3D and art, and the infrastructure that ships it.",
  /* Drop the real resume at public/resume.pdf, or point this elsewhere. */
  resumeUrl: "/resume.pdf",
};

export const navLinks = [
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const socialLinks = [
  { label: "GitHub", href: "https://github.com/" },
  { label: "LinkedIn", href: "https://linkedin.com/" },
  { label: "Email", href: "mailto:hello@maplenorth.dev" },
];

/* Two lanes only. 3D, art, and motion work is part of the product design
   practice, not a discipline of its own. */
export type DisciplineSlug = "product-design" | "devops";

export const disciplines: { slug: DisciplineSlug; label: string }[] = [
  { slug: "product-design", label: "Product Design" },
  { slug: "devops", label: "DevOps" },
];

export type Project = {
  slug: string;
  title: string;
  discipline: DisciplineSlug;
  year: number;
  summary: string;
  description: string;
  tech: string[];
  role: string;
  liveUrl?: string;
  repoUrl?: string;
};

export const projects: Project[] = [
  {
    slug: "north-ledger",
    title: "North Ledger",
    discipline: "product-design",
    year: 2025,
    summary:
      "End-to-end product design for a shared household budgeting app — research, flows, and a shipped design system.",
    description:
      "North Ledger started with interviews across a dozen households splitting expenses on uneven incomes. The design work covers the full arc: journey mapping, fairness-first splitting flows, a tokenized design system, and high-fidelity prototypes the build was implemented from.",
    tech: ["Figma", "Design tokens", "Prototyping", "User research"],
    role: "Product designer — research, flows, design system",
  },
  {
    slug: "relay",
    title: "Relay",
    discipline: "devops",
    year: 2025,
    summary:
      "A CI/CD overhaul that cut median build times from 24 minutes to 6.",
    description:
      "Relay rebuilt a team's delivery pipeline end to end: migration to self-hosted runners, layered Docker build caching, and ephemeral preview environments spun up per pull request — so every branch gets a live URL and nothing merges unseen.",
    tech: ["GitHub Actions", "Docker", "Terraform", "AWS"],
    role: "DevOps engineer — pipeline design, infrastructure",
  },
  {
    slug: "canopy",
    title: "Canopy",
    discipline: "product-design",
    year: 2025,
    summary:
      "A generative low-poly forest renderer exploring procedural placement rules.",
    description:
      "Canopy generates forest scenes from a small rule set — slope, moisture, and light exposure — rendered in real time with instanced meshes. A 3D craft piece from the design side of the practice: how far can simple constraints carry procedural believability?",
    tech: ["Three.js", "WebGL", "Blender", "TypeScript"],
    role: "Designer & developer — concept, art direction, build",
  },
  {
    slug: "northwatch",
    title: "Northwatch",
    discipline: "devops",
    year: 2024,
    summary:
      "An observability stack that cut alert noise by 80% with SLO-based paging.",
    description:
      "Northwatch replaced a wall of threshold alerts with service-level objectives and error budgets: Prometheus and Loki feeding Grafana dashboards designed around questions on-call actually asks. Paging dropped to the alerts that mean a user is hurting.",
    tech: ["Prometheus", "Grafana", "Loki", "Kubernetes"],
    role: "DevOps engineer — observability design, rollout",
  },
  {
    slug: "groundwork",
    title: "Groundwork",
    discipline: "devops",
    year: 2024,
    summary:
      "A reusable Terraform module library that made spinning up a new environment a one-line change.",
    description:
      "Groundwork factored a sprawl of copy-pasted infrastructure into versioned Terraform modules — networking, compute, data stores, IAM — with sane defaults and a thin per-environment config. New staging environments went from a two-day chore to a pull request.",
    tech: ["Terraform", "AWS", "GitHub Actions"],
    role: "DevOps engineer — module design, migration",
  },
  {
    slug: "material-study-01",
    title: "Material Study 01",
    discipline: "product-design",
    year: 2024,
    summary:
      "A shader study on subsurface scattering for translucent organic surfaces.",
    description:
      "A focused study implementing a simplified subsurface scattering model in a custom GLSL shader, tested against leaf, wax, and skin reference material to validate the translucency falloff. Part of the 3D and material craft that feeds the product work.",
    tech: ["GLSL", "Blender", "Three.js"],
    role: "Designer — shading, art direction",
  },
  {
    slug: "fieldnote",
    title: "Fieldnote",
    discipline: "product-design",
    year: 2024,
    summary:
      "Designing an offline-first field app where the interface can never assume a connection.",
    description:
      "Fieldnote is a note-taking app for fieldwork with unreliable connectivity. The design problem: every screen must be honest about sync state without nagging. Explicit offline affordances, optimistic UI with visible reconciliation, and zero blocking spinners.",
    tech: ["Figma", "PWA patterns", "Interaction design"],
    role: "Product designer — UX, interaction design",
  },
];

export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getProjectsByDiscipline(discipline: DisciplineSlug) {
  return projects.filter((project) => project.discipline === discipline);
}
