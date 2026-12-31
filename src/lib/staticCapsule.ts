import type { CapsulePublicPayload, FriendFull } from '../types';

export const VISMAYA_LETTER = `Dear Bestie, ❤️

As we welcome 2027, I wish you a year filled with happiness, good health, success, peace and countless beautiful moments.

May this new year bring you fresh beginnings, wonderful opportunities and the strength to overcome every challenge that comes your way. May all your hard work pay off, your dreams move closer to reality and every day give you a new reason to smile.

I hope you continue growing, learning, exploring and making the most of every opportunity life brings. Always stay positive, believe in yourself and never stop working towards the things you wish to achieve.

Wishing you and your family good health, prosperity, happiness and endless blessings throughout the year. May 2027 be a year of beautiful memories, exciting experiences and new achievements!

Happy New Year 2027! ✨

Wishing you nothing but the very best!

— From Harshal N Raj`;

export const STATIC_VISMAYA: FriendFull = {
  id: 'vismaya',
  name: 'Vismaya',
  tagline: 'Bestie',
  photoUrl: 'assets/aistudio/IMG_20261231_235658_eb4fad4d.jpg',
  photoFit: 'cover',
  starX: 50,
  starY: 46,
  hasLetter: true,
  quote: 'Always stay positive, believe in yourself and never stop working towards the things you wish to achieve.',
  letter: VISMAYA_LETTER,
  wish: 'Wishing you nothing but the very best in 2027!',
  order: 1,
};

export const STATIC_CAPSULE: CapsulePublicPayload = {
  status: {
    serverNowIso: new Date().toISOString(),
    serverNowIst: '',
    targetUnlockIso: '2026-12-31T18:30:00.000Z',
    targetUnlockIstLabel: 'January 1, 2027 · 12:00 AM IST',
    timezone: 'Asia/Kolkata',
    unlocked: true,
    adminConfigured: false,
    adminUsingEnv: false,
    needsAdminSetup: false,
  },
  mainHeading: "Before the year changes, there’s something I want you to know...",
  subtitle: 'To the one who makes ordinary days brighter just by being there.',
  waitingMessage: 'Your little surprise is waiting inside.',
  celebrationHeadline:
    'Here’s to the laughter we haven’t had yet, and the memories still waiting to be made.',
  mainMessage: '',
  mainMessageSignature: 'Harshal N Raj',
  quotes: [],
  wishes: [],
  friends: [STATIC_VISMAYA],
  memories: [],
};
