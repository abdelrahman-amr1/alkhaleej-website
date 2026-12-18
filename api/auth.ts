import {
  checkLoginRateLimit,
  clearLoginFailures,
  getClientIp,
  getEnvConfig,
  getTrialStatus,
  recordLoginFailure,
  signAdminToken,
  timingSafeEqualStr,
  verifyAdminToken,
} from './_utils.js';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const trial = getTrialStatus();

  if (url.searchParams.get('mode') === 'status') {
    return Response.json({ trial });
  }

  if (trial.expired) {
    return Response.json({ error: 'TRIAL_EXPIRED', trial }, { status: 403 });
  }

  const { authSecret, githubToken } = getEnvConfig();
  const user = verifyAdminToken(request, authSecret);
  if (!user) {
    return Response.json({ error: 'Unauthorized', trial }, { status: 401 });
  }
  return Response.json({
    authenticated: true,
    username: user,
    githubConfigured: Boolean(githubToken),
    trial,
  });
}

export async function POST(request: Request) {
  const trial = getTrialStatus();
  if (trial.expired) {
    return Response.json(
      {
        error: 'TRIAL_EXPIRED',
        message: 'انتهت الفترة التجريبية (5 أيام). يرجى التواصل مع المطور لتأكيد الاشتراك.',
        trial,
      },
      { status: 403 }
    );
  }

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

  const ip = getClientIp(request);
  const limit = checkLoginRateLimit(ip);
  if (!limit.allowed) {
    return Response.json(
      { error: `Too many failed attempts. Try again in ${limit.retryAfterSec}s.` },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
    );
  }

  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
      website?: string;
    };

    // Honeypot check: automated bots filling hidden fields are blocked
    if (body.website && body.website.trim().length > 0) {
      recordLoginFailure(ip);
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const username = (body.username || '').trim();
    const password = (body.password || '').trim();

    if (!timingSafeEqualStr(username, adminUser) || !timingSafeEqualStr(password, adminPass)) {
      recordLoginFailure(ip);
      // Small fixed delay to throttle brute-force bots
      await new Promise((r) => setTimeout(r, 400));
      return Response.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    clearLoginFailures(ip);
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
