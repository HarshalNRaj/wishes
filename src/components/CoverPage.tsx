import { useState } from 'react';
import { Heart, Lock, Sparkles } from 'lucide-react';
import nebulaBg from '../assets/images/pink_midnight_nebula_1798742723861.jpg';

interface CoverPageProps {
  friendName: string;
  subtitle: string;
  unlocked: boolean;
  onReveal: () => void;
  onLaunchSparkles: (x?: number, y?: number) => void;
}

const PETALS = [
  { left: '5%', size: 11, duration: '12s', delay: '0s' },
  { left: '14%', size: 9, duration: '15s', delay: '2.1s' },
  { left: '26%', size: 13, duration: '13.5s', delay: '4.5s' },
  { left: '38%', size: 10, duration: '16.5s', delay: '1s' },
  { left: '51%', size: 12, duration: '14s', delay: '3.4s' },
  { left: '63%', size: 9, duration: '12.5s', delay: '5.8s' },
  { left: '74%', size: 13, duration: '15.5s', delay: '0.6s' },
  { left: '84%', size: 10, duration: '17s', delay: '2.9s' },
  { left: '94%', size: 11, duration: '13s', delay: '4.2s' },
];

const RISING_HEARTS = [
  { left: '12%', bottom: '8%', size: 14, duration: '5.2s', delay: '0s' },
  { left: '24%', bottom: '18%', size: 11, duration: '6.4s', delay: '1.8s' },
  { left: '78%', bottom: '14%', size: 15, duration: '5.8s', delay: '0.9s' },
  { left: '88%', bottom: '22%', size: 12, duration: '6.8s', delay: '2.7s' },
];

export default function CoverPage({
  friendName,
  subtitle,
  unlocked,
  onReveal,
  onLaunchSparkles,
}: CoverPageProps) {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (!unlocked || opening) return;
    setOpening(true);
    onLaunchSparkles();
    window.setTimeout(() => {
      onReveal();
    }, 680);
  };

  const handleSkyClick = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    onLaunchSparkles(e.clientX, e.clientY);
  };

  return (
    <section
      onClick={handleSkyClick}
      className="relative min-h-screen w-full flex flex-col items-center justify-center px-5 py-16 sm:px-8 overflow-hidden"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-44 animate-bg-pan"
        style={{
          backgroundImage: `url(${nebulaBg})`,
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#160A18]/60 via-[#1A0B1E]/50 to-[#160A18]/88" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {PETALS.map((petal, idx) => (
          <span
            key={idx}
            className="animate-petal absolute -top-8 rounded-tl-full rounded-br-full bg-gradient-to-br from-[#F9C6DA]/78 to-[#E86F9E]/45 blur-[0.3px]"
            style={{
              left: petal.left,
              width: `${petal.size}px`,
              height: `${petal.size * 1.45}px`,
              animationDuration: petal.duration,
              animationDelay: petal.delay,
            }}
          />
        ))}
      </div>

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {RISING_HEARTS.map((h, idx) => (
          <Heart
            key={idx}
            className="animate-rise-heart absolute text-[#F4A7C3]/55 fill-[#F4A7C3]/35"
            style={{
              left: h.left,
              bottom: h.bottom,
              width: `${h.size}px`,
              height: `${h.size}px`,
              animationDuration: h.duration,
              animationDelay: h.delay,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        <p
          className="animate-stagger-item text-[11px] sm:text-xs font-medium tracking-[0.26em] text-[#F4A7C3]"
          style={{ animationDelay: '0.06s' }}
        >
          THE 12:00 TIME CAPSULE
        </p>

        <h1
          className="animate-stagger-item mt-6 font-display text-balance text-4xl sm:text-6xl lg:text-[66px] font-medium leading-[1.08] tracking-tight text-[#FFF5F8]"
          style={{ animationDelay: '0.2s' }}
        >
          Before the year changes, there’s something I want you to know...
        </h1>

        <p
          className="animate-stagger-item mt-6 font-hand text-4xl sm:text-5xl text-gradient-rose leading-tight"
          style={{ animationDelay: '0.36s' }}
        >
          To my dearest {friendName}
        </p>

        {subtitle && (
          <p
            className="animate-stagger-item mt-3 max-w-md text-sm sm:text-base text-[#E3CAD8]/92"
            style={{ animationDelay: '0.5s' }}
          >
            {subtitle}
          </p>
        )}

        <div
          className="relative mt-11 w-full max-w-[356px] animate-stagger-item"
          style={{ animationDelay: '0.64s' }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 rounded-3xl border border-[#F4A7C3]/35 animate-ring-expand"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 rounded-3xl border border-[#F0CFA8]/25 animate-ring-expand"
            style={{ animationDelay: '1.8s' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-7 rounded-full bg-[#E86F9E]/24 blur-3xl animate-aura-breathe"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-7 animate-orbit-slow"
          >
            <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-[#F0CFA8] shadow-[0_0_14px_#F0CFA8]" />
            <span className="absolute bottom-3 right-3 h-2 w-2 rounded-full bg-[#F4A7C3] shadow-[0_0_16px_#F4A7C3]" />
            <span className="absolute left-2 top-1/2 h-1.5 w-1.5 rounded-full bg-[#FFF5F8] shadow-[0_0_12px_#FFF5F8]" />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-12 animate-orbit-reverse"
          >
            <span className="absolute right-8 top-4 h-1.5 w-1.5 rounded-full bg-[#FFD1E3] shadow-[0_0_10px_#FFD1E3]" />
            <span className="absolute bottom-5 left-10 h-1.5 w-1.5 rounded-full bg-[#F0CFA8] shadow-[0_0_10px_#F0CFA8]" />
          </div>

          <button
            type="button"
            onClick={handleOpen}
            disabled={!unlocked}
            aria-label={unlocked ? 'Open your surprise envelope' : 'Sealed until midnight'}
            className={`group relative w-full overflow-hidden rounded-2xl border border-[#F4A7C3]/42 bg-gradient-to-b from-[#2E1534]/92 to-[#1D0B21]/96 px-8 py-11 transition-all duration-500 envelope-glow ${
              unlocked
                ? 'cursor-pointer animate-gentle-float hover:border-[#F4A7C3]/85 hover:scale-[1.04]'
                : 'cursor-not-allowed opacity-85'
            } ${opening ? 'scale-110 opacity-0 -translate-y-5' : ''}`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#FFF5F8]/28 to-transparent animate-shimmer-sweep"
            />

            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-55 transition-transform duration-500 group-hover:-translate-y-1"
              style={{
                background:
                  'linear-gradient(to bottom right, transparent 49.5%, rgba(244,167,195,0.38) 50%, transparent 50.5%), linear-gradient(to bottom left, transparent 49.5%, rgba(244,167,195,0.38) 50%, transparent 50.5%)',
              }}
            />

            <div className="relative z-10 flex flex-col items-center">
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-full shadow-[0_0_36px_rgba(244,167,195,0.72)] transition-transform duration-300 ${
                  unlocked
                    ? 'bg-gradient-to-br from-[#F9C6DA] to-[#E86F9E] text-[#1A0818] animate-heart-beat group-hover:scale-115'
                    : 'bg-[#3C1E42] text-[#F0CFA8] border border-[#F0CFA8]/45'
                }`}
              >
                {unlocked ? (
                  <Sparkles className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <Lock className="h-5 w-5" aria-hidden="true" />
                )}
              </span>

              <span className="mt-5 font-display text-2xl sm:text-[28px] text-[#FFF5F8]">
                A Surprise Inside
              </span>
              <span className="mt-1 font-hand text-2xl text-[#F4A7C3]">
                {unlocked ? 'Tap to reveal' : 'Waiting for midnight'}
              </span>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
