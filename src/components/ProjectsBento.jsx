"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ChevronRight, X, Check } from "lucide-react";

function GitHubIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
  );
}
import SpotlightCard from "@/components/ui/SpotlightCard/SpotlightCard";
import { projects, projectCategories } from "@/data/portfolioData";

export default function ProjectsBento() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [openProject, setOpenProject] = useState(null);
  const [extraItems, setExtraItems] = useState([]);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    fetch("/api/items")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.items)) {
          setExtraItems(data.items);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered =
    activeCategory === "All"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  useEffect(() => {
    if (!openProject) return undefined;
    function onKeyDown(e) {
      if (e.key === "Escape") setOpenProject(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openProject]);

  return (
    <section id="projects" className="relative scroll-mt-16 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 text-center"
        >
          <p className="text-sm font-medium text-amber-300">Selected engineering works</p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.015em] text-[#fef9ef] sm:text-5xl">
            Featured works
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-[#d4cde3]/80">
            Internal developer portals, predictive machine learning systems, and multi-threaded POSIX engines.
          </p>
        </motion.div>

        {/* Category Filter Tabs */}
        <div className="mb-10 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Filter projects">
          {projectCategories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat)}
                className={`relative rounded-lg px-4 py-2 text-xs font-medium transition-colors duration-150 ${
                  isActive ? "text-amber-300" : "text-[#d4cde3]/80 hover:text-[#fef9ef]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="project-filter-active"
                    className="absolute inset-0 rounded-lg border border-amber-300/30 bg-amber-300/10"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 400, damping: 30 }
                    }
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Projects Bento Grid using official React Bits SpotlightCard */}
        <motion.div layout className="grid gap-6 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, idx) => (
              <motion.div
                key={project.id}
                layout
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.35,
                  delay: shouldReduceMotion ? 0 : idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={
                  (idx === 0 || idx === 3) && activeCategory === "All" ? "md:col-span-2" : ""
                }
              >
                <SpotlightCard
                  spotlightColor={project.color}
                  intensity={0.14}
                  borderGlow={0.55}
                  spotlightSize={280}
                  onClick={() => setOpenProject(project)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setOpenProject(project);
                    }
                  }}
                  style={{
                    "--spotlight-card-surface": "rgba(30, 26, 58, 0.85)",
                    "--spotlight-card-border": "rgba(254, 249, 239, 0.1)",
                    "--spotlight-card-shadow": "0 16px 36px -20px rgba(10, 8, 24, 0.7)",
                  }}
                  className="group flex h-full cursor-pointer flex-col justify-between rounded-2xl p-6 sm:p-8"
                >
                  <div>
                    {/* Category & Crystal Marker Row */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 rounded-md border border-[#fef9ef]/10 bg-[#27224a]/70 px-2.5 py-1 text-xs font-medium text-[#fef9ef]">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: project.color }}
                        />
                        {project.accentBadge}
                      </span>

                      <span className="font-mono text-xs text-[#9e95b8]">
                        {project.category}
                      </span>
                    </div>

                    {/* Title & Subtitle */}
                    <h3 className="mt-4 font-serif text-xl font-medium tracking-tight text-[#fef9ef] sm:text-2xl">
                      {project.title}
                    </h3>
                    <p className="mt-1 text-sm font-medium" style={{ color: project.color }}>
                      {project.subtitle}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-[#d4cde3]/85">
                      {project.description}
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-6 border-t border-[#fef9ef]/10 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-1.5">
                        {project.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-[#fef9ef]/10 bg-[#17142e]/60 px-2.5 py-1 font-mono text-xs text-[#d4cde3]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-3">
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`View ${project.title} on GitHub`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#fef9ef]/15 bg-[#17142e]/70 text-[#d4cde3] transition-colors duration-150 hover:border-amber-300/45 hover:text-[#fef9ef]"
                        >
                          <GitHubIcon size={16} />
                        </a>

                        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-300">
                          <span>Details</span>
                          <ChevronRight size={15} strokeWidth={1.75} />
                        </span>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {extraItems.length > 0 && (
          <div className="mt-12 border-t border-[#fef9ef]/10 pt-10">
            <h3 className="font-serif text-xl font-medium text-[#fef9ef]">
              Additional uploaded works
            </h3>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {extraItems.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-2xl border border-[#fef9ef]/10 bg-[#1e1a3a]/85 p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-amber-300">{entry.category}</span>
                    {entry.link && (
                      <a
                        href={entry.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-[#d4cde3] hover:text-[#fef9ef]"
                      >
                        Open link
                      </a>
                    )}
                  </div>
                  <h4 className="mt-2 font-serif text-lg font-medium text-[#fef9ef]">
                    {entry.title}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#d4cde3]/85">
                    {entry.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Accessible Project Detail Modal */}
      <AnimatePresence>
        {openProject && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 bg-[#0d0b1a]/80 backdrop-blur-sm"
              onClick={() => setOpenProject(null)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-project-title"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-4 top-[8%] z-50 mx-auto max-h-[84vh] max-w-2xl overflow-y-auto rounded-2xl border border-[#fef9ef]/15 bg-[#1a1636] p-6 shadow-2xl sm:inset-x-auto sm:p-8"
            >
              <button
                type="button"
                onClick={() => setOpenProject(null)}
                className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-lg border border-[#fef9ef]/15 bg-[#27224a]/70 text-[#d4cde3] transition-colors hover:text-[#fef9ef]"
                aria-label="Close modal"
              >
                <X size={16} strokeWidth={1.75} />
              </button>

              <span className="inline-flex items-center gap-2 rounded-md border border-[#fef9ef]/10 bg-[#27224a] px-2.5 py-1 text-xs font-medium text-[#fef9ef]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: openProject.color }}
                />
                {openProject.accentBadge}
              </span>

              <h3 id="modal-project-title" className="mt-3 font-serif text-2xl font-medium text-[#fef9ef] sm:text-3xl">
                {openProject.title}
              </h3>
              <p className="mt-1 text-sm font-medium" style={{ color: openProject.color }}>
                {openProject.subtitle}
              </p>

              <div className="mt-5 rounded-xl border border-[#fef9ef]/10 bg-[#15132b]/80 p-4">
                <p className="text-sm leading-relaxed text-[#d4cde3]">
                  {openProject.description}
                </p>
              </div>

              <div className="mt-6">
                <h4 className="text-xs font-medium text-[#9e95b8]">Key highlights</h4>
                <div className="mt-2.5 space-y-2.5">
                  {openProject.highlights.map((h, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl border border-[#fef9ef]/10 bg-[#17142e]/60 p-3 text-sm text-[#d4cde3]"
                    >
                      <Check
                        size={16}
                        strokeWidth={1.75}
                        className="mt-0.5 shrink-0"
                        style={{ color: openProject.color }}
                      />
                      <span className="leading-snug">{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <h4 className="text-xs font-medium text-[#9e95b8]">Built with</h4>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {openProject.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[#fef9ef]/10 bg-[#27224a]/60 px-2.5 py-1 font-mono text-xs text-[#fef9ef]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3 border-t border-[#fef9ef]/10 pt-5">
                <a
                  href={openProject.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#fbbf24] px-4 text-xs font-semibold text-[#15132b] transition-colors hover:bg-amber-300"
                >
                  <GitHubIcon size={16} />
                  <span>View on GitHub</span>
                </a>

                <button
                  type="button"
                  onClick={() => setOpenProject(null)}
                  className="h-10 rounded-lg border border-[#fef9ef]/15 bg-[#27224a]/60 px-4 text-xs font-medium text-[#fef9ef] transition-colors hover:bg-[#27224a]"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
