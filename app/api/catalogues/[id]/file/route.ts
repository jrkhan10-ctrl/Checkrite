import { NextResponse } from 'next/server';
import { getCatalogueFileById } from '@/src/db/catalogues.ts';

export const dynamic = 'force-dynamic';

const SAFE_SERVE_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params;
  const catalogueId = Number.parseInt(rawId, 10);
  if (!Number.isInteger(catalogueId) || catalogueId <= 0 || String(catalogueId) !== rawId) {
    return NextResponse.json({ error: 'Invalid catalogue ID.' }, { status: 400 });
  }

  try {
    const record = await getCatalogueFileById(catalogueId);
    if (!record) {
      return NextResponse.json({ error: 'Catalogue not found.' }, { status: 404 });
    }

    const mimeType = SAFE_SERVE_TYPES.has(record.mimeType)
      ? record.mimeType
      : 'application/octet-stream';
    const bytes = Buffer.from(record.fileData, 'base64');
    const url = new URL(req.url);
    const forceDownload = url.searchParams.get('download') === '1';
    const safeName = record.fileName.replace(/["\r\n]/g, '_');

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Length': String(bytes.byteLength),
        'Content-Disposition': `${forceDownload ? 'attachment' : 'inline'}; filename="${safeName}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (error: unknown) {
    console.error('Catalogue file stream failed:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve catalogue file.' },
      { status: 500 }
    );
  }
}
