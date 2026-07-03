import {
  LEAF_PATH,
  LEAF_VEINS,
  LEAF_ORANGE,
  LEAF_RED,
  LEAF_GOLD,
  LEAF_VEIN,
} from "@/lib/leaf";

/* The brand mark: the same illustrated maple leaf the cursor uses. */
export default function LeafMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="leaf-mark-grad" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor={LEAF_ORANGE} />
          <stop offset="1" stopColor={LEAF_RED} />
        </linearGradient>
      </defs>
      <path
        d={LEAF_PATH}
        fill="url(#leaf-mark-grad)"
        stroke={LEAF_GOLD}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d={LEAF_VEINS}
        stroke={LEAF_VEIN}
        strokeWidth="1.6"
        opacity="0.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
