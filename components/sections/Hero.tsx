import HeroVideoLoop from "@/components/sections/HeroVideoLoop";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroVideoLoop />

      <div className="relative flex min-h-[92vh] flex-col justify-start px-6 pb-12 pt-36 sm:px-10 lg:px-14">
        <div className="max-w-3xl">
          <span className="text-xs uppercase tracking-[0.3em] text-primary">
            Creative development
          </span>
          <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.05] text-foreground sm:text-6xl lg:text-7xl">
            Games, 3D, and software — built with the same care.
          </h1>
        </div>
      </div>
    </section>
  );
}
