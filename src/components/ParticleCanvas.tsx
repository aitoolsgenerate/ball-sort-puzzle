import React, { useEffect, useRef } from 'react';
import { ThemeDef } from '../game/types';

interface ParticleCanvasProps {
  particleType: ThemeDef['particleType'];
  reducedMotion?: boolean;
  confettiTrigger?: number;
}

interface AmbientParticle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  color: string;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vrot: number;
  color: string;
  life: number;
}

const CONFETTI_COLORS = [
  '#facc15',
  '#f43f5e',
  '#38bdf8',
  '#4ade80',
  '#c084fc',
  '#fb923c',
  '#f472b6',
  '#ffffff',
];

export const ParticleCanvas: React.FC<ParticleCanvasProps> = ({
  particleType,
  reducedMotion = false,
  confettiTrigger = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const confettiRef = useRef<ConfettiPiece[]>([]);
  const lastTriggerRef = useRef<number>(confettiTrigger);

  // Spawn celebration confetti burst
  useEffect(() => {
    if (confettiTrigger > lastTriggerRef.current) {
      lastTriggerRef.current = confettiTrigger;
      const canvas = canvasRef.current;
      const w = canvas ? canvas.clientWidth : window.innerWidth;
      const h = canvas ? canvas.clientHeight : window.innerHeight;
      const pieces: ConfettiPiece[] = [];
      for (let i = 0; i < 110; i++) {
        const fromLeft = i % 2 === 0;
        pieces.push({
          x: fromLeft ? w * 0.18 : w * 0.82,
          y: h * 0.48,
          vx: (fromLeft ? 1 : -1) * (2.2 + Math.random() * 6.5) + (Math.random() - 0.5) * 4,
          vy: -(6.5 + Math.random() * 8.5),
          w: 6 + Math.random() * 7,
          h: 4 + Math.random() * 5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          life: 1,
        });
      }
      // Also center fountain
      for (let i = 0; i < 45; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
        const speed = 5 + Math.random() * 9;
        pieces.push({
          x: w * 0.5,
          y: h * 0.36,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          w: 5 + Math.random() * 6,
          h: 4 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.28,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          life: 1,
        });
      }
      confettiRef.current = [...confettiRef.current, ...pieces];
    }
  }, [confettiTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const paletteByType: Record<ThemeDef['particleType'], string[]> = {
      stars: ['#ffffff', '#bae6fd', '#e0e7ff', '#fef08a'],
      neon: ['#22d3ee', '#f43f5e', '#34d399', '#818cf8'],
      snow: ['#ffffff', '#e0f2fe', '#f8fafc'],
      bubbles: ['#bae6fd', '#99f6e4', '#e0f2fe'],
      candy: ['#f9a8d4', '#fde047', '#fdba74', '#d8b4fe'],
      nature: ['#bef264', '#fef08a', '#86efac'],
      magic: ['#e879f9', '#fde047', '#a5b4fc', '#f5d0fe'],
      gold: ['#fde68a', '#fbbf24', '#fef3c7', '#f59e0b'],
    };

    const countByType: Record<ThemeDef['particleType'], number> = {
      stars: 70,
      neon: 28,
      snow: 64,
      bubbles: 34,
      candy: 34,
      nature: 34,
      magic: 42,
      gold: 40,
    };

    const particles: AmbientParticle[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const initParticles = () => {
      particles.length = 0;
      const palette = paletteByType[particleType];
      const count = countByType[particleType];
      for (let i = 0; i < count; i++) {
        const isSnow = particleType === 'snow';
        const isBubbles = particleType === 'bubbles';
        const isStars = particleType === 'stars';
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: isSnow
            ? 1.5 + Math.random() * 3.2
            : isBubbles
            ? 3 + Math.random() * 8
            : isStars
            ? 0.8 + Math.random() * 2.1
            : 2 + Math.random() * 4.5,
          vx: isStars ? 0 : (Math.random() - 0.5) * (isSnow ? 0.55 : 0.35),
          vy: isSnow
            ? 0.6 + Math.random() * 1.15
            : isBubbles
            ? -(0.35 + Math.random() * 0.85)
            : isStars
            ? 0
            : -(0.12 + Math.random() * 0.35),
          alpha: isStars ? 0.25 + Math.random() * 0.7 : 0.2 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          color: palette[i % palette.length],
        });
      }
    };

    resize();
    initParticles();

    let time = 0;
    const render = () => {
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Ambient particles
      for (const p of particles) {
        if (!reducedMotion) {
          if (particleType === 'snow') {
            p.x += p.vx + Math.sin(time + p.phase) * 0.35;
            p.y += p.vy;
            if (p.y > height + 10) {
              p.y = -10;
              p.x = Math.random() * width;
            }
          } else if (particleType === 'bubbles') {
            p.x += Math.sin(time * 1.2 + p.phase) * 0.4;
            p.y += p.vy;
            if (p.y < -15) {
              p.y = height + 15;
              p.x = Math.random() * width;
            }
          } else if (particleType !== 'stars') {
            p.x += p.vx + Math.sin(time * 0.6 + p.phase) * 0.18;
            p.y += p.vy;
            if (p.y < -20) {
              p.y = height + 20;
              p.x = Math.random() * width;
            }
          }
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
        }

        const twinkle =
          particleType === 'stars' || particleType === 'gold' || particleType === 'magic'
            ? 0.45 + 0.55 * Math.sin(time * 2.1 + p.phase)
            : 1;

        ctx.save();
        ctx.globalAlpha = p.alpha * twinkle;

        if (particleType === 'bubbles') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.globalAlpha = p.alpha * 0.6;
          ctx.beginPath();
          ctx.arc(p.x - p.r * 0.32, p.y - p.r * 0.32, Math.max(1, p.r * 0.22), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();

          if (particleType === 'neon' || particleType === 'magic' || particleType === 'gold') {
            ctx.globalAlpha = p.alpha * twinkle * 0.25;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Confetti burst
      const confetti = confettiRef.current;
      if (confetti.length > 0) {
        for (let i = confetti.length - 1; i >= 0; i--) {
          const c = confetti[i];
          c.x += c.vx;
          c.y += c.vy;
          c.vy += 0.24; // gravity
          c.vx *= 0.99;
          c.rot += c.vrot;
          c.life -= 0.008;

          if (c.life <= 0 || c.y > height + 30) {
            confetti.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot);
          ctx.globalAlpha = Math.max(0, Math.min(1, c.life * 1.4));
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    const handleResize = () => {
      resize();
      initParticles();
    };

    window.addEventListener('resize', handleResize);
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.cancelAnimationFrame(rafId);
    };
  }, [particleType, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
};
