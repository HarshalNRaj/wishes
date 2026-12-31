import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  UPLOADS_DIR,
  getUnlockState,
  hashPassword,
  issueAdminToken,
  loadCapsule,
  makeSafeId,
  sanitizePhotoUrl,
  saveCapsule,
  saveUploadedImage,
  verifyAdminToken,
  verifyPassword,
} from './server/store.ts';
import type { PhotoFit, StoredFriend, StoredMemory } from './server/store.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10mb' }));

  const requireAdmin: express.RequestHandler = (req, res, next) => {
    if (!verifyAdminToken(req.headers.authorization)) {
      res.status(401).json({ error: 'Please sign in to the Capsule Studio.' });
      return;
    }
    next();
  };

  app.get('/api/capsule/status', (_req, res) => {
    const data = loadCapsule();
    res.json(getUnlockState(data));
  });

  app.get('/api/capsule/public', (req, res) => {
    const data = loadCapsule();
    const status = getUnlockState(data);
    const isAdmin = verifyAdminToken(req.headers.authorization);
    const reveal = status.unlocked || isAdmin;

    const friends = [...data.friends]
      .sort((a, b) => a.order - b.order)
      .map((friend) => ({
        id: friend.id,
        name: friend.name,
        tagline: friend.tagline,
        photoUrl: friend.photoUrl,
        photoFit: friend.photoFit,
        starX: friend.starX,
        starY: friend.starY,
        order: friend.order,
        hasLetter: friend.letter.trim().length > 0,
        ...(reveal
          ? {
              quote: friend.quote,
              letter: friend.letter,
              wish: friend.wish,
            }
          : {}),
      }));

    res.json({
      status,
      mainHeading: data.mainHeading,
      subtitle: data.subtitle,
      waitingMessage: data.waitingMessage,
      celebrationHeadline: data.celebrationHeadline,
      mainMessage: reveal ? data.mainMessage : null,
      mainMessageSignature: data.mainMessageSignature,
      quotes: data.quotes,
      wishes: reveal ? data.wishes : data.wishes.map((w) => ({ ...w, wish: '' })),
      friends,
      memories: reveal ? data.memories : [],
    });
  });

  app.get('/api/friends/:id', (req, res) => {
    const data = loadCapsule();
    const status = getUnlockState(data);
    const isAdmin = verifyAdminToken(req.headers.authorization);
    if (!status.unlocked && !isAdmin) {
      res.status(403).json({
        error: 'This letter is sealed until January 1, 2027 at 12:00 AM IST.',
        unlocked: false,
      });
      return;
    }
    const friend = data.friends.find((f) => f.id === req.params.id);
    if (!friend) {
      res.status(404).json({ error: 'Friend profile not found.' });
      return;
    }
    res.json(friend);
  });

  app.get('/api/uploads/:filename', (req, res) => {
    const rawName = String(req.params.filename || '');
    if (!/^[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/.test(rawName)) {
      res.status(400).json({ error: 'Invalid file name.' });
      return;
    }
    const filePath = path.resolve(UPLOADS_DIR, rawName);
    if (!filePath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Photo not found.' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(filePath);
  });

  app.post('/api/admin/claim', (req, res) => {
    const data = loadCapsule();
    const status = getUnlockState(data);
    if (!status.needsAdminSetup) {
      res.status(403).json({ error: 'Capsule Studio passcode is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6) {
      res.status(400).json({ error: 'Please choose a passcode of at least 6 characters.' });
      return;
    }
    const { hash, salt } = hashPassword(password);
    data.adminPasswordHash = hash;
    data.adminPasswordSalt = salt;
    saveCapsule(data);
    res.json({ token: issueAdminToken() });
  });

  app.post('/api/admin/login', (req, res) => {
    const data = loadCapsule();
    const status = getUnlockState(data);
    if (status.needsAdminSetup) {
      res.status(400).json({ error: 'Please create your Capsule Studio passcode first.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password || !verifyPassword(password, data)) {
      res.status(401).json({ error: 'Incorrect passcode.' });
      return;
    }
    res.json({ token: issueAdminToken() });
  });

  app.get('/api/admin/verify', requireAdmin, (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/admin/upload-photo', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    if (!dataUrl) {
      res.status(400).json({ error: 'No image data received.' });
      return;
    }
    const result = saveUploadedImage(dataUrl);
    if ('error' in result) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.get('/api/admin/capsule', requireAdmin, (_req, res) => {
    const data = loadCapsule();
    res.json({
      status: getUnlockState(data),
      mainHeading: data.mainHeading,
      subtitle: data.subtitle,
      waitingMessage: data.waitingMessage,
      celebrationHeadline: data.celebrationHeadline,
      mainMessage: data.mainMessage,
      mainMessageSignature: data.mainMessageSignature,
      quotes: data.quotes,
      wishes: data.wishes,
      friends: [...data.friends].sort((a, b) => a.order - b.order),
      memories: data.memories,
    });
  });

  app.post('/api/admin/friends', requireAdmin, (req, res) => {
    const data = loadCapsule();
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (!name) {
      res.status(400).json({ error: 'Friend name is required.' });
      return;
    }
    const fit: PhotoFit = req.body?.photoFit === 'cover' ? 'cover' : 'contain';
    const nextOrder = data.friends.reduce((max, f) => Math.max(max, f.order), 0) + 1;
    const defaultAngle = (nextOrder * 137.5 * Math.PI) / 180;
    const starX =
      typeof req.body?.starX === 'number'
        ? Math.min(88, Math.max(12, req.body.starX))
        : Math.round(50 + Math.cos(defaultAngle) * 28);
    const starY =
      typeof req.body?.starY === 'number'
        ? Math.min(82, Math.max(18, req.body.starY))
        : Math.round(48 + Math.sin(defaultAngle) * 24);

    const friend: StoredFriend = {
      id: makeSafeId(name),
      name: name.slice(0, 80),
      tagline: typeof req.body?.tagline === 'string' ? req.body.tagline.trim().slice(0, 120) : '',
      photoUrl: sanitizePhotoUrl(typeof req.body?.photoUrl === 'string' ? req.body.photoUrl : ''),
      photoFit: fit,
      starX,
      starY,
      quote: typeof req.body?.quote === 'string' ? req.body.quote.trim().slice(0, 400) : '',
      letter: typeof req.body?.letter === 'string' ? req.body.letter.trim().slice(0, 12000) : '',
      wish: typeof req.body?.wish === 'string' ? req.body.wish.trim().slice(0, 500) : '',
      order: nextOrder,
    };

    data.friends.push(friend);
    saveCapsule(data);
    res.status(201).json(friend);
  });

  app.put('/api/admin/friends/:id', requireAdmin, (req, res) => {
    const data = loadCapsule();
    const idx = data.friends.findIndex((f) => f.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Friend profile not found.' });
      return;
    }
    const existing = data.friends[idx];
    const name =
      typeof req.body?.name === 'string' && req.body.name.trim()
        ? req.body.name.trim().slice(0, 80)
        : existing.name;
    const fit: PhotoFit =
      req.body?.photoFit === 'cover' || req.body?.photoFit === 'contain'
        ? req.body.photoFit
        : existing.photoFit;

    const updated: StoredFriend = {
      ...existing,
      name,
      tagline:
        typeof req.body?.tagline === 'string'
          ? req.body.tagline.trim().slice(0, 120)
          : existing.tagline,
      photoUrl:
        typeof req.body?.photoUrl === 'string'
          ? sanitizePhotoUrl(req.body.photoUrl)
          : existing.photoUrl,
      photoFit: fit,
      starX:
        typeof req.body?.starX === 'number'
          ? Math.min(88, Math.max(12, req.body.starX))
          : existing.starX,
      starY:
        typeof req.body?.starY === 'number'
          ? Math.min(82, Math.max(18, req.body.starY))
          : existing.starY,
      quote:
        typeof req.body?.quote === 'string'
          ? req.body.quote.trim().slice(0, 400)
          : existing.quote,
      letter:
        typeof req.body?.letter === 'string'
          ? req.body.letter.trim().slice(0, 12000)
          : existing.letter,
      wish:
        typeof req.body?.wish === 'string'
          ? req.body.wish.trim().slice(0, 500)
          : existing.wish,
    };

    data.friends[idx] = updated;
    saveCapsule(data);
    res.json(updated);
  });

  app.delete('/api/admin/friends/:id', requireAdmin, (req, res) => {
    const data = loadCapsule();
    const next = data.friends.filter((f) => f.id !== req.params.id);
    if (next.length === data.friends.length) {
      res.status(404).json({ error: 'Friend profile not found.' });
      return;
    }
    data.friends = next;
    saveCapsule(data);
    res.json({ ok: true });
  });

  app.post('/api/admin/memories', requireAdmin, (req, res) => {
    const data = loadCapsule();
    const photoUrl = sanitizePhotoUrl(typeof req.body?.photoUrl === 'string' ? req.body.photoUrl : '');
    if (!photoUrl) {
      res.status(400).json({ error: 'Please attach a photo for this memory.' });
      return;
    }
    const memory: StoredMemory = {
      id: makeSafeId('memory'),
      title: typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 100) : 'A Memory',
      caption: typeof req.body?.caption === 'string' ? req.body.caption.trim().slice(0, 320) : '',
      dateLabel: typeof req.body?.dateLabel === 'string' ? req.body.dateLabel.trim().slice(0, 60) : '2026',
      photoUrl,
      photoFit: req.body?.photoFit === 'cover' ? 'cover' : 'contain',
    };
    data.memories.unshift(memory);
    saveCapsule(data);
    res.status(201).json(memory);
  });

  app.delete('/api/admin/memories/:id', requireAdmin, (req, res) => {
    const data = loadCapsule();
    data.memories = data.memories.filter((m) => m.id !== req.params.id);
    saveCapsule(data);
    res.json({ ok: true });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const data = loadCapsule();
    if (typeof req.body?.mainMessage === 'string' && req.body.mainMessage.trim()) {
      data.mainMessage = req.body.mainMessage.trim().slice(0, 15000);
    }
    if (typeof req.body?.mainMessageSignature === 'string' && req.body.mainMessageSignature.trim()) {
      data.mainMessageSignature = req.body.mainMessageSignature.trim().slice(0, 80);
    }
    if (typeof req.body?.celebrationHeadline === 'string' && req.body.celebrationHeadline.trim()) {
      data.celebrationHeadline = req.body.celebrationHeadline.trim().slice(0, 160);
    }
    if (Array.isArray(req.body?.quotes)) {
      const cleaned = req.body.quotes
        .map((q: unknown) => (typeof q === 'string' ? q.trim() : ''))
        .filter(Boolean)
        .slice(0, 12);
      if (cleaned.length > 0) {
        data.quotes = cleaned;
      }
    }
    saveCapsule(data);
    res.json({
      mainMessage: data.mainMessage,
      mainMessageSignature: data.mainMessageSignature,
      celebrationHeadline: data.celebrationHeadline,
      quotes: data.quotes,
    });
  });

  if (isProduction) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The 12:00 Time Capsule server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
