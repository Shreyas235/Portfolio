"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshDistortMaterial, Sparkles } from "@react-three/drei";
import { useTheme } from "next-themes";
import * as THREE from "three";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/**
 * The page's centerpiece: one shape that travels through every section.
 * It starts as a wireframe (the Figma file) and becomes solid glass (the shipped build) as you scroll.
 * x/y are fractions of the viewport; morph 0 = wireframe, 1 = solid.
 */
type Pose = { x: number; y: number; s: number; morph: number; rot: number; dim: number };

const desktop: Record<string, Pose> = {
  top: { x: 0.25, y: 0.1, s: 0.95, morph: 0, rot: 0, dim: 1 },
  about: { x: -0.3, y: -0.2, s: 0.5, morph: 0.35, rot: 1.2, dim: 1 },
  skills: { x: 0.41, y: 0.36, s: 0.32, morph: 0.6, rot: 2.4, dim: 1 },
  work: { x: 0.4, y: 0.33, s: 0.3, morph: 0.8, rot: 3.6, dim: 1 },
  sites: { x: 0.42, y: 0.38, s: 0.22, morph: 0.9, rot: 4.8, dim: 1 },
  experience: { x: -0.3, y: -0.18, s: 0.5, morph: 1, rot: 6, dim: 1 },
  contact: { x: 0.3, y: -0.14, s: 0.85, morph: 1, rot: 7.2, dim: 1 },
};

const mobile: Record<string, Pose> = {
  top: { x: 0.12, y: 0.26, s: 0.62, morph: 0, rot: 0, dim: 1 },
  about: { x: 0.3, y: 0.3, s: 0.45, morph: 0.35, rot: 1.2, dim: 0.35 },
  skills: { x: -0.3, y: 0.3, s: 0.45, morph: 0.6, rot: 2.4, dim: 0.35 },
  work: { x: 0.3, y: 0.38, s: 0.3, morph: 0.8, rot: 3.6, dim: 0.35 },
  sites: { x: -0.3, y: 0.38, s: 0.3, morph: 0.9, rot: 4.8, dim: 0.35 },
  experience: { x: 0.3, y: 0.3, s: 0.4, morph: 1, rot: 6, dim: 0.35 },
  contact: { x: 0.1, y: 0.25, s: 0.6, morph: 1, rot: 7.2, dim: 0.8 },
};

const order = ["top", "about", "skills", "work", "sites", "experience", "contact"];

function Blob({ dark, still }: { dark: boolean; still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const solid = useRef<any>(null);
  const wire = useRef<any>(null);
  const { viewport, size } = useThree();
  const isMobile = size.width < 768;
  const poses = isMobile ? mobile : desktop;
  const pose = useMemo<Pose>(() => ({ ...poses.top }), [poses]);

  useEffect(() => {
    Object.assign(pose, poses.top);
    const tweens: gsap.core.Tween[] = [];
    for (let i = 1; i < order.length; i++) {
      const el = document.getElementById(order[i]);
      if (!el) continue;
      tweens.push(
        gsap.fromTo(pose, { ...poses[order[i - 1]] }, {
          ...poses[order[i]],
          ease: "none",
          immediateRender: false,
          scrollTrigger: { trigger: el, start: "top bottom", end: "top 20%", scrub: 1 },
        }),
      );
    }
    ScrollTrigger.refresh();
    return () => tweens.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); });
  }, [pose, poses]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const px = still ? 0 : state.pointer.x * 0.15;
    const py = still ? 0 : state.pointer.y * 0.1;
    g.position.x = THREE.MathUtils.damp(g.position.x, pose.x * viewport.width + px, 4, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, pose.y * viewport.height + py, 4, delta);
    const base = Math.min(viewport.width, viewport.height) * 0.3;
    const s = THREE.MathUtils.damp(g.scale.x, pose.s * base, 4, delta);
    g.scale.setScalar(s);
    g.rotation.y = pose.rot + (still ? 0 : state.clock.elapsedTime * 0.15);
    g.rotation.x = pose.rot * 0.35 + py;
    if (solid.current) solid.current.opacity = pose.morph * pose.dim;
    if (wire.current) wire.current.opacity = (1 - pose.morph) * 0.9 * pose.dim + 0.06 * pose.dim;
  });

  const violet = dark ? "#8B7CFF" : "#5B4BE0";
  const cyan = dark ? "#4FD1E8" : "#0b8fae";

  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[1, 24]} />
        <MeshDistortMaterial
          ref={solid}
          color={violet}
          distort={still ? 0 : 0.38}
          speed={still ? 0 : 1.4}
          roughness={0.12}
          metalness={0.15}
          clearcoat={1}
          clearcoatRoughness={0.1}
          iridescence={1}
          iridescenceIOR={1.4}
          transparent
          opacity={0}
        />
      </mesh>
      <mesh scale={1.06}>
        <icosahedronGeometry args={[1, 6]} />
        <MeshDistortMaterial
          ref={wire}
          color={cyan}
          emissive={cyan}
          emissiveIntensity={0.4}
          wireframe
          distort={still ? 0 : 0.38}
          speed={still ? 0 : 1.4}
          transparent
          opacity={1}
        />
      </mesh>
    </group>
  );
}

export default function Shape() {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme !== "light";
  const [still, setStill] = useState(false);
  const [mobileDpr, setMobileDpr] = useState(false);

  useEffect(() => {
    setStill(prefersReducedMotion());
    setMobileDpr(window.innerWidth < 768);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <Canvas
        dpr={mobileDpr ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0, 6], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={still ? "demand" : "always"}
      >
        <ambientLight intensity={dark ? 0.4 : 0.8} />
        <directionalLight position={[3, 4, 5]} intensity={dark ? 1.4 : 1.8} />
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={3} position={[0, 4, -6]} scale={[10, 2, 1]} color="#ffffff" />
          <Lightformer form="rect" intensity={4} position={[-5, 0, 2]} scale={[2, 8, 1]} color={dark ? "#4FD1E8" : "#9fe8f5"} />
          <Lightformer form="rect" intensity={4} position={[5, 0, 2]} scale={[2, 8, 1]} color={dark ? "#8B7CFF" : "#c2b9ff"} />
          <Lightformer form="ring" intensity={2} position={[0, -3, 4]} scale={3} color="#ffffff" />
        </Environment>
        <Blob dark={dark} still={still} />
        {!still && (
          <Sparkles count={70} scale={[12, 8, 4]} size={2.2} speed={0.25} opacity={dark ? 0.5 : 0.35} color={dark ? "#4FD1E8" : "#5B4BE0"} />
        )}
      </Canvas>
    </div>
  );
}
