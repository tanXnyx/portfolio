import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ProjectsBento from "@/components/ProjectsBento";
import SkillsMatrix from "@/components/SkillsMatrix";
import ExperienceTimeline from "@/components/ExperienceTimeline";
import ContactSection from "@/components/ContactSection";
import AnimeSkyLayer from "@/components/ui/AnimeSkyLayer";
import ChapterDivider from "@/components/ui/ChapterDivider";
import MotionShell from "@/components/ui/MotionShell";

export default function Home() {
  return (
    <MotionShell>
      <div
        className="relative min-h-screen overflow-x-clip text-[#fef9ef]"
        style={{
          background:
            "linear-gradient(180deg, #16142e 0%, #1d193b 34%, #251e48 68%, #16142e 100%)",
        }}
      >
        {/* Full-Page Scroll-Reactive Anime Starlight & Blossom Canvas */}
        <AnimeSkyLayer />

        <Navbar />

        <main className="relative z-10">
          <Hero />
          <ChapterDivider chapter="01" label="Works" />
          <ProjectsBento />
          <ChapterDivider chapter="02" label="Disciplines" />
          <SkillsMatrix />
          <ChapterDivider chapter="03" label="Chronicle" />
          <ExperienceTimeline />
          <ChapterDivider chapter="04" label="Dispatch" />
          <ContactSection />
        </main>

        {/* Quiet Footer */}
        <footer className="relative z-10 border-t border-[#fef9ef]/10 bg-[#131126]/80 px-6 py-10">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#fbbf24] font-serif text-xs font-semibold text-[#15132b]">
                TS
              </span>
              <span className="text-xs font-medium text-[#d4cde3]">
                Tanmay Kumar Swain &copy; 2026
              </span>
            </div>

            <span className="text-xs text-[#9e95b8]">
              Deloitte India Platform Development Intern · Bhubaneswar
            </span>
          </div>
        </footer>
      </div>
    </MotionShell>
  );
}
