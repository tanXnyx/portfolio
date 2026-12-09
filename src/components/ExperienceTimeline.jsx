"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useReducedMotion } from "motion/react";
import SpotlightCard from "@/components/ui/SpotlightCard/SpotlightCard";
import { experiences } from "@/data/portfolioData";

function TimelineCard({ item, index, shouldReduceMotion }) {
  const isWork = item.type === "work";
  const isCurrent = item.id === "deloitte";
  const dotColor = isCurrent ? "#fbbf24" : isWork ? "#f9a8d4" : "#86efac";

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.42,
        delay: shouldReduceMotion ? 0 : index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative pl-8 sm:pl-10"
    >
      {/* Static Clean Node Marker (no animate-ping slop) */}
      <div
        className="absolute left-0 top-2 flex h-6 w-6 items-center justify-center rounded-full border border-[#fef9ef]/20 bg-[#17142e]"
        aria-hidden="true"
      >
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: dotColor }}
        />
      </div>

      <SpotlightCard
        spotlightColor={dotColor}
        intensity={0.12}
        borderGlow={0.45}
        spotlightSize={260}
        style={{
          "--spotlight-card-surface": "rgba(30, 26, 58, 0.85)",
          "--spotlight-card-border": isCurrent
            ? "rgba(251, 191, 36, 0.28)"
            : "rgba(254, 249, 239, 0.1)",
          "--spotlight-card-shadow": "0 16px 36px -20px rgba(10, 8, 24, 0.7)",
        }}
        className="rounded-2xl p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#fef9ef]/10 pb-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="rounded-md border border-[#fef9ef]/10 bg-[#17142e]/80 px-2.5 py-0.5 text-xs font-medium"
              style={{ color: dotColor }}
            >
              {item.badge}
            </span>
            <span className="font-mono text-xs tabular-nums text-[#d4cde3]">
              {item.period}
            </span>
          </div>
          <span className="text-xs text-[#9e95b8]">{item.location}</span>
        </div>

        <h3 className="mt-3 font-serif text-xl font-medium text-[#fef9ef]">
          {item.role}
        </h3>
        <p className="mt-0.5 text-sm font-medium text-amber-300">
          {item.company}
        </p>

        <p className="mt-3 text-sm leading-relaxed text-[#d4cde3]/85">
          {item.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-[#fef9ef]/10 bg-[#17142e]/60 px-2 py-0.5 font-mono text-xs text-[#d4cde3]"
            >
              {tag}
            </span>
          ))}
        </div>
      </SpotlightCard>
    </motion.div>
  );
}

export default function ExperienceTimeline() {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.85", "end 0.55"],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <section id="experience" className="relative scroll-mt-16 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-4xl">
        {/* Section Header */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 text-center"
        >
          <p className="text-sm font-medium text-amber-300">Career &amp; credentials</p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.015em] text-[#fef9ef] sm:text-5xl">
            Experience &amp; education
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-[#d4cde3]/80">
            Platform development internship at Deloitte India, B.Tech graduation, NPTEL certification, and Infosys Springboard training.
          </p>
        </motion.div>

        <div ref={containerRef} className="relative">
          {/* GPU Scroll-Linked Silk Progress Line */}
          <div className="absolute bottom-4 left-[11px] top-3 w-px bg-[#fef9ef]/10" aria-hidden="true">
            <motion.div
              className="h-full w-full origin-top bg-gradient-to-b from-amber-300 via-rose-300 to-emerald-200"
              style={{ scaleY: shouldReduceMotion ? 1 : scaleY }}
            />
          </div>

          <div className="space-y-6">
            {experiences.map((exp, idx) => (
              <TimelineCard
                key={exp.id}
                item={exp}
                index={idx}
                shouldReduceMotion={shouldReduceMotion}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
