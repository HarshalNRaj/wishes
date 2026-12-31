import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
  color: string;
  cross: boolean;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

interface FloatingHeart {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  alpha: number;
  phase: number;
  color: string;
}

interface BokehOrb {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
}

interface CursorSparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const STAR_COLORS = ['#FFF5F8', '#F8C6D8', '#F4A7C3', '#F0CFA8', '#FFFFFF'];
const HEART_COLORS = ['#F4A7C3', '#E86F9E', '#FFD1E3', '#F0CFA8'];

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.35);
  ctx.bezierCurveTo(x, y, x - size * 0.55, y, x - size * 0.55, y + size * 0.35);
  ctx.bezierCurveTo(x - size * 0.55, y + size * 0.65, x, y + size * 0.9, x, y + size * 1.05);
  ctx.bezierCurveTo(x, y + size * 0.9, x + size * 0.55, y + size * 0.65, x + size * 0.55, y + size * 0.35);
  ctx.bezierCurveTo(x + size * 0.55, y, x, y, x, y + size * 0.35);
  ctx.fill();
}

function drawCrossStar(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - radius * 2.6);
  ctx.lineTo(x + radius * 0.42, y - radius * 0.42);
  ctx.lineTo(x + radius * 2.6, y);
  ctx.lineTo(x + radius * 0.42, y + radius * 0.42);
  ctx.lineTo(x, y + radius * 2.6);
  ctx.lineTo(x - radius * 0.42, y + radius * 0.42);
  ctx.lineTo(x - radius * 2.6, y);
  ctx.lineTo(x - radius * 0.42, y - radius * 0.42);
  ctx.closePath();
  ctx.fill();
}

export default function StarfieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const setSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setSize();

    const starCount = Math.min(155, Math.max(70, Math.floor((width * height) / 11500)));
    const stars: Star[] = Array.from({ length: starCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.65 + 0.35,
      alpha: Math.random() * 0.58 + 0.25,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.024 + 0.008,
      color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      cross: i % 11 === 0,
    }));

    const hearts: FloatingHeart[] = Array.from({ length: 14 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: -(Math.random() * 0.38 + 0.16),
      vx: (Math.random() - 0.5) * 0.18,
      size: Math.random() * 7 + 5,
      alpha: Math.random() * 0.22 + 0.08,
      phase: Math.random() * Math.PI * 2,
      color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
    }));

    const bokehs: BokehOrb[] = Array.from({ length: 9 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 34 + 18,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -(Math.random() * 0.12 + 0.03),
      alpha: Math.random() * 0.055 + 0.02,
      color: Math.random() > 0.35 ? '#F4A7C3' : '#F0CFA8',
    }));

    let shootingStars: ShootingStar[] = [];
    let sparkles: CursorSparkle[] = [];
    let nextShootAt = performance.now() + 2400;

    const addSparkle = (x: number, y: number, count = 1) => {
      if (prefersReduced) return;
      for (let i = 0; i < count; i++) {
        sparkles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 1.1,
          vy: (Math.random() - 0.5) * 1.1 - 0.25,
          life: 0,
          maxLife: 28 + Math.random() * 20,
          size: Math.random() * 2.2 + 0.9,
          color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
        });
      }
      if (sparkles.length > 90) {
        sparkles = sparkles.slice(-90);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (Math.random() > 0.45) return;
      addSparkle(e.clientX, e.clientY, 1);
    };

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const b of bokehs) {
        if (!prefersReduced) {
          b.x += b.vx;
          b.y += b.vy;
          if (b.y < -b.r * 2) {
            b.y = height + b.r * 2;
            b.x = Math.random() * width;
          }
          if (b.x < -b.r * 2) b.x = width + b.r * 2;
          if (b.x > width + b.r * 2) b.x = -b.r * 2;
        }
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        grad.addColorStop(0, b.color);
        grad.addColorStop(1, 'transparent');
        ctx.globalAlpha = b.alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const s of stars) {
        const twinkle = prefersReduced ? 1 : 0.45 + 0.55 * Math.sin(time * s.speed * 0.06 + s.phase);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.color;
        if (s.cross) {
          drawCrossStar(ctx, s.x, s.y, s.r * (0.9 + twinkle * 0.45));
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReduced) {
        for (const h of hearts) {
          h.y += h.vy;
          h.x += h.vx + Math.sin(time * 0.001 + h.phase) * 0.22;
          if (h.y < -20) {
            h.y = height + 20;
            h.x = Math.random() * width;
          }
          ctx.globalAlpha = h.alpha * (0.75 + 0.25 * Math.sin(time * 0.002 + h.phase));
          ctx.fillStyle = h.color;
          drawHeart(ctx, h.x, h.y, h.size);
        }

        if (time >= nextShootAt) {
          const fromLeft = Math.random() > 0.35;
          shootingStars.push({
            x: fromLeft ? Math.random() * width * 0.6 : width * (0.4 + Math.random() * 0.5),
            y: Math.random() * height * 0.35,
            vx: fromLeft ? 7.5 + Math.random() * 3.5 : -(7.5 + Math.random() * 3.5),
            vy: 3.4 + Math.random() * 2.1,
            length: 85 + Math.random() * 65,
            life: 0,
            maxLife: 48 + Math.random() * 24,
          });
          nextShootAt = time + 2600 + Math.random() * 3600;
        }

        const nextShooting: ShootingStar[] = [];
        for (const st of shootingStars) {
          st.life += 1;
          if (st.life >= st.maxLife) continue;
          st.x += st.vx;
          st.y += st.vy;
          const progress = st.life / st.maxLife;
          const alpha = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;
          const mag = Math.hypot(st.vx, st.vy);
          const tailX = st.x - (st.vx / mag) * st.length;
          const tailY = st.y - (st.vy / mag) * st.length;

          const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
          grad.addColorStop(0, `rgba(255, 245, 248, ${alpha * 0.95})`);
          grad.addColorStop(0.35, `rgba(244, 167, 195, ${alpha * 0.6})`);
          grad.addColorStop(1, 'rgba(244, 167, 195, 0)');

          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(st.x, st.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          ctx.fillStyle = '#FFF5F8';
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(st.x, st.y, 2.2, 0, Math.PI * 2);
          ctx.fill();

          nextShooting.push(st);
        }
        shootingStars = nextShooting;

        const nextSparkles: CursorSparkle[] = [];
        for (const sp of sparkles) {
          sp.life += 1;
          if (sp.life >= sp.maxLife) continue;
          sp.x += sp.vx;
          sp.y += sp.vy;
          const fade = 1 - sp.life / sp.maxLife;
          ctx.globalAlpha = fade * 0.85;
          ctx.fillStyle = sp.color;
          drawCrossStar(ctx, sp.x, sp.y, sp.size * fade);
          nextSparkles.push(sp);
        }
        sparkles = nextSparkles;
      }

      ctx.globalAlpha = 1;
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render(0);
    window.addEventListener('resize', setSize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', setSize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-95"
    />
  );
}
