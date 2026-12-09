"use client";

import { motion, useReducedMotion } from "motion/react";

export default function ChapterDivider({ chapter, label }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="mx-auto max-w-6xl px-6 py-4" aria-hidden="true">
      <div className="flex items-center gap-4">
        <motion.div
          className="h-px flex-1 origin-right bg-gradient-to-r from-transparent to-[#fef9ef]/15"
          initial={shouldReduceMotion ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />

        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.88 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-2 text-xs text-[#9e95b8]"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-amber-300/80">
            <path
              d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-mono text-[11px] tabular-nums text-[#cfc7df]/75">
            {chapter} · {label}
          </span>
        </motion.div>

        <motion.div
          className="h-px flex-1 origin-left bg-gradient-to-l from-transparent to-[#fef9ef]/15"
          initial={shouldReduceMotion ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}
