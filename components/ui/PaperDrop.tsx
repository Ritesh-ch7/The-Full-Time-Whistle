"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/useMediaQuery";

/** The paper turns and lands flat on the desk as it scrolls into view. */
export default function PaperDrop({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.25"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-9, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const under = useTransform(scrollYProgress, [0.5, 1], [0, 1.3]);
  const under2 = useTransform(scrollYProgress, [0.5, 1], [0, -0.9]);

  const sheet = "absolute inset-0 shadow-[0_18px_50px_rgba(0,0,0,0.45)]";
  return (
    <div ref={ref} className="relative mx-auto max-w-[1040px]">
      <motion.div className="relative" style={reduced ? undefined : { rotate, scale }}>
        <motion.div aria-hidden="true" className={`${sheet} bg-[#CFC6B1]`} style={{ rotate: under }} />
        <motion.div aria-hidden="true" className={`${sheet} bg-[#DDD5C2]`} style={{ rotate: under2 }} />
        {children}
      </motion.div>
    </div>
  );
}
