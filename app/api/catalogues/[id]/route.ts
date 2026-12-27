import { NextResponse } from 'next/server';
import { verifyBearerRequest } from '@/src/lib/auth-server.ts';
import { deleteCatalogueByOwner } from '@/src/db/catalogues.ts';

export const dynamic = 'force-dynamic';

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const decoded = await verifyBearerRequest(req);
  if (!decoded) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const catalogueId = Number.parseInt(rawId, 10);
  if (!Number.isInteger(catalogueId) || catalogueId <= 0 || String(catalogueId) !== rawId) {
    return NextResponse.json({ error: 'Invalid catalogue ID.' }, { status: 400 });
  }

  try {
    const result = await deleteCatalogueByOwner(catalogueId, decoded.uid);
    if (!result.deleted) {
      if (result.reason === 'forbidden') {
        return NextResponse.json(
          { error: 'You can only delete catalogues you uploaded.' },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { error: 'Catalogue not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    console.error('Catalogue delete failed:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to delete catalogue.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
