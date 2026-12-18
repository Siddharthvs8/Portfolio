import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { PointerEvent } from "react";
import portrait from "@/assets/siddharth_portrait.jpg.asset.json";

export function ProfilePortrait({ src, alt }: { src?: string | undefined; alt: string }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [12, -12]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-14, 14]), { stiffness: 150, damping: 18 });
  const shineX = useTransform(x, [-0.5, 0.5], ["20%", "80%"]);
  const glare = useTransform(
    shineX,
    (v) => `radial-gradient(circle at ${v} 20%, rgba(255,255,255,.35), transparent 55%)`,
  );
  function move(e: PointerEvent<HTMLDivElement>) {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  }
  function leave() {
    x.set(0);
    y.set(0);
  }
  return (
    <div className="portrait-stage" onPointerMove={move} onPointerLeave={leave}>
      <div className="portrait-orbit portrait-orbit-a" aria-hidden />
      <div className="portrait-orbit portrait-orbit-b" aria-hidden />
      <motion.div
        className="portrait-card"
        style={{ rotateX: rx, rotateY: ry }}
        initial={reduced ? false : { opacity: 0, rotateY: -35, y: 40 }}
        whileInView={{ opacity: 1, rotateY: 0, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <img src={src || portrait.url} alt={alt} loading="lazy" />
        <motion.div className="portrait-glare" style={{ background: glare }} aria-hidden />
        <span className="portrait-chip portrait-chip-a">Tech Leader</span>
        <span className="portrait-chip portrait-chip-b">Founder · Procodic</span>
      </motion.div>
    </div>
  );
}
