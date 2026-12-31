import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export default function MusicToggle() {
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (ctxRef.current) {
        void ctxRef.current.close();
      }
    };
  }, []);

  const stopAudio = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.exponentialRampToValueAtTime(0.0001, ctxRef.current.currentTime + 0.4);
    }
    setPlaying(false);
  };

  const startAudio = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctxRef.current) {
        ctxRef.current = new AudioCtx();
      }
      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 1.1);
      master.connect(ctx.destination);
      gainRef.current = master;

      const chords = [
        [261.63, 329.63, 392.0, 493.88],
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 392.0],
      ];
      let step = 0;

      const playChord = () => {
        if (!ctxRef.current || !gainRef.current) return;
        const now = ctxRef.current.currentTime;
        const notes = chords[step % chords.length];
        step += 1;

        for (const freq of notes) {
          const osc = ctxRef.current.createOscillator();
          const noteGain = ctxRef.current.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          noteGain.gain.setValueAtTime(0.0001, now);
          noteGain.gain.exponentialRampToValueAtTime(0.28, now + 0.9);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
          osc.connect(noteGain);
          noteGain.connect(gainRef.current);
          osc.start(now);
          osc.stop(now + 4.6);
        }
      };

      playChord();
      timerRef.current = window.setInterval(playChord, 4200);
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => (playing ? stopAudio() : startAudio())}
      aria-label={playing ? 'Mute background music' : 'Play gentle background music'}
      className="fixed right-4 top-4 sm:right-7 sm:top-5 z-40 inline-flex items-center gap-2 rounded-full border border-[#F4A7C3]/30 bg-[#241028]/70 px-4 py-2 text-[11px] font-medium tracking-[0.12em] text-[#FCE6EF] backdrop-blur-md hover:border-[#F4A7C3]/65 transition-colors cursor-pointer whitespace-nowrap shrink-0"
    >
      {playing ? (
        <Volume2 className="h-3.5 w-3.5 text-[#F4A7C3]" aria-hidden="true" />
      ) : (
        <VolumeX className="h-3.5 w-3.5 text-[#D8B4C6]" aria-hidden="true" />
      )}
      <span>{playing ? 'MUSIC ON' : 'MUSIC OFF'}</span>
    </button>
  );
}
