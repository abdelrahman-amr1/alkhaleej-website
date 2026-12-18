import crypto from 'node:crypto';

const DEFAULT_REPO = 'abdelrahman-amr1/alkhaleej-website';
const DEFAULT_BRANCH = 'main';
const DEFAULT_TRIAL_START = '2026-12-15T23:18:00+02:00';
const DEFAULT_TRIAL_END = '2026-12-22T23:18:00+02:00';

export interface TrialStatus {
  subscriptionActive: boolean;
  expired: boolean;
  serverNow: number;
  startAt: number;
  expiresAt: number;
  remainingMs: number;
}

export function getTrialStatus(): TrialStatus {
  const subscriptionActive = (process.env.SUBSCRIPTION_ACTIVE || '').trim().toLowerCase() === 'true';
  const startAt = Date.parse(DEFAULT_TRIAL_START);
  const envEnd = (process.env.TRIAL_EXPIRES_AT || '').trim();
  const parsedEnd = envEnd ? Date.parse(envEnd) : NaN;
  const expiresAt = Number.isFinite(parsedEnd) ? parsedEnd : Date.parse(DEFAULT_TRIAL_END);
  const serverNow = Date.now();
  const remainingMs = Math.max(0, expiresAt - serverNow);
  const expired = !subscriptionActive && serverNow >= expiresAt;

  return {
    subscriptionActive,
    expired,
    serverNow,
    startAt,
    expiresAt,
    remainingMs,
  };
}

// Per-instance brute-force rate limiter (Fluid Compute reuses warm instances)
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_FAILS = 6;
const loginFailures = new Map<string, { count: number; resetAt: number }>();

export function getClientIp(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const rec = loginFailures.get(ip);
  if (!rec || now > rec.resetAt) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (rec.count >= MAX_LOGIN_FAILS) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((rec.resetAt - now) / 1000)) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordLoginFailure(ip: string) {
  const now = Date.now();
  const rec = loginFailures.get(ip);
  if (!rec || now > rec.resetAt) {
    loginFailures.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    rec.count += 1;
  }
  // Cap map size against memory bloat
  if (loginFailures.size > 2000) {
    loginFailures.clear();
  }
}

export function clearLoginFailures(ip: string) {
  loginFailures.delete(ip);
}

export function getEnvConfig() {
  const adminPass = (process.env.ADMIN_PASSWORD || '').trim();
  const rawSecret = (process.env.AUTH_SECRET || adminPass).trim();
  const authSecret = rawSecret
    ? crypto.createHash('sha256').update(`alkhaleej-hmac-v1:${rawSecret}`).digest('hex')
    : '';

  return {
    adminUser: (process.env.ADMIN_USERNAME || '').trim(),
    adminPass,
    authSecret,
    githubToken: (process.env.GITHUB_TOKEN || '').trim(),
    githubRepo: (process.env.GITHUB_REPO || DEFAULT_REPO).trim(),
    githubBranch: (process.env.GITHUB_BRANCH || DEFAULT_BRANCH).trim(),
  };
}

/** Constant-time equality using SHA-256 digests so input lengths are never leaked */
export function timingSafeEqualStr(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function signAdminToken(username: string, secret: string): string {
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: Date.now() + 8 * 60 * 60 * 1000 }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(request: Request, secret: string): string | null {
  const raw = request.headers.get('authorization');
  if (!secret || !raw || !raw.startsWith('Bearer ')) return null;
  const token = raw.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (!timingSafeEqualStr(sig, expectedSig)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      u?: string;
      exp?: number;
    };
    if (!data.u || !data.exp || Date.now() > data.exp) return null;
    return data.u;
  } catch {
    return null;
  }
}

interface GitHubFileResponse {
  sha: string;
  content: string;
}

export async function githubGetFile(path: string) {
  const { githubToken, githubRepo, githubBranch } = getEnvConfig();
  if (!githubToken) {
    throw new Error('GITHUB_TOKEN_MISSING');
  }
  const url = `https://api.github.com/repos/${githubRepo}/contents/${encodeURI(path)}?ref=${encodeURIComponent(
    githubBranch
  )}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${githubToken}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'alkhaleej-admin-api',
    },
  });
  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub GET failed (${res.status}): ${errText}`);
  }
  return (await res.json()) as GitHubFileResponse;
}

export async function githubPutFile(params: {
  path: string;
  contentBase64: string;
  message: string;
  sha?: string;
}) {
  const { githubToken, githubRepo, githubBranch } = getEnvConfig();
  if (!githubToken) {
    throw new Error('GITHUB_TOKEN_MISSING');
  }
  const url = `https://api.github.com/repos/${githubRepo}/contents/${encodeURI(params.path)}`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${githubToken}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'alkhaleej-admin-api',
    },
    body: JSON.stringify({
      message: params.message,
      content: params.contentBase64,
      branch: githubBranch,
      ...(params.sha ? { sha: params.sha } : {}),
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub PUT failed (${res.status}): ${errText}`);
  }
  return await res.json();
}
