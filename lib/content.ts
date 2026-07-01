// Placeholder content for the wireframe stage. Every project below is a
// stand-in — swap in real work, links, and copy before launch.

export const siteConfig = {
  name: "maplenorth",
  tagline: "Creative development across games, 3D, and production systems.",
  description:
    "A showcase of work spanning game development, 3D and creative coding, software engineering, and systems work.",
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

export type DisciplineSlug = "game-dev" | "3d" | "development" | "engineering";

export const disciplines: { slug: DisciplineSlug; label: string }[] = [
  { slug: "game-dev", label: "Game Development" },
  { slug: "3d", label: "3D & Creative Coding" },
  { slug: "development", label: "Software Development" },
  { slug: "engineering", label: "Engineering" },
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
    slug: "ember-drift",
    title: "Ember Drift",
    discipline: "game-dev",
    year: 2025,
    summary:
      "A momentum-based 2D platformer prototype built around a single traversal mechanic.",
    description:
      "Ember Drift explores a single core mechanic — sustained momentum through chained dashes — pushed across a dozen handcrafted levels. Built solo in Unity with a custom physics layer on top of Rigidbody2D for predictable, tunable movement.",
    tech: ["Unity", "C#", "Cinemachine"],
    role: "Solo developer — design, code, level design",
  },
  {
    slug: "hollow-signal",
    title: "Hollow Signal",
    discipline: "game-dev",
    year: 2024,
    summary:
      "A short narrative horror game about triangulating a signal in the dark.",
    description:
      "Built for a 72-hour game jam, Hollow Signal uses spatial audio and a limited flashlight cone as its only tools for tension. Focused on making 15 minutes of play feel considered rather than padded.",
    tech: ["Godot", "GDScript"],
    role: "Solo developer",
  },
  {
    slug: "canopy",
    title: "Canopy",
    discipline: "3d",
    year: 2025,
    summary:
      "A generative low-poly forest renderer exploring procedural placement rules.",
    description:
      "Canopy generates forest scenes from a small rule set — slope, moisture, and light exposure — rendered in real time with instanced meshes. Built to explore how far simple constraints can carry procedural believability.",
    tech: ["Three.js", "WebGL", "TypeScript"],
    role: "Solo developer",
  },
  {
    slug: "material-study-01",
    title: "Material Study 01",
    discipline: "3d",
    year: 2024,
    summary:
      "A shader study on subsurface scattering for translucent organic surfaces.",
    description:
      "A focused study implementing a simplified subsurface scattering model in a custom GLSL shader, tested against leaf, wax, and skin reference material to validate the translucency falloff.",
    tech: ["GLSL", "Blender", "Three.js"],
    role: "Solo developer",
  },
  {
    slug: "north-ledger",
    title: "North Ledger",
    discipline: "development",
    year: 2025,
    summary:
      "A self-hosted expense tracker with shared household budgets.",
    description:
      "North Ledger is a full-stack app for splitting recurring household expenses fairly across contributors with uneven incomes, with a reconciliation view for month-end settling.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Prisma"],
    role: "Solo developer — full stack",
  },
  {
    slug: "fieldnote",
    title: "Fieldnote",
    discipline: "development",
    year: 2024,
    summary:
      "An offline-first note-taking PWA for fieldwork with unreliable connectivity.",
    description:
      "Fieldnote syncs opportunistically when a connection is available and otherwise works entirely offline, using a local-first CRDT sync layer so notes never conflict or get lost.",
    tech: ["React", "IndexedDB", "Yjs"],
    role: "Solo developer",
  },
  {
    slug: "pipeline-watch",
    title: "Pipeline Watch",
    discipline: "engineering",
    year: 2025,
    summary:
      "A lightweight CI pipeline health dashboard for small teams without an ops budget.",
    description:
      "Pipeline Watch aggregates build status across multiple CI providers into a single dashboard with alerting, built after one too many silent pipeline failures going unnoticed for days.",
    tech: ["Go", "SQLite", "Docker"],
    role: "Solo developer",
  },
  {
    slug: "coldstart",
    title: "Coldstart",
    discipline: "engineering",
    year: 2024,
    summary:
      "A benchmarking harness for measuring serverless cold-start latency across providers.",
    description:
      "Coldstart deploys identical functions across three serverless providers on a schedule and tracks cold-start latency over time, surfacing regressions tied to provider platform changes.",
    tech: ["Terraform", "Python", "Grafana"],
    role: "Solo developer",
  },
];

export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getProjectsByDiscipline(discipline: DisciplineSlug) {
  return projects.filter((project) => project.discipline === discipline);
}
