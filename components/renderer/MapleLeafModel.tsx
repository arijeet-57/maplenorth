"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * 3D replica of the maple leaf mark (references/enter.png). Machine-traced,
 * straightened, symmetrized outline rendered as a smooth spline; papery
 * matte sheet with fiber grain; tapered veins embedded in the surface; and
 * leaf-like flutter — a gentle idle drift plus wobble impulses when the
 * user drags the model around.
 */

const OUTLINE: [number, number][] = [
  [0, 1.1609], [0.025, 1.0134], [0.062, 0.8868], [0.088, 0.838],
  [0.1251, 0.798], [0.154, 0.8013], [0.1894, 0.8483], [0.195, 0.7364],
  [0.2144, 0.6741], [0.246, 0.6335], [0.2854, 0.6198], [0.3345, 0.6371],
  [0.3667, 0.6622], [0.4438, 0.7549], [0.4046, 0.6203], [0.3858, 0.5103],
  [0.3912, 0.4673], [0.4235, 0.458], [0.3619, 0.25], [0.338, 0.114],
  [0.3377, 0.0587], [0.3572, 0.0069], [0.3994, -0.0058], [0.4717, 0.0369],
  [0.5926, 0.1898], [0.6725, 0.3283], [0.6734, 0.2907], [0.6864, 0.2642],
  [0.7159, 0.2539], [0.7569, 0.2683], [0.9584, 0.4323], [1.0042, 0.4623],
  [1.0596, 0.4783], [1.0024, 0.4237], [0.9679, 0.3736], [0.8938, 0.213],
  [0.8928, 0.1713], [0.9125, 0.1644], [0.8636, 0.0782], [0.8524, 0.019],
  [0.8617, -0.0053], [0.8831, -0.0184], [0.94, -0.0191], [0.8985, -0.0544],
  [0.6807, -0.3036], [0.6032, -0.4172], [0.6052, -0.4475], [0.6436, -0.4685],
  [0.6778, -0.4737], [0.7431, -0.4611], [0.5443, -0.6242], [0.4272, -0.6895],
  [0.3836, -0.7394], [0.3692, -0.7755], [0.2931, -0.8264], [0.195, -0.8506],
  [0.0878, -0.84], [0, -0.857], [-0.0878, -0.84], [-0.195, -0.8506],
  [-0.2931, -0.8264], [-0.3692, -0.7755], [-0.3836, -0.7394], [-0.4272, -0.6895],
  [-0.5443, -0.6242], [-0.7431, -0.4611], [-0.6778, -0.4737], [-0.6436, -0.4685],
  [-0.6052, -0.4475], [-0.6032, -0.4172], [-0.6807, -0.3036], [-0.8985, -0.0544],
  [-0.94, -0.0191], [-0.8831, -0.0184], [-0.8617, -0.0053], [-0.8524, 0.019],
  [-0.8636, 0.0782], [-0.9125, 0.1644], [-0.8928, 0.1713], [-0.8938, 0.213],
  [-0.9679, 0.3736], [-1.0024, 0.4237], [-1.0596, 0.4783], [-1.0042, 0.4623],
  [-0.9584, 0.4323], [-0.7569, 0.2683], [-0.7159, 0.2539], [-0.6864, 0.2642],
  [-0.6734, 0.2907], [-0.6725, 0.3283], [-0.5926, 0.1898], [-0.4717, 0.0369],
  [-0.3994, -0.0058], [-0.3572, 0.0069], [-0.3377, 0.0587], [-0.338, 0.114],
  [-0.3619, 0.25], [-0.4235, 0.458], [-0.3912, 0.4673], [-0.3858, 0.5103],
  [-0.4046, 0.6203], [-0.4438, 0.7549], [-0.3667, 0.6622], [-0.3345, 0.6371],
  [-0.2854, 0.6198], [-0.246, 0.6335], [-0.2144, 0.6741], [-0.195, 0.7364],
  [-0.1894, 0.8483], [-0.154, 0.8013], [-0.1251, 0.798], [-0.088, 0.838],
  [-0.062, 0.8868], [-0.025, 1.0134],
];

const VEIN_COLOR = "#d2601c";
const STEM_COLOR = "#6b3410";
const LEAF_DEPTH = 0.005; // paper gauge

// Flat sheet at rest: no macro curvature.
function bendZ(_x: number, _y: number): number {
  return 0;
}

/**
 * Time-varying flutter field: traveling waves ripple across the sheet and
 * the margins curl, anchored at the stem junction so the base stays put
 * and the lobe tips move the most — like a leaf held by its stem in a
 * light breeze.
 */
function flutterZ(x: number, y: number, t: number): number {
  const dx = x;
  const dy = y + 0.8; // distance from stem junction
  const anchor = Math.min(1, (dx * dx + dy * dy) / 2.2);
  const wave =
    0.05 * Math.sin(2.0 * x + t * 1.5) +
    0.04 * Math.sin(2.6 * y - t * 1.15) +
    0.022 * Math.sin(3.8 * (x + y) + t * 2.0);
  const curl =
    0.055 * Math.sin(t * 0.7) * x * x +
    0.05 * Math.sin(t * 0.95 + 1.0) * Math.max(0, y - 0.2) ** 2;
  return anchor * (wave + curl);
}

/** Displace a geometry's vertices by the flutter field (z only), keeping
 * the undeformed positions cached so waves don't accumulate. */
function deformGeometry(geometry: THREE.BufferGeometry, t: number) {
  const pos = geometry.attributes.position as THREE.BufferAttribute;
  let base = geometry.userData.basePositions as Float32Array | undefined;
  if (!base) {
    base = new Float32Array(pos.array as Float32Array);
    geometry.userData.basePositions = base;
  }
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3];
    const y = base[i * 3 + 1];
    const z = base[i * 3 + 2];
    pos.setXYZ(i, x, y, z + flutterZ(x, y, t));
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
}

function buildLeafShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.splineThru(OUTLINE.map(([x, y]) => new THREE.Vector2(x, y)));
  shape.closePath();
  return shape;
}

/**
 * Tapered tube along near-planar surface points: cross-section radius
 * shrinks from base to tip like a real vein.
 */
function taperedVeinGeometry(
  points: THREE.Vector3[],
  rBase: number,
  rTip: number
): THREE.BufferGeometry {
  const radial = 6;
  const rings = points.length;
  const positions: number[] = [];
  const indices: number[] = [];

  const up = new THREE.Vector3(0, 0, 1);
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const norm = new THREE.Vector3();

  for (let i = 0; i < rings; i++) {
    const p = points[i];
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(rings - 1, i + 1)];
    tangent.subVectors(next, prev).normalize();
    side.crossVectors(up, tangent).normalize();
    norm.crossVectors(tangent, side).normalize();

    const t = i / (rings - 1);
    const r = rBase + (rTip - rBase) * t;
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const cos = Math.cos(a), sin = Math.sin(a);
      positions.push(
        p.x + (side.x * cos + norm.x * sin) * r,
        p.y + (side.y * cos + norm.y * sin) * r,
        p.z + (side.z * cos + norm.z * sin) * r
      );
    }
  }
  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * radial + j;
      const b = i * radial + ((j + 1) % radial);
      const c = (i + 1) * radial + j;
      const d = (i + 1) * radial + ((j + 1) % radial);
      indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function surfacePoints(
  points2d: [number, number][],
  side: "top" | "bottom"
): THREE.Vector3[] {
  // Slightly sunk into the sheet so veins read as raised ridges, not wires.
  const z = side === "top" ? LEAF_DEPTH + 0.0025 : -0.0025;
  return points2d.map(([x, y]) => new THREE.Vector3(x, y, z + bendZ(x, y)));
}

const VEIN_ORIGIN: [number, number] = [0, -0.78];
const PRIMARY_TIPS: [number, number][] = [
  [0, 1.12],
  [1.02, 0.46],
  [-1.02, 0.46],
  [0.9, -0.02],
  [-0.9, -0.02],
];
const SECONDARY_TIPS: [number, number][] = [
  [0.43, 0.73],
  [-0.43, 0.73],
  [0.62, -0.43],
  [-0.62, -0.43],
];

function veinPath2d(tip: [number, number]): [number, number][] {
  const [tx, ty] = tip;
  const pts: [number, number][] = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ex = VEIN_ORIGIN[0] + (tx * 0.92 - VEIN_ORIGIN[0]) * t;
    const ey = VEIN_ORIGIN[1] + (ty * 0.92 + 0.0624 - VEIN_ORIGIN[1]) * t;
    // Organic curvature: a strong arc bowing toward the midrib plus a
    // softer S-wave, so veins meander like real ones instead of running
    // straight to the tip. The central vein gets a subtle S only.
    const arc = Math.sin(t * Math.PI) * -tx * 0.085;
    const sway =
      Math.sin(t * Math.PI * 2) *
      (tx === 0 ? 0.014 : 0.026 * Math.sign(tx)) *
      (1 - t * 0.4);
    pts.push([ex + arc + sway, ey]);
  }
  return pts;
}

function buildVeins(
  side: "top" | "bottom"
): { points: THREE.Vector3[]; primary: boolean }[] {
  return [
    ...PRIMARY_TIPS.map((t) => ({
      points: surfacePoints(veinPath2d(t), side),
      primary: true,
    })),
    ...SECONDARY_TIPS.map((t) => ({
      points: surfacePoints(veinPath2d(t), side),
      primary: false,
    })),
  ];
}

export default function MapleLeafModel({
  wireframe = false,
}: {
  wireframe?: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const wobble = useRef({ x: 0, z: 0 });
  const { gl } = useThree();

  // Wobble impulses while dragging: the leaf reacts to being moved like a
  // sheet with air resistance, then settles.
  useEffect(() => {
    const el = gl.domElement;
    const onMove = (e: PointerEvent) => {
      if (!e.buttons) return;
      const w = wobble.current;
      w.z = THREE.MathUtils.clamp(w.z + e.movementX * 0.0016, -0.45, 0.45);
      w.x = THREE.MathUtils.clamp(w.x - e.movementY * 0.0016, -0.35, 0.35);
    };
    el.addEventListener("pointermove", onMove);
    return () => el.removeEventListener("pointermove", onMove);
  }, [gl]);

  const reduceMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    []
  );

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g || reduceMotion) return;
    const t = state.clock.elapsedTime;
    const w = wobble.current;

    // drag wobble decays like air drag
    const decay = Math.exp(-delta * 2.4);
    w.x *= decay;
    w.z *= decay;

    // idle drift: hanging in still air
    const idleZ = 0.05 * Math.sin(t * 0.8) + 0.018 * Math.sin(t * 2.3);
    const idleX = 0.04 * Math.sin(t * 0.55 + 1.3);
    const bobY = 0.035 * Math.sin(t * 0.9);

    g.rotation.z = idleZ + w.z;
    g.rotation.x = idleX + w.x;
    g.position.y = bobY;

    // wavy surface: ripple the sheet and the veins with the same field
    deformGeometry(leafGeometry, t);
    for (const geometry of veins) deformGeometry(geometry, t);
  });

  const leafGeometry = useMemo(() => {
    const geometry = new THREE.ExtrudeGeometry(buildLeafShape(), {
      depth: LEAF_DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.0015,
      bevelSize: 0.0015,
      bevelSegments: 1,
      curveSegments: 4,
    });
    return geometry;
  }, []);

  // Real-leaf texture: radial tint, mottled color patches, a branching
  // veinlet network drawn into the map, plus a matching bump map so the
  // surface relief follows the veins.
  const { leafMap, leafBump } = useMemo(() => {
    const size = 1024;
    // leaf coords -> canvas px (must match the UV transform below)
    const toPx = (x: number, y: number): [number, number] => [
      (x / 2.4 + 0.5) * size,
      (1 - (y / 2.4 + 0.42)) * size,
    ];

    const color = document.createElement("canvas");
    color.width = color.height = size;
    const ctx = color.getContext("2d")!;
    const bump = document.createElement("canvas");
    bump.width = bump.height = size;
    const bctx = bump.getContext("2d")!;

    const grad = ctx.createRadialGradient(
      size / 2, size * 0.58, size * 0.08,
      size / 2, size * 0.58, size * 0.72
    );
    grad.addColorStop(0, "#e8721f");
    grad.addColorStop(1, "#d85c13");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, size, size);

    // mottling: soft irregular color patches like a real drying leaf
    for (let i = 0; i < 46; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 24 + Math.random() * 80;
      const dark = Math.random() > 0.45;
      const blob = ctx.createRadialGradient(x, y, 0, x, y, r);
      blob.addColorStop(
        0,
        dark ? "rgba(150, 52, 10, 0.07)" : "rgba(240, 150, 60, 0.07)"
      );
      blob.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = blob;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // branching veinlet network, drawn off the same paths the 3D veins use
    const drawVein = (
      pts: [number, number][],
      width: number,
      depth: number
    ) => {
      ctx.strokeStyle = "rgba(165, 66, 14, 0.4)";
      ctx.lineWidth = width;
      ctx.beginPath();
      pts.forEach(([x, y], i) => {
        const [px, py] = toPx(x, y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      bctx.strokeStyle = "rgba(230, 230, 230, 0.5)";
      bctx.lineWidth = width + 1;
      bctx.beginPath();
      pts.forEach(([x, y], i) => {
        const [px, py] = toPx(x, y);
        if (i === 0) bctx.moveTo(px, py);
        else bctx.lineTo(px, py);
      });
      bctx.stroke();

      if (depth >= 2) return;
      // spawn veinlets along the path
      for (let i = 1; i < pts.length - 1; i += 1) {
        const [x, y] = pts[i];
        const [nx, ny] = pts[i + 1];
        const segAngle = Math.atan2(ny - y, nx - x);
        for (const dir of [-1, 1]) {
          if (Math.random() < 0.35) continue;
          const a = segAngle + dir * (0.6 + Math.random() * 0.5);
          const len = (0.05 + Math.random() * 0.09) * (depth === 0 ? 1 : 0.5);
          const branch: [number, number][] = [];
          const steps = 4;
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const wob = Math.sin(t * Math.PI) * 0.01 * dir;
            branch.push([
              x + Math.cos(a) * len * t + wob,
              y + Math.sin(a) * len * t,
            ]);
          }
          drawVein(branch, Math.max(0.5, width * 0.45), depth + 1);
        }
      }
    };

    for (const tip of PRIMARY_TIPS) drawVein(veinPath2d(tip), 2.4, 0);
    for (const tip of SECONDARY_TIPS) drawVein(veinPath2d(tip), 1.6, 0);

    // speckle grain
    for (let i = 0; i < 2600; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const light = Math.random() > 0.5;
      ctx.fillStyle = light
        ? "rgba(255, 230, 200, 0.05)"
        : "rgba(110, 40, 6, 0.05)";
      ctx.fillRect(x, y, 1.4, 1.4);
      bctx.fillStyle = light
        ? "rgba(200, 200, 200, 0.08)"
        : "rgba(90, 90, 90, 0.08)";
      bctx.fillRect(x, y, 1.4, 1.4);
    }

    const makeTexture = (canvas: HTMLCanvasElement) => {
      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.matrixAutoUpdate = false;
      texture.matrix.setUvTransform(0.5, 0.42, 1 / 2.4, 1 / 2.4, 0, 0, 0);
      return texture;
    };
    return { leafMap: makeTexture(color), leafBump: makeTexture(bump) };
  }, []);

  const veins = useMemo(
    () =>
      (["top", "bottom"] as const).flatMap((side) =>
        buildVeins(side).map(({ points, primary }) =>
          taperedVeinGeometry(
            points,
            primary ? 0.0085 : 0.005,
            primary ? 0.002 : 0.0015
          )
        )
      ),
    []
  );

  const stemGeometry = useMemo(() => {
    const zBase = LEAF_DEPTH / 2 + bendZ(0, -0.82);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, -0.8, zBase),
      new THREE.Vector3(-0.03, -1.05, zBase),
      new THREE.Vector3(-0.14, -1.26, zBase)
    );
    return new THREE.TubeGeometry(curve, 24, 0.016, 8, false);
  }, []);

  return (
    <group ref={groupRef}>
      <mesh geometry={leafGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          map={leafMap}
          bumpMap={leafBump}
          bumpScale={0.6}
          roughness={0.78}
          metalness={0}
          side={THREE.DoubleSide}
          wireframe={wireframe}
        />
      </mesh>

      {veins.map((geometry, i) => (
        <mesh key={i} geometry={geometry}>
          <meshStandardMaterial
            color={VEIN_COLOR}
            roughness={0.7}
            metalness={0}
            wireframe={wireframe}
          />
        </mesh>
      ))}

      <mesh geometry={stemGeometry} castShadow>
        <meshStandardMaterial
          color={STEM_COLOR}
          roughness={0.7}
          metalness={0}
          wireframe={wireframe}
        />
      </mesh>
    </group>
  );
}
