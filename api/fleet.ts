import {
  ApiRequest,
  ApiResponse,
  getEnvConfig,
  githubGetFile,
  githubPutFile,
  parseJsonBody,
  verifyAdminToken,
} from './_utils';

const FLEET_JSON_PATH = 'public/data/fleet.json';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const { authSecret, githubToken } = getEnvConfig();

  if (req.method === 'GET') {
    if (!githubToken) {
      return res.status(200).json({ source: 'static', cars: null, githubConfigured: false });
    }
    try {
      const file = await githubGetFile(FLEET_JSON_PATH);
      if (!file) {
        return res.status(404).json({ error: 'fleet.json not found' });
      }
      const decoded = Buffer.from(file.content.replace(/\n/g, ''), 'base64').toString('utf8');
      return res.status(200).json({
        source: 'github',
        githubConfigured: true,
        cars: JSON.parse(decoded),
      });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to load fleet from GitHub',
      });
    }
  }

  if (req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = verifyAdminToken(req.headers.authorization, authSecret);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!githubToken) {
    return res.status(503).json({
      error: 'GITHUB_TOKEN is missing in Vercel Environment Variables.',
    });
  }

  try {
    const body = await parseJsonBody<{ cars?: unknown[] }>(req);
    if (!Array.isArray(body.cars) || body.cars.length === 0) {
      return res.status(400).json({ error: 'cars array is required and cannot be empty' });
    }

    const existing = await githubGetFile(FLEET_JSON_PATH);
    const jsonString = JSON.stringify(body.cars, null, 2) + '\n';
    await githubPutFile({
      path: FLEET_JSON_PATH,
      contentBase64: Buffer.from(jsonString, 'utf8').toString('base64'),
      message: `Admin update (${user}): update fleet pricing & catalog`,
      sha: existing?.sha,
    });

    return res.status(200).json({
      ok: true,
      count: body.cars.length,
    });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to save fleet changes',
    });
  }
}
