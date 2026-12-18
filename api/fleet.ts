import {
  getEnvConfig,
  githubGetFile,
  githubPutFile,
  verifyAdminToken,
} from './_utils.js';

const FLEET_JSON_PATH = 'public/data/fleet.json';

export async function GET() {
  const { githubToken } = getEnvConfig();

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
    if (!Array.isArray(body.cars) || body.cars.length === 0) {
      return Response.json(
        { error: 'cars array is required and cannot be empty' },
        { status: 400 }
      );
    }

    const existing = await githubGetFile(FLEET_JSON_PATH);
    const jsonString = JSON.stringify(body.cars, null, 2) + '\n';
    await githubPutFile({
      path: FLEET_JSON_PATH,
      contentBase64: Buffer.from(jsonString, 'utf8').toString('base64'),
      message: `Admin update (${user}): update fleet pricing & catalog`,
      sha: existing?.sha,
    });

    return Response.json({
      ok: true,
      count: body.cars.length,
    });
  } catch (err) {
    console.error('Fleet PUT error:', err);
    return Response.json(
      { error: err instanceof Error ? err.message : 'Failed to save fleet changes' },
      { status: 500 }
    );
  }
}
