import { NextRequest, NextResponse } from 'next/server';
import { validateSession } from '@/lib/auth';
import { promises as fs } from 'fs';
import path from 'path';
import sharp from 'sharp';
import { HOME_MEDIA_PREFIX, HOME_PHOTOS } from '@/lib/homeContent';

/**
 * POST /api/admin/homepage-photo   (admin only)
 *
 * Upload a new photo for one place ("slot") of the homepage. Used by the admin panel,
 * Content → Homepage.
 *
 * Why not the normal media upload: browsers keep the site's images for a year, so
 * replacing a file under the same name would keep showing the old photo to returning
 * visitors. Here every upload gets a NEW file name; the homepage then points to it.
 * The photo is also kept large enough for a full computer screen (the normal upload
 * shrinks to 1200 px).
 *
 * The file is saved in public/uploads/homepage/ and shown through /home-media/<name>
 * (see src/app/home-media/[file]/route.ts), which works straight away, without restarting the site.
 */

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads', 'homepage');
const MAX_FILE_SIZE = 12 * 1024 * 1024; // 12 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export async function POST(request: NextRequest) {
  try {
    const session = await validateSession();
    if (!session.success) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const slot = String(formData.get('slot') || '');

    if (!HOME_PHOTOS[slot]) {
      return NextResponse.json({ success: false, error: 'Unknown photo place' }, { status: 400 });
    }
    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ success: false, error: 'Please upload a JPG, PNG or WebP photo.' }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ success: false, error: 'This photo is too large. The maximum is 12 MB.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.mkdir(UPLOAD_DIR, { recursive: true });

    // New name on every upload: <slot>-<time>.webp
    const filename = `${slot}-${Date.now().toString(36)}.webp`;
    const info = await sharp(buffer)
      .rotate() // respect the phone's portrait/landscape orientation
      .resize(2000, 2400, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(path.join(UPLOAD_DIR, filename));

    return NextResponse.json({
      success: true,
      path: `${HOME_MEDIA_PREFIX}${filename}`,
      width: info.width,
      height: info.height,
    });
  } catch (error) {
    console.error('Homepage photo upload error:', error);
    return NextResponse.json({ success: false, error: 'The photo could not be saved. Please try again.' }, { status: 500 });
  }
}
