import { NextResponse } from 'next/server';
import { verifyBearerRequest } from '@/src/lib/auth-server.ts';
import {
  getCompetitionEntriesForUid,
  getOrCreateUser,
  getShoppingListForUid,
} from '@/src/db/users.ts';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const decoded = await verifyBearerRequest(req);
  if (!decoded) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const email = decoded.email ?? '';
    const displayName = typeof decoded.name === 'string' ? decoded.name : undefined;
    const profile = await getOrCreateUser(decoded.uid, email, displayName);
    const [shoppingList, competitionEntries] = await Promise.all([
      getShoppingListForUid(decoded.uid),
      getCompetitionEntriesForUid(decoded.uid),
    ]);

    return NextResponse.json({
      user: {
        id: profile.id,
        uid: profile.uid,
        displayName: profile.displayName,
        selectedRegion: profile.selectedRegion,
        selectedStoreId: profile.selectedStoreId,
        notifyEnabled: profile.notifyEnabled,
      },
      shoppingList,
      competitionEntries,
    });
  } catch (error: unknown) {
    console.error('Failed to sync user data from Cloud SQL:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to load user data';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
