import {
  getEnvConfig,
  getTrialStatus,
  githubGetFile,
  githubPutFile,
  verifyAdminToken,
} from './_utils.js';

const FLEET_JSON_PATH = 'public/data/fleet.json';
const VALID_CATEGORIES = new Set(['sedan', 'suv', 'van']);
const VALID_TIERS = new Set(['egp', 'vip']);
const VALID_CURRENCIES = new Set(['EGP', 'USD']);

function sanitizeStr(v: unknown, maxLen: number): string {
  return typeof v === 'string' ? v.trim().slice(0, maxLen) : '';
}

function validateAndSanitizeCars(rawCars: unknown[]): unknown[] | null {
  if (rawCars.length === 0 || rawCars.length > 100) return null;
  const sanitized = [];

  for (const item of rawCars) {
    if (!item || typeof item !== 'object') return null;
    const c = item as Record<string, unknown>;
    const id = sanitizeStr(c.id, 64).replace(/[^a-zA-Z0-9_-]/g, '');
    const nameAr = sanitizeStr(c.nameAr, 120);
    const nameEn = sanitizeStr(c.nameEn, 120);
    const brand = sanitizeStr(c.brand, 80);
    const year = Number(c.year);
    const category = sanitizeStr(c.category, 16);
    const priceValue = Number(c.priceValue);
    const currency = sanitizeStr(c.currency, 8);
    const seats = Number(c.seats);

    if (
      !id ||
      !nameAr ||
      !nameEn ||
      !brand ||
      !Number.isFinite(year) ||
      year < 1995 ||
      year > 2035 ||
      !VALID_CATEGORIES.has(category) ||
      !Number.isFinite(priceValue) ||
      priceValue < 0 ||
      priceValue > 1_000_000 ||
      !VALID_CURRENCIES.has(currency) ||
      !Number.isFinite(seats) ||
      seats < 1 ||
      seats > 60
    ) {
      return null;
    }

    if (!Array.isArray(c.variants) || c.variants.length === 0 || c.variants.length > 12) {
      return null;
    }

    const variants = [];
    for (const rv of c.variants) {
      if (!rv || typeof rv !== 'object') return null;
      const v = rv as Record<string, unknown>;
      const image = sanitizeStr(v.image, 260);
      // Only permit relative local /images/ paths to prevent URL/XSS injection
      if (!image.startsWith('/images/') || image.includes('..')) {
        return null;
      }
      variants.push({
        labelAr: sanitizeStr(v.labelAr, 60) || 'صورة',
        labelEn: sanitizeStr(v.labelEn, 60) || 'Photo',
        image,
      });
    }

    const tier = currency === 'USD' ? 'vip' : VALID_TIERS.has(String(c.tier)) ? String(c.tier) : 'egp';
    const sortOrderScore = currency === 'USD' ? Math.round(priceValue * 50) : Math.round(priceValue);
    const badgeAr = sanitizeStr(c.badgeAr, 80);
    const badgeEn = sanitizeStr(c.badgeEn, 80);

    sanitized.push({
      id,
      nameAr,
      nameEn,
      brand,
      year: Math.round(year),
      category,
      tier,
      priceValue: Math.round(priceValue),
      currency,
      sortOrderScore,
      seats: Math.round(seats),
      ...(badgeAr ? { badgeAr } : {}),
      ...(badgeEn ? { badgeEn } : {}),
      specsAr: Array.isArray(c.specsAr)
        ? c.specsAr.slice(0, 8).map((s) => sanitizeStr(s, 80)).filter(Boolean)
        : [],
      specsEn: Array.isArray(c.specsEn)
        ? c.specsEn.slice(0, 8).map((s) => sanitizeStr(s, 80)).filter(Boolean)
        : [],
      variants,
    });
  }

  return sanitized;
}

export async function GET(request: Request) {
  const trial = getTrialStatus();
  if (trial.expired) {
    return Response.json({ error: 'TRIAL_EXPIRED' }, { status: 403 });
  }
  const { authSecret, githubToken } = getEnvConfig();
  // Protect GitHub API reads behind Admin auth so bots cannot exhaust GitHub rate limits
  const user = verifyAdminToken(request, authSecret);
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!githubToken) {
    return Response.json({ source: 'static', cars: null, githubConfigured: false });
  }

  try {
    const file = await githubGetFile(FLEET_JSON_PATH);
    if (!file) {
      return Response.json({ error: 'fleet.json not found' }, { status: 404 });
    }
    const decoded = Buffer.from(file.content.replace(/\n/g, ''), 'base64').toString('utf8');
    return Response.json({
      source: 'github',
      githubConfigured: true,
      cars: JSON.parse(decoded),
    });
  } catch (err) {
    console.error('Fleet GET error:', err);
    return Response.json(
      { error: err instanceof Error ? err.message : 'Failed to load fleet from GitHub' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const trial = getTrialStatus();
  if (trial.expired) {
    return Response.json({ error: 'TRIAL_EXPIRED' }, { status: 403 });
  }
  const { authSecret, githubToken } = getEnvConfig();
  const user = verifyAdminToken(request, authSecret);
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!githubToken) {
    return Response.json(
      { error: 'GITHUB_TOKEN is missing in Vercel Environment Variables.' },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as { cars?: unknown[] };
    if (!Array.isArray(body.cars)) {
      return Response.json({ error: 'cars array is required' }, { status: 400 });
    }

    const sanitizedCars = validateAndSanitizeCars(body.cars);
    if (!sanitizedCars) {
      return Response.json({ error: 'Invalid car payload structure or values' }, { status: 400 });
    }

    const existing = await githubGetFile(FLEET_JSON_PATH);
    const jsonString = JSON.stringify(sanitizedCars, null, 2) + '\n';
    await githubPutFile({
      path: FLEET_JSON_PATH,
      contentBase64: Buffer.from(jsonString, 'utf8').toString('base64'),
      message: `Admin update (${user}): update fleet pricing & catalog`,
      sha: existing?.sha,
    });

    return Response.json({
      ok: true,
      count: sanitizedCars.length,
    });
  } catch (err) {
    console.error('Fleet PUT error:', err);
    return Response.json(
      { error: err instanceof Error ? err.message : 'Failed to save fleet changes' },
      { status: 500 }
    );
  }
}
