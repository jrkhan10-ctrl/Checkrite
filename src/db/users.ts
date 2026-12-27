import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { competitionEntries, shoppingListItems, users } from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        ...(displayName ? { displayName } : {}),
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          ...(displayName ? { displayName } : {}),
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getShoppingListForUid(uid: string) {
  try {
    return await db
      .select({
        id: shoppingListItems.id,
        itemKey: shoppingListItems.itemKey,
        productId: shoppingListItems.productId,
        name: shoppingListItems.name,
        size: shoppingListItems.size,
        price: shoppingListItems.price,
        wasPrice: shoppingListItems.wasPrice,
        quantity: shoppingListItems.quantity,
        checked: shoppingListItems.checked,
        custom: shoppingListItems.custom,
      })
      .from(shoppingListItems)
      .innerJoin(users, eq(shoppingListItems.userId, users.id))
      .where(eq(users.uid, uid));
  } catch (error) {
    console.error('Database shopping list query failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getCompetitionEntriesForUid(uid: string) {
  try {
    return await db
      .select({
        id: competitionEntries.id,
        fullName: competitionEntries.fullName,
        phone: competitionEntries.phone,
        receiptNumber: competitionEntries.receiptNumber,
        branchName: competitionEntries.branchName,
        region: competitionEntries.region,
        status: competitionEntries.status,
        createdAt: competitionEntries.createdAt,
      })
      .from(competitionEntries)
      .innerJoin(users, eq(competitionEntries.userId, users.id))
      .where(eq(users.uid, uid));
  } catch (error) {
    console.error('Database competition entries query failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
