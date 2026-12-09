"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import BlurText from "@/components/ui/BlurText/BlurText";
import Magnet from "@/components/ui/Magnet/Magnet";
import { personalInfo } from "@/data/portfolioData";

const StarberryScene = dynamic(() => import("@/components/canvas/StarberryScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[360px] w-full items-center justify-center sm:h-[440px]">
      <div className="h-32 w-32 rounded-full border border-amber-300/20 bg-[#1e1a3a]/40" />
    </div>
  ),
});

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();

  function handleCrystalSelect() {
    const el = document.getElementById("projects");
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth" });
    }
  }

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center px-6 pt-28 pb-16 sm:pt-32 sm:pb-24"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-12 lg:gap-8">
        {/* Left Calm Space — Editorial Serif Typography & Two Primary Actions */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 min-w-0 text-left lg:col-span-6"
        >
          <p className="text-sm font-medium text-amber-300">
            Platform Engineering Intern at Deloitte India
          </p>

          <div className="mt-3">
            <BlurText
              as="h1"
              text={personalInfo.name}
              delay={75}
              stepDuration={0.42}
              animateBy="words"
              direction="bottom"
              blur={6}
              distance={22}
              trigger="load"
              className="font-serif text-4xl font-medium leading-[1.06] tracking-[-0.02em] text-[#fef9ef] sm:text-6xl"
            />
          </div>

          <p className="mt-4 font-serif text-xl font-normal text-[#d4cde3] sm:text-2xl">
            {personalInfo.role}
          </p>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#d4cde3]/85">
            Building internal developer platforms, AI incident observability tools, and
            distributed C++20 and Java systems. Peer-reviewed research author accepted at{" "}
            <span className="font-medium text-[#fef9ef]">IEEE OAIC 2026</span>.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Magnet padding={60} magnetStrength={4} maxOffset={10}>
              <a
                href="#projects"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#fbbf24] px-5 text-sm font-semibold text-[#15132b] shadow-sm transition-colors duration-150 hover:bg-amber-300 active:scale-[0.98]"
              >
                <span>Explore works</span>
                <ArrowRight size={16} strokeWidth={1.75} />
              </a>
            </Magnet>

            <a
              href="#contact"
              className="inline-flex h-11 items-center rounded-lg border border-[#fef9ef]/20 bg-[#1e1a3a]/80 px-5 text-sm font-medium text-[#fef9ef] transition-colors duration-150 hover:border-amber-300/45 hover:bg-[#27224a] active:scale-[0.98]"
            >
              Contact
            </a>

            <a
              href={personalInfo.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#fef9ef]/15 bg-[#1e1a3a]/60 text-[#d4cde3] transition-colors duration-150 hover:border-amber-300/45 hover:text-[#fef9ef]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
            </a>
          </div>
        </motion.div>

        {/* Right Interactive React Three Fiber Starberry Dusk Diorama */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 min-w-0 lg:col-span-6"
        >
          <StarberryScene onSelectProject={handleCrystalSelect} />
        </motion.div>
      </div>
    </section>
  );
}
