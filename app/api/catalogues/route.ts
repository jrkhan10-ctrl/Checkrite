import { NextResponse } from 'next/server';
import { CHECKRITE_REGIONS } from '@/lib/checkrite-data';
import { verifyBearerRequest } from '@/src/lib/auth-server.ts';
import { getOrCreateUser } from '@/src/db/users.ts';
import {
  createCatalogueRecord,
  listCatalogues,
} from '@/src/db/catalogues.ts';

export const dynamic = 'force-dynamic';

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

function matchesMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 4) return false;
  if (mimeType === 'application/pdf') {
    return buf.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (mimeType === 'image/png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/webp') {
    return (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

function sanitizeFileName(raw: string): string {
  const base = raw.split(/[/\\]/).pop() ?? 'catalogue';
  const cleaned = base.replace(/[^a-zA-Z0-9._\- ]/g, '_').trim();
  return cleaned.slice(0, 120) || 'catalogue';
}

export async function GET(req: Request) {
  try {
    const decoded = req.headers.get('authorization')
      ? await verifyBearerRequest(req)
      : null;
    const url = new URL(req.url);
    const regionParam = url.searchParams.get('region');
    const items = await listCatalogues(decoded?.uid ?? null, regionParam);
    return NextResponse.json({ catalogues: items });
  } catch (error: unknown) {
    console.error('Failed to list catalogues:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to load catalogues.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const decoded = await verifyBearerRequest(req);
  if (!decoded) {
    return NextResponse.json(
      { error: 'Please sign in to upload a catalogue.' },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();
    const fileEntry = formData.get('file');

    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        { error: 'Please attach a PDF or image catalogue file.' },
        { status: 400 }
      );
    }

    if (fileEntry.size <= 0) {
      return NextResponse.json(
        { error: 'The selected file is empty.' },
        { status: 400 }
      );
    }

    if (fileEntry.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: 'File exceeds the 8 MB upload limit.' },
        { status: 400 }
      );
    }

    const mimeType = fileEntry.type.toLowerCase().trim();
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: 'Only PDF, JPG, PNG, and WebP catalogues are supported.' },
        { status: 400 }
      );
    }

    const title = String(formData.get('title') ?? '').trim().slice(0, 120);
    const region = String(formData.get('region') ?? '').trim();
    const storeName = String(formData.get('storeName') ?? '')
      .trim()
      .slice(0, 100);
    const validUntil = String(formData.get('validUntil') ?? '')
      .trim()
      .slice(0, 40);
    const notesRaw = String(formData.get('notes') ?? '').trim().slice(0, 400);

    if (title.length < 2) {
      return NextResponse.json(
        { error: 'Please enter a catalogue title (at least 2 characters).' },
        { status: 400 }
      );
    }
    if (!CHECKRITE_REGIONS.includes(region as (typeof CHECKRITE_REGIONS)[number])) {
      return NextResponse.json(
        { error: 'Please select a valid Checkrite region.' },
        { status: 400 }
      );
    }
    if (!storeName) {
      return NextResponse.json(
        { error: 'Please specify a store or branch name.' },
        { status: 400 }
      );
    }
    if (!validUntil) {
      return NextResponse.json(
        { error: 'Please provide a valid-until date for this catalogue.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!matchesMagicBytes(buffer, mimeType)) {
      return NextResponse.json(
        { error: 'The file content does not match its declared PDF/image format.' },
        { status: 400 }
      );
    }

    const email = decoded.email ?? '';
    const displayName =
      typeof decoded.name === 'string' ? decoded.name : undefined;
    const owner = await getOrCreateUser(decoded.uid, email, displayName);

    const safeFileName = sanitizeFileName(fileEntry.name);
    const created = await createCatalogueRecord({
      userId: owner.id,
      title,
      region,
      storeName,
      validUntil,
      notes: notesRaw || null,
      fileName: safeFileName,
      mimeType,
      fileSizeBytes: buffer.byteLength,
      fileData: buffer.toString('base64'),
    });

    return NextResponse.json(
      { catalogue: { ...created, isOwner: true } },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Catalogue upload failed:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to upload catalogue.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
