"use client";
import { motion, useReducedMotion } from "framer-motion";
export function Reveal({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={false}
      whileInView={reduce ? undefined : { y: [5, 0] }}
      transition={{ duration: 0.32 }}
      viewport={{ once: true }}
    >
      {children}
    </motion.div>
  );
}
