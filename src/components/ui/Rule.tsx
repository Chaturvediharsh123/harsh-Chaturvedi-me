"use client";

import { motion, useReducedMotion } from "framer-motion";

/** Full-width dotted rule that draws out from the centre, with a "+" where it meets the frame. */
export default function Rule() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0">
      <motion.div
        className="rule-dots absolute top-0 left-1/2 h-px w-[100vw] -translate-x-1/2"
        initial={reduce ? false : { scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.span
        className="cross left-0 hidden sm:block"
        initial={reduce ? false : { rotate: -90, opacity: 0 }}
        whileInView={{ rotate: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.3 }}
      />
      <motion.span
        className="cross left-full hidden sm:block"
        initial={reduce ? false : { rotate: 90, opacity: 0 }}
        whileInView={{ rotate: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.3 }}
      />
    </div>
  );
}
