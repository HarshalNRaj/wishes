import { useCallback, useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import CoverPage from './components/CoverPage';
import FireworksCanvas from './components/FireworksCanvas';
import type { BurstEvent } from './components/FireworksCanvas';
import LetterPage from './components/LetterPage';
import MusicToggle from './components/MusicToggle';
import StarfieldCanvas from './components/StarfieldCanvas';
import { fetchCapsulePublic, fetchFriendLetter } from './lib/api';
import type { CapsulePublicPayload, FriendFull } from './types';

const CLOSING_QUOTE =
  'Here’s to the laughter we haven’t had yet, and the memories still waiting to be made.';

export default function App() {
  const [page, setPage] = useState<'cover' | 'letter'>('cover');
  const [token, setToken] = useState<string | null>(null);
  const [capsule, setCapsule] = useState<CapsulePublicPayload | null>(null);
  const [friendFull, setFriendFull] = useState<FriendFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [burstEvent, setBurstEvent] = useState<BurstEvent | null>(null);

  const triggerBurst = useCallback((x?: number, y?: number) => {
    setBurstEvent({ id: Date.now() + Math.random(), x, y });
  }, []);

  const refreshCapsule = useCallback(async (activeToken: string | null = token) => {
    try {
      const data = await fetchCapsulePublic(activeToken);
      setCapsule(data);
      const target =
        data.friends.find((f) => f.name.toLowerCase() === 'vismaya') ?? data.friends[0];
      if (target && (data.status.unlocked || activeToken)) {
        const full = await fetchFriendLetter(target.id, activeToken);
        setFriendFull(full);
      }
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to open right now.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void refreshCapsule(token);
  }, [token, refreshCapsule]);

  useEffect(() => {
    if (!capsule || capsule.status.unlocked) return;
    const poll = window.setInterval(() => {
      void refreshCapsule(token);
    }, 15000);
    return () => window.clearInterval(poll);
  }, [capsule, token, refreshCapsule]);

  const handleReveal = async () => {
    if (!capsule) return;
    const target =
      capsule.friends.find((f) => f.name.toLowerCase() === 'vismaya') ?? capsule.friends[0];
    if (!target) return;
    try {
      const full = await fetchFriendLetter(target.id, token);
      setFriendFull(full);
      triggerBurst();
      setPage('letter');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'This surprise opens at midnight.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#160A18] flex items-center justify-center">
        <Sparkles className="h-6 w-6 text-[#F4A7C3] animate-soft-twinkle" aria-hidden="true" />
      </div>
    );
  }

  if (loadError || !capsule) {
    return (
      <div className="min-h-screen bg-[#160A18] flex items-center justify-center px-6 text-center">
        <div className="glass-rose max-w-sm rounded-3xl p-8 space-y-4">
          <p className="font-display text-2xl text-[#FFF5F8]">
            {loadError || 'Something went wrong.'}
          </p>
          <button
            type="button"
            onClick={() => void refreshCapsule(token)}
            className="rounded-full bg-[#E86F9E] px-6 py-2.5 text-sm font-medium text-[#1A0818] hover:bg-[#F4A7C3] cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const vismaya =
    capsule.friends.find((f) => f.name.toLowerCase() === 'vismaya') ?? capsule.friends[0];

  return (
    <div className="relative min-h-screen bg-[#160A18] text-[#FFF5F8]">
      <StarfieldCanvas />
      <FireworksCanvas
        burstEvent={burstEvent}
        ambient
        className="pointer-events-none fixed inset-0 z-30 h-full w-full"
      />
      <MusicToggle />

      <main className="relative z-10">
        {page === 'cover' || !friendFull ? (
          <CoverPage
            friendName={vismaya?.name ?? 'Vismaya'}
            subtitle="To the one who makes ordinary days brighter just by being there."
            unlocked={capsule.status.unlocked || Boolean(token)}
            onReveal={() => void handleReveal()}
            onLaunchSparkles={(x, y) => triggerBurst(x, y)}
          />
        ) : (
          <LetterPage
            friend={friendFull}
            status={capsule.status}
            closingQuote={CLOSING_QUOTE}
            token={token}
            onTokenChange={setToken}
            onPhotoUpdated={() => refreshCapsule(token)}
            onBack={() => {
              setPage('cover');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onLaunchSparkles={(x, y) => triggerBurst(x, y)}
          />
        )}
      </main>
    </div>
  );
}
