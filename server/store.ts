import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type PhotoFit = 'contain' | 'cover';

export interface StoredFriend {
  id: string;
  name: string;
  tagline: string;
  photoUrl: string;
  photoFit: PhotoFit;
  starX: number;
  starY: number;
  quote: string;
  letter: string;
  wish: string;
  order: number;
}

export interface StoredMemory {
  id: string;
  title: string;
  caption: string;
  dateLabel: string;
  photoUrl: string;
  photoFit: PhotoFit;
}

export interface StoredWish {
  id: string;
  label: string;
  wish: string;
  x: number;
  y: number;
}

export interface CapsuleData {
  mainHeading: string;
  subtitle: string;
  waitingMessage: string;
  celebrationHeadline: string;
  mainMessage: string;
  mainMessageSignature: string;
  quotes: string[];
  wishes: StoredWish[];
  friends: StoredFriend[];
  memories: StoredMemory[];
  adminPasswordHash: string | null;
  adminPasswordSalt: string | null;
}

export const TARGET_UNLOCK_ISO = '2026-12-31T18:30:00.000Z';
export const TARGET_UNLOCK_IST_LABEL = 'January 1, 2027 · 12:00 AM IST';
export const TIMEZONE = 'Asia/Kolkata';

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'capsule.json');

const EPHEMERAL_SECRET = crypto.randomBytes(32);

function getSigningSecret(): Buffer {
  const fromEnv = process.env.CAPSULE_SESSION_SECRET || process.env.ADMIN_PASSCODE;
  if (fromEnv && fromEnv.trim().length > 0) {
    return crypto.createHash('sha256').update(fromEnv).digest();
  }
  return EPHEMERAL_SECRET;
}

const DEFAULT_MAIN_MESSAGE = `To my favourite people,

As we step into 2027, I just want to take a moment to appreciate each one of you.

Life gets busy, days pass quickly, and sometimes we forget to tell the people around us how much they mean to us.

But before another year begins, I want you to know that having you as a part of my journey made 2026 a little more beautiful.

Thank you for the random conversations, the laughter, the silly moments, the unforgettable memories and even the little things that might have seemed ordinary at the time.

I don't know what 2027 has planned for any of us, but I genuinely hope it brings you happiness that stays, opportunities that excite you, success that makes you proud, peace when life gets overwhelming, and people who appreciate you just as much as you deserve.

May you achieve the things you've been silently wishing for. May you find courage in difficult moments, reasons to smile on ordinary days, and countless beautiful memories along the way.

No matter where life takes us, I hope we continue to have reasons to look back and smile.

Here's to another year of growing, laughing, making memories and being there for one another.

Happy New Year 2027!

With lots of love,
Harshal N Raj`;

const DEFAULT_SPANDANA_LETTER = `Dear Bestie, ❤️

As we welcome 2027, I wish you a year filled with happiness, good health, success, peace and countless beautiful moments.

May this new year bring you fresh beginnings, wonderful opportunities and the strength to overcome every challenge that comes your way. May all your hard work pay off, your dreams move closer to reality and every day give you a new reason to smile.

I hope you continue growing, learning, exploring and making the most of every opportunity life brings. Always stay positive, believe in yourself and never stop working towards the things you wish to achieve.

Wishing you and your family good health, prosperity, happiness and endless blessings throughout the year. May 2027 be a year of beautiful memories, exciting experiences and new achievements!

Happy New Year 2027! ✨

Wishing you nothing but the very best!

— From Harshal N Raj`;

const DEFAULT_DATA: CapsuleData = {
  mainHeading: "Before the year changes, there’s something I want you to know...",
  subtitle: 'To the one who makes ordinary days brighter just by being there.',
  waitingMessage: 'Your little surprise is waiting inside.',
  celebrationHeadline: 'Here’s to the laughter we haven’t had yet, and the memories still waiting to be made.',
  mainMessage: DEFAULT_MAIN_MESSAGE,
  mainMessageSignature: 'Harshal N Raj',
  quotes: [
    'Some people make your world brighter without even trying.',
    'Years may change, places may change, but some connections remain special.',
    'Not every beautiful memory needs a perfect picture. Sometimes, the people in it are enough.',
    "Some friendships are life's unexpected little gifts.",
  ],
  wishes: [
    {
      id: 'wish-1',
      label: 'Joy',
      wish: 'May 2027 bring you happiness that stays long after the fireworks fade.',
      x: 18,
      y: 30,
    },
    {
      id: 'wish-2',
      label: 'Courage',
      wish: 'May you find quiet courage in every difficult moment and pride in every small victory.',
      x: 34,
      y: 58,
    },
    {
      id: 'wish-3',
      label: 'Peace',
      wish: 'May life hand you gentle mornings, restful nights, and peace whenever days feel overwhelming.',
      x: 50,
      y: 26,
    },
    {
      id: 'wish-4',
      label: 'Growth',
      wish: 'May the things you have been silently wishing for finally find their way to you.',
      x: 68,
      y: 54,
    },
    {
      id: 'wish-5',
      label: 'Laughter',
      wish: 'May you always have random conversations, uncontrollable laughter, and people who appreciate you fully.',
      x: 84,
      y: 32,
    },
  ],
  friends: [
    {
      id: 'vismaya',
      name: 'Vismaya',
      tagline: 'Bestie',
      photoUrl: '/assets/aistudio/IMG_20261231_235658_eb4fad4d.jpg',
      photoFit: 'cover',
      starX: 50,
      starY: 46,
      quote: 'Always stay positive, believe in yourself and never stop working towards the things you wish to achieve.',
      letter: DEFAULT_SPANDANA_LETTER,
      wish: 'Wishing you nothing but the very best in 2027!',
      order: 1,
    },
  ],
  memories: [],
  adminPasswordHash: null,
  adminPasswordSalt: null,
};

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function loadCapsule(): CapsuleData {
  ensureDirs();
  if (!fs.existsSync(STORE_PATH)) {
    saveCapsule(DEFAULT_DATA);
    return structuredClone(DEFAULT_DATA);
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<CapsuleData>;
    return {
      ...structuredClone(DEFAULT_DATA),
      ...parsed,
      friends: Array.isArray(parsed.friends) ? parsed.friends : structuredClone(DEFAULT_DATA.friends),
      memories: Array.isArray(parsed.memories) ? parsed.memories : [],
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : structuredClone(DEFAULT_DATA.quotes),
      wishes: Array.isArray(parsed.wishes) ? parsed.wishes : structuredClone(DEFAULT_DATA.wishes),
    };
  } catch {
    saveCapsule(DEFAULT_DATA);
    return structuredClone(DEFAULT_DATA);
  }
}

export function saveCapsule(data: CapsuleData): void {
  ensureDirs();
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function formatIst(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: TIMEZONE,
    dateStyle: 'full',
    timeStyle: 'medium',
  }).format(date);
}

export function getUnlockState(data: CapsuleData) {
  const now = new Date();
  const target = new Date(TARGET_UNLOCK_ISO);
  const envPass = process.env.ADMIN_PASSCODE?.trim() ?? '';
  const hasEnv = envPass.length > 0;
  const hasHash = Boolean(data.adminPasswordHash && data.adminPasswordSalt);
  return {
    serverNowIso: now.toISOString(),
    serverNowIst: formatIst(now),
    targetUnlockIso: TARGET_UNLOCK_ISO,
    targetUnlockIstLabel: TARGET_UNLOCK_IST_LABEL,
    timezone: TIMEZONE,
    unlocked: now.getTime() >= target.getTime(),
    adminConfigured: hasEnv || hasHash,
    adminUsingEnv: hasEnv,
    needsAdminSetup: !hasEnv && !hasHash,
  };
}

export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, data: CapsuleData): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim() ?? '';
  if (envPass.length > 0) {
    const a = Buffer.from(crypto.createHash('sha256').update(password).digest());
    const b = Buffer.from(crypto.createHash('sha256').update(envPass).digest());
    return crypto.timingSafeEqual(a, b);
  }
  if (!data.adminPasswordHash || !data.adminPasswordSalt) {
    return false;
  }
  const derived = crypto.scryptSync(password, data.adminPasswordSalt, 64);
  const stored = Buffer.from(data.adminPasswordHash, 'hex');
  if (derived.length !== stored.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, stored);
}

export function issueAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + 1000 * 60 * 60 * 12,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }
  const [payload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export function sanitizePhotoUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('/api/uploads/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/assets/')
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function saveUploadedImage(dataUrl: string): { photoUrl: string } | { error: string } {
  ensureDirs();
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUrl);
  if (!match) {
    return { error: 'Please upload a valid JPEG, PNG, or WebP image.' };
  }
  const mime = match[1];
  const base64 = match[2].replace(/\s+/g, '');
  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length === 0 || buffer.length > 6 * 1024 * 1024) {
    return { error: 'Image must be smaller than 6 MB.' };
  }

  let ext = 'jpg';
  if (mime === 'image/png') {
    if (!(buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47)) {
      return { error: 'Invalid PNG image file.' };
    }
    ext = 'png';
  } else if (mime === 'image/jpeg') {
    if (!(buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff)) {
      return { error: 'Invalid JPEG image file.' };
    }
    ext = 'jpg';
  } else if (mime === 'image/webp') {
    if (!(buffer.length >= 12 && buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP')) {
      return { error: 'Invalid WebP image file.' };
    }
    ext = 'webp';
  }

  const filename = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    return { error: 'Invalid upload destination.' };
  }
  fs.writeFileSync(targetPath, buffer);
  return { photoUrl: `/api/uploads/${filename}` };
}

export function makeSafeId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28);
  return `${base || 'friend'}-${crypto.randomBytes(3).toString('hex')}`;
}
