import { LEAF_PATH, LEAF_FILL, LEAF_GLOW } from "@/lib/leaf";

/* The brand mark: the exact leaf from references/leaf.png —
   flat orange silhouette with its soft neon glow. */
export default function LeafMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      style={{ filter: LEAF_GLOW }}
      aria-hidden="true"
    >
      <path d={LEAF_PATH} fill={LEAF_FILL} />
    </svg>
  );
}
