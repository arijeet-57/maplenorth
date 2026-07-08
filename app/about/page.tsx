import AboutMap from "@/components/sections/AboutMap";
import SkillsPreview from "@/components/sections/SkillsPreview";

export const metadata = {
  title: "About — maplenorth",
};

export default function AboutPage() {
  return (
    <>
      <AboutMap />
      {/* Anchor target for the constellation's Skills → "Full toolkit" link */}
      <div id="skills">
        <SkillsPreview />
      </div>
    </>
  );
}
