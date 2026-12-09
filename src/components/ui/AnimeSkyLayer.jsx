"use client";

import { useEffect, useRef } from "react";
import { useSeason } from "@/components/ui/MotionShell";

const SEASON_PALETTES = {
  spring: ["rgba(249, 168, 212, 0.45)", "rgba(251, 207, 232, 0.38)", "rgba(253, 224, 71, 0.3)"],
  summer: ["rgba(253, 224, 71, 0.65)", "rgba(134, 239, 172, 0.52)", "rgba(253, 186, 116, 0.5)"],
  autumn: ["rgba(251, 146, 60, 0.46)", "rgba(245, 158, 11, 0.42)", "rgba(234, 88, 12, 0.38)"],
  winter: ["rgba(254, 249, 239, 0.55)", "rgba(224, 231, 255, 0.48)", "rgba(196, 181, 253, 0.35)"],
};

function drawSakuraPetal(ctx, size) {
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.78, -size * 0.32, size * 0.65, size * 0.62, 0, size * 0.85);
  ctx.bezierCurveTo(-size * 0.65, size * 0.62, -size * 0.78, -size * 0.32, 0, -size);
  ctx.fill();
}

function drawMapleLeaf(ctx, size) {
  ctx.beginPath();
  ctx.moveTo(0, -size * 1.15);
  ctx.lineTo(size * 0.25, -size * 0.55);
  ctx.lineTo(size * 0.92, -size * 0.62);
  ctx.lineTo(size * 0.52, -size * 0.12);
  ctx.lineTo(size * 1.05, size * 0.18);
  ctx.lineTo(size * 0.38, size * 0.42);
  ctx.lineTo(size * 0.52, size * 0.88);
  ctx.lineTo(0.06 * size, size * 0.56);
  ctx.lineTo(0, size * 1.08);
  ctx.lineTo(-0.06 * size, size * 0.56);
  ctx.lineTo(-size * 0.52, size * 0.88);
  ctx.lineTo(-size * 0.38, size * 0.42);
  ctx.lineTo(-size * 1.05, size * 0.18);
  ctx.lineTo(-size * 0.52, -size * 0.12);
  ctx.lineTo(-size * 0.92, -size * 0.62);
  ctx.lineTo(-size * 0.25, -size * 0.55);
  ctx.closePath();
  ctx.fill();
}

function drawSnowflake(ctx, size, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  for (let arm = 0; arm < 3; arm++) {
    const a = (arm * Math.PI) / 3;
    const dx = Math.cos(a) * size * 0.75;
    const dy = Math.sin(a) * size * 0.75;
    ctx.moveTo(-dx, -dy);
    ctx.lineTo(dx, dy);
  }
  ctx.stroke();
}

function drawFirefly(ctx, size, now, phase, color) {
  const pulse = 0.55 + Math.sin(now * 0.004 + phase) * 0.45;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.8, size * 0.32), 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = pulse * 0.22;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.85, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export default function AnimeSkyLayer() {
  const canvasRef = useRef(null);
  const { season } = useSeason();
  const seasonRef = useRef(season);

  useEffect(() => {
    seasonRef.current = season;
  }, [season]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let lastY = window.scrollY;
    let scrollVelocity = 0;
    let smoothedVelocity = 0;

    const stars = Array.from({ length: 54 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.001 + Math.random() * 0.002,
      tint:
        Math.random() > 0.7
          ? "rgba(253, 224, 71, 0.85)"
          : Math.random() > 0.4
          ? "rgba(196, 181, 253, 0.75)"
          : "rgba(254, 249, 239, 0.8)",
    }));

    const particles = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 5 + Math.random() * 5,
      vx: -0.35 - Math.random() * 0.4,
      vy: 0.3 + Math.random() * 0.45,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      swayPhase: i * 0.9,
      variantIdx: i % 3,
    }));

    const comets = [];
    let lastChapterTrigger = -1;

    function spawnComet(forceX) {
      if (reducedMotion || comets.length >= 3) return;
      comets.push({
        x: forceX ?? width * (0.45 + Math.random() * 0.5),
        y: Math.random() * height * 0.42,
        vx: -9 - Math.random() * 4,
        vy: 3.8 + Math.random() * 2.2,
        len: 95 + Math.random() * 65,
        life: 0,
        maxLife: 48 + Math.random() * 20,
      });
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function onScroll() {
      const currentY = window.scrollY;
      const delta = currentY - lastY;
      lastY = currentY;
      scrollVelocity = Math.max(-45, Math.min(45, delta));

      const chapterIndex = Math.floor(currentY / Math.max(420, height * 0.65));
      if (chapterIndex !== lastChapterTrigger && chapterIndex > 0) {
        lastChapterTrigger = chapterIndex;
        spawnComet();
      }
    }

    let ambientTimer = 0;

    function render(now) {
      ctx.clearRect(0, 0, width, height);
      const currentSeason = seasonRef.current;
      const palette = SEASON_PALETTES[currentSeason] || SEASON_PALETTES.autumn;

      smoothedVelocity += (scrollVelocity - smoothedVelocity) * 0.1;
      scrollVelocity *= 0.88;

      for (const s of stars) {
        const twinkle = reducedMotion ? 0.6 : 0.38 + Math.sin(now * s.speed + s.phase) * 0.45;
        ctx.fillStyle = s.tint;
        ctx.globalAlpha = Math.max(0.15, twinkle);
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion) {
        ambientTimer += 1;
        if (ambientTimer > 290) {
          ambientTimer = 0;
          spawnComet();
        }
      }

      for (let i = comets.length - 1; i >= 0; i--) {
        const c = comets[i];
        c.x += c.vx;
        c.y += c.vy;
        c.life += 1;

        const progress = c.life / c.maxLife;
        const alpha = progress < 0.2 ? progress / 0.2 : Math.max(0, 1 - (progress - 0.2) / 0.8);

        const grad = ctx.createLinearGradient(c.x, c.y, c.x - c.vx * 8, c.y - c.vy * 8);
        grad.addColorStop(0, `rgba(254, 249, 239, ${alpha * 0.9})`);
        grad.addColorStop(0.4, `rgba(251, 146, 60, ${alpha * 0.42})`);
        grad.addColorStop(1, "rgba(251, 191, 36, 0)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x - c.vx * 8, c.y - c.vy * 8);
        ctx.stroke();

        ctx.fillStyle = `rgba(254, 249, 239, ${alpha})`;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 1.8, 0, Math.PI * 2);
        ctx.fill();

        if (c.life >= c.maxLife) {
          comets.splice(i, 1);
        }
      }

      const windBoost = reducedMotion ? 0 : Math.abs(smoothedVelocity) * 0.08;
      const windPushX = reducedMotion ? 0 : -smoothedVelocity * 0.05;

      for (const p of particles) {
        const color = palette[p.variantIdx];
        if (!reducedMotion) {
          if (currentSeason === "summer") {
            p.x += Math.sin(now * 0.0014 + p.swayPhase) * 0.35 + windPushX * 0.6;
            p.y -= 0.24 + Math.cos(now * 0.001 + p.swayPhase) * 0.16;
          } else if (currentSeason === "winter") {
            p.x += Math.sin(now * 0.0012 + p.swayPhase) * 0.25 + windPushX * 0.7;
            p.y += p.vy * 0.85 + windBoost * 0.35;
            p.angle += p.spin * 0.45;
          } else {
            p.x += p.vx * (1 + windBoost * 0.4) + windPushX + Math.sin(now * 0.0015 + p.swayPhase) * 0.32;
            p.y += p.vy + windBoost * 0.45;
            p.angle += p.spin * (1 + windBoost * 0.5);
          }

          if (p.x < -30) p.x = width + 30;
          if (p.x > width + 30) p.x = -30;
          if (p.y > height + 30) p.y = -30;
          if (p.y < -30) p.y = height + 30;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = color;

        if (currentSeason === "autumn") {
          drawMapleLeaf(ctx, p.size);
        } else if (currentSeason === "winter") {
          drawSnowflake(ctx, p.size, color);
        } else if (currentSeason === "summer") {
          drawFirefly(ctx, p.size, now, p.swayPhase, color);
        } else {
          drawSakuraPetal(ctx, p.size);
        }

        ctx.restore();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
