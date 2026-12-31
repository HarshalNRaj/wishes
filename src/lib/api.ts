import type { CapsulePublicPayload, CapsuleStatus, FriendFull, MemoryItem, PhotoFit } from '../types';
import { STATIC_CAPSULE, STATIC_VISMAYA } from './staticCapsule';

function authHeaders(token: string | null): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function handleJson<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Static host mode');
  }
  const payload = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(payload.error || `Request failed (${res.status})`);
  }
  return payload;
}

export async function fetchCapsuleStatus(): Promise<CapsuleStatus> {
  try {
    const res = await fetch('/api/capsule/status', { cache: 'no-store' });
    return await handleJson<CapsuleStatus>(res);
  } catch {
    return STATIC_CAPSULE.status;
  }
}

export async function fetchCapsulePublic(token: string | null): Promise<CapsulePublicPayload> {
  try {
    const res = await fetch('/api/capsule/public', {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      cache: 'no-store',
    });
    return await handleJson<CapsulePublicPayload>(res);
  } catch {
    return STATIC_CAPSULE;
  }
}

export async function fetchFriendLetter(id: string, token: string | null): Promise<FriendFull> {
  try {
    const res = await fetch(`/api/friends/${encodeURIComponent(id)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      cache: 'no-store',
    });
    return await handleJson<FriendFull>(res);
  } catch {
    return STATIC_VISMAYA;
  }
}

export async function claimAdminPassword(password: string): Promise<{ token: string }> {
  const res = await fetch('/api/admin/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return handleJson<{ token: string }>(res);
}

export async function loginAdmin(password: string): Promise<{ token: string }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return handleJson<{ token: string }>(res);
}

export async function uploadPhoto(dataUrl: string, token: string): Promise<{ photoUrl: string }> {
  const res = await fetch('/api/admin/upload-photo', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ dataUrl }),
  });
  return handleJson<{ photoUrl: string }>(res);
}

export async function createFriend(
  input: {
    name: string;
    tagline: string;
    photoUrl: string;
    photoFit: PhotoFit;
    quote: string;
    letter: string;
    wish: string;
    starX?: number;
    starY?: number;
  },
  token: string
): Promise<FriendFull> {
  const res = await fetch('/api/admin/friends', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(input),
  });
  return handleJson<FriendFull>(res);
}

export async function updateFriend(
  id: string,
  input: Partial<{
    name: string;
    tagline: string;
    photoUrl: string;
    photoFit: PhotoFit;
    quote: string;
    letter: string;
    wish: string;
    starX: number;
    starY: number;
  }>,
  token: string
): Promise<FriendFull> {
  const res = await fetch(`/api/admin/friends/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(input),
  });
  return handleJson<FriendFull>(res);
}

export async function deleteFriend(id: string, token: string): Promise<void> {
  const res = await fetch(`/api/admin/friends/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await handleJson<{ ok: boolean }>(res);
}

export async function createMemory(
  input: {
    title: string;
    caption: string;
    dateLabel: string;
    photoUrl: string;
    photoFit: PhotoFit;
  },
  token: string
): Promise<MemoryItem> {
  const res = await fetch('/api/admin/memories', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(input),
  });
  return handleJson<MemoryItem>(res);
}

export async function deleteMemory(id: string, token: string): Promise<void> {
  const res = await fetch(`/api/admin/memories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await handleJson<{ ok: boolean }>(res);
}

export async function updateCapsuleSettings(
  input: {
    mainMessage?: string;
    mainMessageSignature?: string;
    celebrationHeadline?: string;
    quotes?: string[];
  },
  token: string
): Promise<void> {
  const res = await fetch('/api/admin/settings', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(input),
  });
  await handleJson<Record<string, unknown>>(res);
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected image.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read selected image.'));
    reader.readAsDataURL(file);
  });
}
