import { promises as fs } from 'fs';
import path from 'path';

/**
 * GET /home-media/<name>.webp
 *
 * Shows a homepage photo that was uploaded in the admin panel (saved in
 * public/uploads/homepage/ by /api/admin/homepage-photo).
 *
 * The site only knows the files that were in /public when it started, so a photo
 * uploaded later would not show until the next restart. Reading it from disk here
 * makes it show immediately. Every upload has a unique name, so it can be cached for a year.
 */

export const dynamic = 'force-dynamic';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads', 'homepage');

export async function GET(_request: Request, { params }: { params: { file: string } }) {
  const name = params.file;
  // letters, digits and dashes only, ending in .webp: no folders, no "..".
  if (!/^[A-Za-z0-9-]+\.webp$/.test(name)) {
    return new Response('Not found', { status: 404 });
  }
  try {
    const data = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': 'image/webp',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
