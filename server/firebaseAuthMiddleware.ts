import fs from 'fs';
import path from 'path';
import type { Request, Response, NextFunction } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

export interface AuthenticatedUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthenticatedUser;
    }
  }
}

function readProjectId(): string {
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (!fs.existsSync(configPath)) {
    throw new Error('Missing firebase-applet-config.json on server.');
  }
  const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as { projectId?: string };
  if (!raw.projectId || raw.projectId === 'remixed-project-id') {
    throw new Error('Firebase projectId is not configured in firebase-applet-config.json.');
  }
  return raw.projectId;
}

function getFirebaseAdminAuth() {
  const projectId = readProjectId();
  const app = getApps().length ? getApp() : initializeApp({ projectId });
  return getAuth(app);
}

/**
 * Verifies Firebase ID tokens cryptographically (signature, audience, issuer, expiry).
 * Does not require IAM or service account keys, so it works reliably on every Firebase project.
 */
export async function requireFirebaseAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
    return;
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 8192) {
    res.status(401).json({ error: 'Invalid authentication token.' });
    return;
  }

  try {
    const adminAuth = getFirebaseAdminAuth();
    const decoded = await adminAuth.verifyIdToken(idToken);
    if (!decoded.uid) {
      res.status(401).json({ error: 'Invalid user credentials.' });
      return;
    }
    if (decoded.email_verified !== true) {
      res.status(403).json({ error: 'Verified email account is required.' });
      return;
    }
    req.authUser = {
      uid: decoded.uid,
      email: decoded.email ?? null,
      emailVerified: true,
    };
    next();
  } catch (err) {
    console.error('Firebase ID token verification failed:', err instanceof Error ? err.message : 'Unknown error');
    res.status(401).json({ error: 'Session expired or invalid token. Please refresh or sign in again.' });
  }
}
