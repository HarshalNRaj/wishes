import { useState } from 'react';
import { ArrowLeft, Camera, X } from 'lucide-react';
import nebulaBg from '../assets/images/pink_midnight_nebula_1798742723861.jpg';
import {
  claimAdminPassword,
  fileToDataUrl,
  loginAdmin,
  updateFriend,
  uploadPhoto,
} from '../lib/api';
import type { CapsuleStatus, FriendFull } from '../types';

interface LetterPageProps {
  friend: FriendFull;
  status: CapsuleStatus;
  closingQuote: string;
  token: string | null;
  onTokenChange: (next: string | null) => void;
  onPhotoUpdated: () => Promise<void>;
  onBack: () => void;
  onLaunchSparkles: (x?: number, y?: number) => void;
}

const PETALS = [
  { left: '6%', size: 10, duration: '15s', delay: '0s' },
  { left: '18%', size: 12, duration: '18s', delay: '3.2s' },
  { left: '78%', size: 9, duration: '14s', delay: '1.8s' },
  { left: '91%', size: 12, duration: '16.5s', delay: '4.6s' },
];

function resolvePhotoUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('/assets/')) {
    return `${import.meta.env.BASE_URL}${url.slice(1)}`;
  }
  if (url.startsWith('assets/')) {
    return `${import.meta.env.BASE_URL}${url}`;
  }
  return url;
}

export default function LetterPage({
  friend,
  status,
  closingQuote,
  token,
  onTokenChange,
  onPhotoUpdated,
  onBack,
  onLaunchSparkles,
}: LetterPageProps) {
  const resolvedPhotoUrl = resolvePhotoUrl(friend.photoUrl);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const paragraphs = friend.letter
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const res = status.needsAdminSetup
        ? await claimAdminPassword(passcode)
        : await loginAdmin(passcode);
      onTokenChange(res.token);
      setPasscode('');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Could not sign in.');
    } finally {
      setBusy(false);
    }
  };

  const handleFile = async (file: File | undefined) => {
    if (!file || !token) return;
    setErr('');
    setBusy(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      const { photoUrl } = await uploadPhoto(dataUrl, token);
      await updateFriend(friend.id, { photoUrl, photoFit: 'cover' }, token);
      await onPhotoUpdated();
      setUploadOpen(false);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Could not upload photo.');
    } finally {
      setBusy(false);
    }
  };

  const handleSkyClick = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button, article, input, label, [role="dialog"]')) {
      return;
    }
    onLaunchSparkles(e.clientX, e.clientY);
  };

  return (
    <section
      onClick={handleSkyClick}
      className="relative min-h-screen w-full px-5 py-20 sm:px-8 sm:py-24 overflow-hidden flex flex-col items-center justify-center"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
        style={{
          backgroundImage: `url(${nebulaBg})`,
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#160A18]/65 via-[#1B0C20]/52 to-[#160A18]/92" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {PETALS.map((petal, idx) => (
          <span
            key={idx}
            className="animate-petal absolute -top-8 rounded-tl-full rounded-br-full bg-gradient-to-br from-[#F9C6DA]/60 to-[#E86F9E]/35"
            style={{
              left: petal.left,
              width: `${petal.size}px`,
              height: `${petal.size * 1.4}px`,
              animationDuration: petal.duration,
              animationDelay: petal.delay,
            }}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={onBack}
        className="fixed left-4 top-4 sm:left-7 sm:top-5 z-40 inline-flex items-center gap-2 rounded-full border border-[#F4A7C3]/32 bg-[#241028]/72 px-4 py-2 text-xs font-medium text-[#FCE6EF] backdrop-blur-md hover:border-[#F4A7C3]/70 transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-[#F4A7C3]" aria-hidden="true" />
        <span>Back</span>
      </button>

      <div className="relative z-10 w-full max-w-5xl">
        <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-start lg:justify-center lg:gap-12">
          <div className="w-full max-w-[310px] sm:max-w-[340px] shrink-0 lg:sticky lg:top-24">
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-5 rounded-3xl bg-[#E86F9E]/20 blur-2xl animate-aura-breathe"
              />
              <div className="group polaroid-frame relative rounded-md p-3.5 pb-6 animate-polaroid-enter">
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2px] bg-[#F7E6ED] flex items-center justify-center">
                  {resolvedPhotoUrl ? (
                    <>
                      <img
                        src={resolvedPhotoUrl}
                        alt={friend.name}
                        referrerPolicy="no-referrer"
                        className={`h-full w-full ${
                          friend.photoFit === 'contain' ? 'object-contain' : 'object-cover object-top'
                        } transition-transform duration-700 group-hover:scale-[1.03]`}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-shimmer-sweep"
                      />
                      <button
                        type="button"
                        onClick={() => setUploadOpen(true)}
                        aria-label="Change photo"
                        className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#160A18]/70 text-[#FFF5F8] opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Camera className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setUploadOpen(true)}
                      className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center text-[#8B4C69] hover:bg-[#F3DAE5] transition-colors cursor-pointer"
                    >
                      <Camera className="h-5 w-5" aria-hidden="true" />
                      <span className="text-xs">Tap to attach photo</span>
                    </button>
                  )}
                </div>

                <div className="mt-4 text-center space-y-0.5">
                  <p className="text-[10px] tracking-[0.2em] text-[#9A5B78]">
                    SAVED FOREVER
                  </p>
                  <p className="font-display italic text-sm text-[#7A3F5B]">
                    2026 → 2027
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full max-w-[560px]">
            <article className="letter-paper relative overflow-hidden rounded-2xl p-7 sm:p-10 md:p-12 animate-letter-rise">
              <div className="space-y-4 font-hand text-[23px] sm:text-[26px] leading-[1.48] text-[#471C32]">
                {paragraphs.map((paragraph, idx) => {
                  const delay = `${Math.min(0.18 + idx * 0.14, 1.4)}s`;
                  const isGreeting = idx === 0;
                  const isClosingWish = paragraph.startsWith('Happy New Year 2027');
                  const isSignOff = paragraph.startsWith('— From') || paragraph.startsWith('With lots of love');

                  if (isGreeting) {
                    return (
                      <h2
                        key={idx}
                        style={{ animationDelay: delay }}
                        className="animate-stagger-item font-hand text-4xl sm:text-[44px] font-semibold text-[#5E2140] pb-1"
                      >
                        {paragraph}
                      </h2>
                    );
                  }
                  if (isClosingWish) {
                    return (
                      <p
                        key={idx}
                        style={{ animationDelay: delay }}
                        className="animate-stagger-item pt-2 font-display italic text-2xl sm:text-[30px] font-semibold text-[#B43F71]"
                      >
                        {paragraph}
                      </p>
                    );
                  }
                  if (isSignOff) {
                    return (
                      <div
                        key={idx}
                        style={{ animationDelay: delay }}
                        className="animate-stagger-item pt-4 border-t border-[#E86F9E]/25 text-right"
                      >
                        <p className="font-display italic text-2xl sm:text-3xl font-semibold text-[#8E2F59] animate-signature-glow whitespace-pre-line">
                          {paragraph}
                        </p>
                      </div>
                    );
                  }
                  return (
                    <p
                      key={idx}
                      style={{ animationDelay: delay }}
                      className="animate-stagger-item whitespace-pre-line"
                    >
                      {paragraph}
                    </p>
                  );
                })}
              </div>
            </article>

            <div className="animate-stagger-item mt-10 text-center" style={{ animationDelay: '1.15s' }}>
              <p className="font-display italic text-xl sm:text-2xl leading-relaxed text-[#F4D3E1]">
                “{closingQuote}”
              </p>
            </div>
          </div>
        </div>
      </div>

      {uploadOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0510]/82 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Change photo"
          onClick={() => setUploadOpen(false)}
        >
          <div
            className="glass-rose relative w-full max-w-sm rounded-3xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              aria-label="Close"
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#E3CAD8] hover:text-[#FFF5F8] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <h3 className="font-display text-2xl text-[#FFF5F8]">
              {token ? 'Change Photo' : status.needsAdminSetup ? 'Create Passcode' : 'Sign in to Change Photo'}
            </h3>

            {!token ? (
              <form onSubmit={handleAuth} className="space-y-3">
                <input
                  type="password"
                  required
                  minLength={status.needsAdminSetup ? 6 : 1}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder={status.needsAdminSetup ? 'Choose passcode (6+ characters)' : 'Enter passcode'}
                  className="w-full rounded-xl border border-[#F4A7C3]/28 bg-[#120715] px-4 py-2.5 text-sm text-[#FFF5F8] focus:border-[#F4A7C3] focus:outline-none"
                />
                {err && <p className="text-xs text-[#FFB3C6]">{err}</p>}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-full bg-[#E86F9E] px-5 py-2.5 text-sm font-medium text-[#1A0818] hover:bg-[#F4A7C3] cursor-pointer"
                >
                  {busy ? 'Please wait...' : 'Continue'}
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                <label className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E86F9E] px-5 py-3 text-sm font-medium text-[#1A0818] hover:bg-[#F4A7C3] transition-colors cursor-pointer">
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>{busy ? 'Uploading...' : 'Choose Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={busy}
                    className="sr-only"
                    onChange={(e) => void handleFile(e.target.files?.[0])}
                  />
                </label>
                {err && <p className="text-xs text-[#FFB3C6]">{err}</p>}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
