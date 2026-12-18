import crypto from 'node:crypto';

const DEFAULT_REPO = 'abdelrahman-amr1/alkhaleej-website';
const DEFAULT_BRANCH = 'main';

export function getEnvConfig() {
  return {
    adminUser: (process.env.ADMIN_USERNAME || '').trim(),
    adminPass: (process.env.ADMIN_PASSWORD || '').trim(),
    authSecret: (process.env.AUTH_SECRET || process.env.ADMIN_PASSWORD || '').trim(),
    githubToken: (process.env.GITHUB_TOKEN || '').trim(),
    githubRepo: (process.env.GITHUB_REPO || DEFAULT_REPO).trim(),
    githubBranch: (process.env.GITHUB_BRANCH || DEFAULT_BRANCH).trim(),
  };
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function signAdminToken(username: string, secret: string): string {
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: Date.now() + 12 * 60 * 60 * 1000 }),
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
