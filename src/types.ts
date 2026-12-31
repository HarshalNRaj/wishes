export type PhotoFit = 'contain' | 'cover';

export interface FriendPublic {
  id: string;
  name: string;
  tagline: string;
  photoUrl: string;
  photoFit: PhotoFit;
  starX: number;
  starY: number;
  hasLetter: boolean;
  quote?: string;
  letter?: string;
  wish?: string;
  order: number;
}

export interface FriendFull extends FriendPublic {
  quote: string;
  letter: string;
  wish: string;
}

export interface MemoryItem {
  id: string;
  title: string;
  caption: string;
  dateLabel: string;
  photoUrl: string;
  photoFit: PhotoFit;
}

export interface WishStar {
  id: string;
  label: string;
  wish: string;
  x: number;
  y: number;
}

export interface CapsuleStatus {
  serverNowIso: string;
  serverNowIst: string;
  targetUnlockIso: string;
  targetUnlockIstLabel: string;
  timezone: string;
  unlocked: boolean;
  adminConfigured: boolean;
  adminUsingEnv: boolean;
  needsAdminSetup: boolean;
}

export interface CapsulePublicPayload {
  status: CapsuleStatus;
  mainHeading: string;
  subtitle: string;
  waitingMessage: string;
  celebrationHeadline: string;
  mainMessage: string | null;
  mainMessageSignature: string;
  quotes: string[];
  wishes: WishStar[];
  friends: FriendPublic[];
  memories: MemoryItem[];
}
