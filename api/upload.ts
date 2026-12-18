import {
  getEnvConfig,
  githubGetFile,
  githubPutFile,
  verifyAdminToken,
} from './_utils.js';

const ALLOWED_EXT = new Set(['jpg', 'jpeg', 'png', 'webp']);

export async function POST(request: Request) {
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
    const body = (await request.json()) as { filename?: string; base64Data?: string };
    const rawName = (body.filename || 'car.jpg').toLowerCase();
    const ext = rawName.split('.').pop() || 'jpg';
    if (!ALLOWED_EXT.has(ext)) {
      return Response.json(
        { error: 'Only jpg, jpeg, png, and webp images are allowed' },
        { status: 400 }
      );
    }

    const base64Clean = (body.base64Data || '').replace(/^data:image\/[a-z+]+;base64,/i, '').trim();
    if (!base64Clean || base64Clean.length > 4_000_000) {
      return Response.json(
        { error: 'Image is empty or exceeds size limit (~3MB)' },
        { status: 400 }
      );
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

    return Response.json({
      ok: true,
      url: `/images/cars/${safeFilename}`,
    });
  } catch (err) {
    console.error('Upload POST error:', err);
    return Response.json(
      { error: err instanceof Error ? err.message : 'Failed to upload image' },
      { status: 500 }
    );
  }
}
