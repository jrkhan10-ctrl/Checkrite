import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { catalogues, users } from './schema.ts';

export interface PublicCatalogueSummary {
  id: number;
  title: string;
  region: string;
  storeName: string;
  validUntil: string;
  notes: string | null;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  createdAt: Date;
  isOwner: boolean;
}

export async function listCatalogues(
  requesterUid?: string | null,
  regionFilter?: string | null
): Promise<PublicCatalogueSummary[]> {
  try {
    const query = db
      .select({
        id: catalogues.id,
        title: catalogues.title,
        region: catalogues.region,
        storeName: catalogues.storeName,
        validUntil: catalogues.validUntil,
        notes: catalogues.notes,
        fileName: catalogues.fileName,
        mimeType: catalogues.mimeType,
        fileSizeBytes: catalogues.fileSizeBytes,
        createdAt: catalogues.createdAt,
        ownerUid: users.uid,
      })
      .from(catalogues)
      .innerJoin(users, eq(catalogues.userId, users.id));

    const rows =
      regionFilter && regionFilter !== 'all'
        ? await query
            .where(eq(catalogues.region, regionFilter))
            .orderBy(desc(catalogues.createdAt))
            .limit(50)
        : await query.orderBy(desc(catalogues.createdAt)).limit(50);

    return rows.map(({ ownerUid, ...rest }) => ({
      ...rest,
      isOwner: Boolean(requesterUid && ownerUid === requesterUid),
    }));
  } catch (error) {
    console.error('Database catalogue list query failed:', error);
    throw new Error('Failed to load uploaded catalogues.', { cause: error });
  }
}

export async function createCatalogueRecord(input: {
  userId: number;
  title: string;
  region: string;
  storeName: string;
  validUntil: string;
  notes?: string | null;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  fileData: string;
}) {
  try {
    const inserted = await db
      .insert(catalogues)
      .values({
        userId: input.userId,
        title: input.title,
        region: input.region,
        storeName: input.storeName,
        validUntil: input.validUntil,
        notes: input.notes ?? null,
        fileName: input.fileName,
        mimeType: input.mimeType,
        fileSizeBytes: input.fileSizeBytes,
        fileData: input.fileData,
      })
      .returning({
        id: catalogues.id,
        title: catalogues.title,
        region: catalogues.region,
        storeName: catalogues.storeName,
        validUntil: catalogues.validUntil,
        notes: catalogues.notes,
        fileName: catalogues.fileName,
        mimeType: catalogues.mimeType,
        fileSizeBytes: catalogues.fileSizeBytes,
        createdAt: catalogues.createdAt,
      });

    return inserted[0];
  } catch (error) {
    console.error('Database catalogue insert failed:', error);
    throw new Error('Failed to save uploaded catalogue.', { cause: error });
  }
}

export async function getCatalogueFileById(id: number) {
  try {
    const rows = await db
      .select({
        id: catalogues.id,
        fileName: catalogues.fileName,
        mimeType: catalogues.mimeType,
        fileSizeBytes: catalogues.fileSizeBytes,
        fileData: catalogues.fileData,
      })
      .from(catalogues)
      .where(eq(catalogues.id, id))
      .limit(1);

    return rows[0] ?? null;
  } catch (error) {
    console.error('Database catalogue file lookup failed:', error);
    throw new Error('Failed to load catalogue file.', { cause: error });
  }
}

export async function deleteCatalogueByOwner(id: number, ownerUid: string) {
  try {
    const ownerRows = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.uid, ownerUid))
      .limit(1);

    const owner = ownerRows[0];
    if (!owner) {
      return { deleted: false, reason: 'not_found' as const };
    }

    const existingRows = await db
      .select({ id: catalogues.id, userId: catalogues.userId })
      .from(catalogues)
      .where(eq(catalogues.id, id))
      .limit(1);

    const existing = existingRows[0];
    if (!existing) {
      return { deleted: false, reason: 'not_found' as const };
    }
    if (existing.userId !== owner.id) {
      return { deleted: false, reason: 'forbidden' as const };
    }

    await db
      .delete(catalogues)
      .where(and(eq(catalogues.id, id), eq(catalogues.userId, owner.id)));

    return { deleted: true, reason: 'ok' as const };
  } catch (error) {
    console.error('Database catalogue delete failed:', error);
    throw new Error('Failed to delete catalogue.', { cause: error });
  }
}
