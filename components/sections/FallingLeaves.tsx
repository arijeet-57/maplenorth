"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LEAF_PATH, LEAF_ORANGE, LEAF_RED, LEAF_GOLD } from "@/lib/leaf";

type Leaf = {
  id: number;
  left: number; // vw
  size: number; // px
  delay: number; // s
  duration: number; // s
  sway: number; // px
  spin: number; // deg
  color: string;
};

const COLORS = [LEAF_ORANGE, LEAF_RED, LEAF_GOLD];

/* Ambient maple leaves drifting down the hero. Client-only randomness,
   generated after mount so the server render stays deterministic. */
export default function FallingLeaves({ count = 8 }: { count?: number }) {
  const [leaves, setLeaves] = useState<Leaf[]>([]);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    setLeaves(
      Array.from({ length: count }, (_, id) => ({
        id,
        left: 4 + Math.random() * 92,
        size: 14 + Math.random() * 18,
        delay: Math.random() * 14,
        duration: 14 + Math.random() * 12,
        sway: 30 + Math.random() * 70,
        spin: (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 360),
        color: COLORS[id % COLORS.length],
      }))
    );
  }, [count]);

  if (reducedMotion) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {leaves.map((leaf) => (
        <motion.svg
          key={leaf.id}
          viewBox="0 0 100 100"
          width={leaf.size}
          height={leaf.size}
          className="absolute -top-10"
          style={{ left: `${leaf.left}vw`, opacity: 0.5 }}
          animate={{
            y: ["0vh", "110vh"],
            x: [0, leaf.sway, -leaf.sway * 0.6, leaf.sway * 0.3, 0],
            rotate: [0, leaf.spin],
          }}
          transition={{
            duration: leaf.duration,
            delay: leaf.delay,
            repeat: Infinity,
            ease: "linear",
            x: {
              duration: leaf.duration,
              delay: leaf.delay,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
        >
          <path d={LEAF_PATH} fill={leaf.color} />
        </motion.svg>
      ))}
    </div>
  );
}
