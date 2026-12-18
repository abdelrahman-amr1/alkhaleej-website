import {
  getEnvConfig,
  signAdminToken,
  timingSafeEqualStr,
  verifyAdminToken,
} from './_utils.js';

export async function GET(request: Request) {
  const { authSecret, githubToken } = getEnvConfig();
  const user = verifyAdminToken(request, authSecret);
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return Response.json({
    authenticated: true,
    username: user,
    githubConfigured: Boolean(githubToken),
  });
}

export async function POST(request: Request) {
  const { adminUser, adminPass, authSecret, githubToken } = getEnvConfig();

  if (!adminUser || !adminPass) {
    return Response.json(
      {
        error:
          'Admin credentials not configured in Vercel Environment Variables (ADMIN_USERNAME, ADMIN_PASSWORD).',
      },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as { username?: string; password?: string };
    const username = (body.username || '').trim();
    const password = (body.password || '').trim();

    if (!timingSafeEqualStr(username, adminUser) || !timingSafeEqualStr(password, adminPass)) {
      return Response.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    const token = signAdminToken(username, authSecret);
    return Response.json({
      token,
      username,
      githubConfigured: Boolean(githubToken),
    });
  } catch (err) {
    console.error('Auth POST error:', err);
    return Response.json({ error: 'Bad request' }, { status: 400 });
  }
}
