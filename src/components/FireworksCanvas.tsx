import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  spark: boolean;
}

export interface BurstEvent {
  id: number;
  x?: number;
  y?: number;
}

interface FireworksCanvasProps {
  burstEvent: BurstEvent | null;
  ambient?: boolean;
  className?: string;
}

const COLORS = ['#F4A7C3', '#E86F9E', '#F0CFA8', '#FFF5F8', '#FFB8D2', '#F8D7B0', '#FF85B3'];

export default function FireworksCanvas({
  burstEvent,
  ambient = false,
  className = '',
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const spawnBurstRef = useRef<((x?: number, y?: number, dense?: boolean) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, rect.width * dpr);
      canvas.height = Math.max(1, rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const spawnBurst = (cx?: number, cy?: number, dense = true) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const x = cx ?? rect.width * (0.15 + Math.random() * 0.7);
      const y = cy ?? rect.height * (0.14 + Math.random() * 0.45);
      const count = prefersReduced ? 14 : dense ? 48 : 26;
      const primary = COLORS[Math.floor(Math.random() * COLORS.length)];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = (dense ? 1.8 : 1.1) + Math.random() * (dense ? 4.2 : 2.6);
        particlesRef.current.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.55,
          life: 0,
          maxLife: 48 + Math.random() * 38,
          size: 1.5 + Math.random() * 2.4,
          color: Math.random() > 0.35 ? primary : COLORS[Math.floor(Math.random() * COLORS.length)],
          spark: i % 3 === 0,
        });
      }
    };

    spawnBurstRef.current = spawnBurst;

    const tick = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      const next: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += 1;
        if (p.life >= p.maxLife) continue;
        p.px = p.x;
        p.py = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.048;
        p.vx *= 0.982;
        const progress = p.life / p.maxLife;
        const alpha = Math.max(0, 1 - progress);

        ctx.globalAlpha = alpha * 0.55;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 0.7;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.spark ? '#FFF5F8' : p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - progress * 0.35), 0, Math.PI * 2);
        ctx.fill();
        next.push(p);
      }
      particlesRef.current = next;
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', resize);

    let ambientTimer: number | null = null;
    if (ambient && !prefersReduced) {
      ambientTimer = window.setInterval(() => {
        spawnBurst(undefined, undefined, false);
      }, 3400);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      if (ambientTimer) window.clearInterval(ambientTimer);
      window.removeEventListener('resize', resize);
      spawnBurstRef.current = null;
    };
  }, [ambient]);

  useEffect(() => {
    if (!burstEvent || !spawnBurstRef.current) return;
    const spawn = spawnBurstRef.current;
    if (typeof burstEvent.x === 'number' && typeof burstEvent.y === 'number') {
      spawn(burstEvent.x, burstEvent.y, true);
      return;
    }
    spawn(undefined, undefined, true);
    const t1 = window.setTimeout(() => spawn(undefined, undefined, true), 260);
    const t2 = window.setTimeout(() => spawn(undefined, undefined, true), 560);
    const t3 = window.setTimeout(() => spawn(undefined, undefined, true), 900);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [burstEvent]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    />
  );
}
