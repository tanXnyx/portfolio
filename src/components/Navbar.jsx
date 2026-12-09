"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useSpring, useReducedMotion } from "motion/react";
import { Menu, X, Download, Mail } from "lucide-react";
import { navLinks, personalInfo } from "@/data/portfolioData";

const SECTION_STORAGE_KEY = "starberry_active_section";

export default function Navbar() {
  const [activeSection, setActiveSection] = useState("#home");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resumeAvailable, setResumeAvailable] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const isRestoringRef = useRef(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/resume?meta=1", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) {
          setResumeAvailable(Boolean(data?.available));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  const lastTrackedIdRef = useRef("home");

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const validIds = new Set(navLinks.map((l) => l.href.slice(1)));
    const hashId = window.location.hash ? window.location.hash.slice(1) : "";
    let savedId = "";
    try {
      savedId = window.sessionStorage.getItem(SECTION_STORAGE_KEY) || "";
    } catch {
      savedId = "";
    }

    const targetId = validIds.has(hashId)
      ? hashId
      : validIds.has(savedId)
      ? savedId
      : "home";

    function snapToTarget(id) {
      if (id === "home") {
        window.scrollTo({ top: 0, behavior: "instant" });
        setActiveSection("#home");
        lastTrackedIdRef.current = "home";
        setScrolled(false);
        return;
      }

      const el = document.getElementById(id);
      if (el) {
        const top = Math.max(0, el.offsetTop - 16);
        window.scrollTo({ top, behavior: "instant" });
        setActiveSection(`#${id}`);
        lastTrackedIdRef.current = id;
        setScrolled(top > 24);
      }
    }

    const rafId = window.requestAnimationFrame(() => snapToTarget(targetId));
    const settleTimer = window.setTimeout(() => {
      if (targetId !== "home") snapToTarget(targetId);
      isRestoringRef.current = false;
    }, 180);

    function handleScroll() {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (isRestoringRef.current) return;

      let currentId = "home";
      if (y >= 140) {
        const sections = navLinks.map((l) => l.href.slice(1));
        const threshold = Math.min(220, window.innerHeight * 0.42);
        for (let i = sections.length - 1; i >= 0; i--) {
          const el = document.getElementById(sections[i]);
          if (el && el.getBoundingClientRect().top <= threshold) {
            currentId = sections[i];
            break;
          }
        }
      }

      if (lastTrackedIdRef.current !== currentId) {
        lastTrackedIdRef.current = currentId;
        setActiveSection(`#${currentId}`);
        try {
          window.sessionStorage.setItem(SECTION_STORAGE_KEY, currentId);
        } catch {
          // Ignore storage quota / privacy restriction
        }
        const cleanUrl =
          currentId === "home"
            ? window.location.pathname + window.location.search
            : `#${currentId}`;
        window.history.replaceState(null, "", cleanUrl);
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  function handleNav(e, href) {
    e.preventDefault();
    setMobileOpen(false);
    const id = href.slice(1);
    lastTrackedIdRef.current = id;
    setActiveSection(href);
    try {
      window.sessionStorage.setItem(SECTION_STORAGE_KEY, id);
    } catch {
      // Ignore storage failures
    }
    const nextUrl =
      id === "home" ? window.location.pathname + window.location.search : `#${id}`;
    window.history.replaceState(null, "", nextUrl);

    if (id === "home") {
      window.scrollTo({ top: 0, behavior: shouldReduceMotion ? "auto" : "smooth" });
      return;
    }

    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth", block: "start" });
    }
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <motion.header
        initial={shouldReduceMotion ? { opacity: 1 } : { y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`pointer-events-auto relative w-full max-w-4xl overflow-hidden rounded-2xl border px-4 py-2 transition-[background-color,border-color,box-shadow] duration-200 ${
          scrolled
            ? "border-[#fef9ef]/15 bg-[#15132b]/90 shadow-lg shadow-[#0a0817]/40 backdrop-blur-xl"
            : "border-[#fef9ef]/10 bg-[#1a1636]/75 backdrop-blur-lg"
        }`}
      >
        <nav className="flex items-center justify-between gap-4" aria-label="Primary Navigation">
          <a
            href="#home"
            onClick={(e) => handleNav(e, "#home")}
            aria-label="Back to top"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#fbbf24] font-serif text-sm font-semibold text-[#15132b] transition-colors hover:bg-amber-300 active:scale-[0.97]"
          >
            TS
          </a>

          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNav(e, link.href)}
                  className={`relative rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                    isActive ? "text-amber-300" : "text-[#d4cde3] hover:text-[#fef9ef]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-lg border border-amber-300/25 bg-amber-300/10"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 400, damping: 30 }
                      }
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {resumeAvailable ? (
              <a
                href={personalInfo.resumeUrl}
                download="Tanmay_Kumar_Swain_Resume.pdf"
                className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-[#fbbf24] px-3.5 text-xs font-semibold text-[#15132b] transition-colors duration-150 hover:bg-amber-300 active:scale-[0.97]"
              >
                <span>Resume</span>
                <Download size={14} strokeWidth={1.75} />
              </a>
            ) : (
              <a
                href="#contact"
                onClick={(e) => handleNav(e, "#contact")}
                className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-[#fbbf24] px-3.5 text-xs font-semibold text-[#15132b] transition-colors duration-150 hover:bg-amber-300 active:scale-[0.97]"
              >
                <span>Request Resume</span>
                <Mail size={14} strokeWidth={1.75} />
              </a>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#fef9ef]/15 bg-[#27224a]/70 text-[#fef9ef] md:hidden"
              aria-label="Toggle Navigation"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={16} strokeWidth={1.75} /> : <Menu size={16} strokeWidth={1.75} />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2.5 flex flex-col gap-1 border-t border-[#fef9ef]/10 pt-2.5 md:hidden"
            >
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNav(e, link.href)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    activeSection === link.href
                      ? "bg-amber-300/15 text-amber-300"
                      : "text-[#d4cde3] hover:text-[#fef9ef]"
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          className="absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-gradient-to-r from-amber-300 via-orange-400 to-emerald-200"
          style={{ scaleX: shouldReduceMotion ? 1 : smoothProgress }}
          aria-hidden="true"
        />
      </motion.header>
    </div>
  );
}
