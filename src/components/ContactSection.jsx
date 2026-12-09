"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Mail } from "lucide-react";
import SpotlightCard from "@/components/ui/SpotlightCard/SpotlightCard";
import { personalInfo } from "@/data/portfolioData";

const FIELD_LIMITS = {
  name: 100,
  email: 254,
  message: 1000,
};

export default function ContactSection() {
  const shouldReduceMotion = useReducedMotion();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
    _honey: "",
  });
  const [status, setStatus] = useState("idle");
  const [errors, setErrors] = useState({});

  function validate() {
    const e = {};
    if (!formData.name.trim() || formData.name.length > FIELD_LIMITS.name) {
      e.name = `Name is required (max ${FIELD_LIMITS.name} characters)`;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email) || formData.email.length > FIELD_LIMITS.email) {
      e.email = "Please provide a valid email address";
    }
    if (
      !formData.message.trim() ||
      formData.message.length < 10 ||
      formData.message.length > FIELD_LIMITS.message
    ) {
      e.message = `Message must be between 10 and ${FIELD_LIMITS.message} characters`;
    }
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (formData._honey) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          message: formData.message.trim(),
        }),
      });

      if (res.ok) {
        setStatus("sent");
        setFormData({ name: "", email: "", message: "", _honey: "" });
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  return (
    <section id="contact" className="relative scroll-mt-16 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-4xl">
        {/* Section Header */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 text-center"
        >
          <p className="text-sm font-medium text-amber-300">Open to collaboration</p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.015em] text-[#fef9ef] sm:text-5xl">
            Get in touch
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-[#d4cde3]/80">
            Reach out regarding platform engineering, distributed systems, research collaboration, or software roles.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-5">
          {/* Left Profiles Card */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-2"
          >
            <SpotlightCard
              spotlightColor="#fbbf24"
              intensity={0.12}
              borderGlow={0.4}
              style={{
                "--spotlight-card-surface": "rgba(30, 26, 58, 0.85)",
                "--spotlight-card-border": "rgba(254, 249, 239, 0.1)",
                "--spotlight-card-shadow": "0 16px 36px -20px rgba(10, 8, 24, 0.7)",
              }}
              className="h-full rounded-2xl p-6"
            >
              <h3 className="font-serif text-lg font-medium text-[#fef9ef]">
                Direct channels
              </h3>

              <div className="mt-5 space-y-3">
                <a
                  href={`mailto:${personalInfo.email}`}
                  className="flex items-center gap-3 rounded-xl border border-[#fef9ef]/10 bg-[#17142e]/60 p-3 transition-colors duration-150 hover:border-amber-300/35 hover:bg-[#27224a]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-300/10 text-amber-300">
                    <Mail size={18} strokeWidth={1.5} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-[#9e95b8]">Email</div>
                    <div className="truncate text-xs font-medium text-[#fef9ef]">
                      {personalInfo.email}
                    </div>
                  </div>
                </a>

                <a
                  href={personalInfo.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-[#fef9ef]/10 bg-[#17142e]/60 p-3 transition-colors duration-150 hover:border-amber-300/35 hover:bg-[#27224a]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-300/10 text-amber-300">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-[#9e95b8]">GitHub</div>
                    <div className="truncate text-xs font-medium text-[#fef9ef]">
                      github.com/tanXnyx
                    </div>
                  </div>
                </a>

                <a
                  href={personalInfo.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-[#fef9ef]/10 bg-[#17142e]/60 p-3 transition-colors duration-150 hover:border-amber-300/35 hover:bg-[#27224a]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-300/10 text-amber-300">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-[#9e95b8]">LinkedIn</div>
                    <div className="truncate text-xs font-medium text-[#fef9ef]">
                      in/tanmayswain
                    </div>
                  </div>
                </a>
              </div>
            </SpotlightCard>
          </motion.div>

          {/* Right Form Card */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-3"
          >
            <SpotlightCard
              spotlightColor="#c4b5fd"
              intensity={0.1}
              borderGlow={0.35}
              style={{
                "--spotlight-card-surface": "rgba(30, 26, 58, 0.85)",
                "--spotlight-card-border": "rgba(254, 249, 239, 0.1)",
                "--spotlight-card-shadow": "0 16px 36px -20px rgba(10, 8, 24, 0.7)",
              }}
              className="rounded-2xl p-6 sm:p-8"
            >
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="sr-only" aria-hidden="true">
                  <input
                    type="text"
                    name="_honey"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData._honey}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label htmlFor="name" className="mb-1.5 block text-xs font-medium text-[#d4cde3]">
                    Your name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    maxLength={FIELD_LIMITS.name}
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Alex Morgan"
                    className="w-full rounded-lg border border-[#fef9ef]/15 bg-[#15132b] px-4 py-2.5 text-sm text-[#fef9ef] placeholder-[#9e95b8]/60 transition-colors focus:border-amber-300"
                  />
                  {errors.name && <p className="mt-1 text-xs text-rose-300">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-[#d4cde3]">
                    Email address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    maxLength={FIELD_LIMITS.email}
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="alex@company.com"
                    className="w-full rounded-lg border border-[#fef9ef]/15 bg-[#15132b] px-4 py-2.5 text-sm text-[#fef9ef] placeholder-[#9e95b8]/60 transition-colors focus:border-amber-300"
                  />
                  {errors.email && <p className="mt-1 text-xs text-rose-300">{errors.email}</p>}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="message" className="text-xs font-medium text-[#d4cde3]">
                      Message
                    </label>
                    <span className="font-mono text-xs tabular-nums text-[#9e95b8]">
                      {formData.message.length}/{FIELD_LIMITS.message}
                    </span>
                  </div>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    maxLength={FIELD_LIMITS.message}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Project or inquiry details"
                    className="w-full resize-none rounded-lg border border-[#fef9ef]/15 bg-[#15132b] px-4 py-2.5 text-sm text-[#fef9ef] placeholder-[#9e95b8]/60 transition-colors focus:border-amber-300"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-rose-300">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="h-11 w-full rounded-lg bg-[#fbbf24] text-sm font-semibold text-[#15132b] transition-colors duration-150 hover:bg-amber-300 active:scale-[0.99] disabled:opacity-60"
                >
                  {status === "sending" ? "Sending message" : "Send message"}
                </button>

                <AnimatePresence>
                  {status === "sent" && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="rounded-lg border border-emerald-300/30 bg-emerald-950/30 p-3 text-center text-xs font-medium text-emerald-200"
                    >
                      Message received successfully
                    </motion.div>
                  )}
                  {status === "error" && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="rounded-lg border border-rose-300/30 bg-rose-950/30 p-3 text-center text-xs font-medium text-rose-200"
                    >
                      Unable to send message right now
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </SpotlightCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
