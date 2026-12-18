import {
  getEnvConfig,
  getTrialStatus,
  githubGetFile,
  githubPutFile,
  verifyAdminToken,
} from './_utils.js';

const ALLOWED_EXT = new Set(['jpg', 'jpeg', 'png', 'webp']);

function hasValidImageMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 12) return false;
  if (ext === 'jpg' || ext === 'jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === 'png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (ext === 'webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export async function POST(request: Request) {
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

    const decoded = Buffer.from(base64Clean, 'base64');
    if (!hasValidImageMagicBytes(decoded, ext)) {
      return Response.json(
        { error: 'Invalid or corrupted image binary signature' },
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
