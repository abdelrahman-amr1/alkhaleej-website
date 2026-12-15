import {
  ApiRequest,
  ApiResponse,
  getEnvConfig,
  parseJsonBody,
  signAdminToken,
  timingSafeEqualStr,
  verifyAdminToken,
} from './_utils';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const { adminUser, adminPass, authSecret, githubToken } = getEnvConfig();

  if (req.method === 'GET') {
    const user = verifyAdminToken(req.headers.authorization, authSecret);
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    return res.status(200).json({
      authenticated: true,
      username: user,
      githubConfigured: Boolean(githubToken),
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!adminUser || !adminPass) {
    return res.status(503).json({
      error: 'Admin credentials not configured in Vercel Environment Variables (ADMIN_USERNAME, ADMIN_PASSWORD).',
    });
  }

  try {
    const body = await parseJsonBody<{ username?: string; password?: string }>(req);
    const username = (body.username || '').trim();
    const password = (body.password || '').trim();

    if (!timingSafeEqualStr(username, adminUser) || !timingSafeEqualStr(password, adminPass)) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const token = signAdminToken(username, authSecret);
    return res.status(200).json({
      token,
      username,
      githubConfigured: Boolean(githubToken),
    });
  } catch {
    return res.status(400).json({ error: 'Bad request' });
  }
}
