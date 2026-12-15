import {
  ApiRequest,
  ApiResponse,
  getEnvConfig,
  githubGetFile,
  githubPutFile,
  parseJsonBody,
  verifyAdminToken,
} from './_utils';

const ALLOWED_EXT = new Set(['jpg', 'jpeg', 'png', 'webp']);

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { authSecret, githubToken } = getEnvConfig();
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
    const body = await parseJsonBody<{ filename?: string; base64Data?: string }>(req);
    const rawName = (body.filename || 'car.jpg').toLowerCase();
    const ext = rawName.split('.').pop() || 'jpg';
    if (!ALLOWED_EXT.has(ext)) {
      return res.status(400).json({ error: 'Only jpg, jpeg, png, and webp images are allowed' });
    }

    const base64Clean = (body.base64Data || '').replace(/^data:image\/[a-z+]+;base64,/i, '').trim();
    if (!base64Clean || base64Clean.length > 4_000_000) {
      return res.status(400).json({ error: 'Image is empty or exceeds size limit (~3MB)' });
    }

    const slug = rawName
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
    const safeFilename = `${slug || 'car'}-${Date.now()}.${ext}`;
    const repoPath = `public/images/cars/${safeFilename}`;

    const existing = await githubGetFile(repoPath);
    await githubPutFile({
      path: repoPath,
      contentBase64: base64Clean,
      message: `Admin upload (${user}): add car photo ${safeFilename}`,
      sha: existing?.sha,
    });

    return res.status(200).json({
      ok: true,
      url: `/images/cars/${safeFilename}`,
    });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to upload image',
    });
  }
}
