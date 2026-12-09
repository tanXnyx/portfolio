"use client";

import { motion, useReducedMotion } from "motion/react";
import SpotlightCard from "@/components/ui/SpotlightCard/SpotlightCard";
import { skillCategories } from "@/data/portfolioData";

const CATEGORY_COLORS = ["#fbbf24", "#86efac", "#c4b5fd"];

export default function SkillsMatrix() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="skills" className="relative scroll-mt-16 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 text-center"
        >
          <p className="text-sm font-medium text-amber-300">Engineering disciplines</p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.015em] text-[#fef9ef] sm:text-5xl">
            Technical matrix
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-[#d4cde3]/80">
            Capabilities spanning modern React interfaces, low-level backend concurrency, and cloud infrastructure.
          </p>
        </motion.div>

        {/* 3-Column Responsive Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((category, catIdx) => {
            const accentColor = CATEGORY_COLORS[catIdx % CATEGORY_COLORS.length];

            return (
              <motion.div
                key={category.title}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.4,
                  delay: shouldReduceMotion ? 0 : catIdx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <SpotlightCard
                  spotlightColor={accentColor}
                  intensity={0.12}
                  borderGlow={0.45}
                  spotlightSize={250}
                  style={{
                    "--spotlight-card-surface": "rgba(30, 26, 58, 0.84)",
                    "--spotlight-card-border": "rgba(254, 249, 239, 0.1)",
                    "--spotlight-card-shadow": "0 16px 36px -20px rgba(10, 8, 24, 0.7)",
                  }}
                  className="flex h-full flex-col justify-between rounded-2xl p-6 sm:p-7"
                >
                  <div>
                    {/* Category Header */}
                    <div className="flex items-center gap-3 border-b border-[#fef9ef]/10 pb-4">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#fef9ef]/15 bg-[#17142e]/80 font-mono text-xs font-medium tabular-nums"
                        style={{ color: accentColor }}
                      >
                        0{catIdx + 1}
                      </span>
                      <h3 className="font-serif text-lg font-medium text-[#fef9ef]">
                        {category.title}
                      </h3>
                    </div>

                    {/* GPU ScaleX Progress Bars (no layout-triggering width animation) */}
                    <div className="mt-5 space-y-4">
                      {category.skills.map((skill) => (
                        <div key={skill.name} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#fef9ef]">
                              {skill.name}
                            </span>
                            <span className="font-mono font-medium tabular-nums text-[#d4cde3]">
                              {skill.level}%
                            </span>
                          </div>

                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#15132b]">
                            <motion.div
                              className="h-full w-full origin-left rounded-full"
                              style={{ backgroundColor: accentColor }}
                              initial={
                                shouldReduceMotion
                                  ? { scaleX: skill.level / 100 }
                                  : { scaleX: 0 }
                              }
                              whileInView={{ scaleX: skill.level / 100 }}
                              viewport={{ once: true, amount: 0.2 }}
                              transition={{
                                duration: 0.65,
                                delay: 0.1,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                            />
                          </div>

                          <p className="text-xs text-[#9e95b8]">{skill.tag}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 border-t border-[#fef9ef]/10 pt-3 text-right font-mono text-xs tabular-nums text-[#9e95b8]">
                    {category.skills.length} items
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
