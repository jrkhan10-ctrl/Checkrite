import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  selectedRegion: text('selected_region').notNull().default('Free State'),
  selectedStoreId: text('selected_store_id').notNull().default('harrismith'),
  notifyEnabled: boolean('notify_enabled').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const shoppingListItems = pgTable('shopping_list_items', {
  id: serial('id').primaryKey(),
  itemKey: text('item_key').notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  productId: text('product_id'),
  name: text('name').notNull(),
  size: text('size'),
  price: doublePrecision('price').notNull().default(0),
  wasPrice: doublePrecision('was_price'),
  quantity: integer('quantity').notNull().default(1),
  checked: boolean('checked').notNull().default(false),
  custom: boolean('custom').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const competitionEntries = pgTable('competition_entries', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  fullName: text('full_name').notNull(),
  phone: text('phone').notNull(),
  receiptNumber: text('receipt_number').notNull(),
  branchName: text('branch_name').notNull(),
  region: text('region').notNull(),
  status: text('status').notNull().default('submitted'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const catalogues = pgTable('catalogues', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  region: text('region').notNull(),
  storeName: text('store_name').notNull(),
  validUntil: text('valid_until').notNull(),
  notes: text('notes'),
  fileName: text('file_name').notNull(),
  mimeType: text('mime_type').notNull(),
  fileSizeBytes: integer('file_size_bytes').notNull(),
  fileData: text('file_data').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  shoppingListItems: many(shoppingListItems),
  competitionEntries: many(competitionEntries),
  catalogues: many(catalogues),
}));

export const shoppingListItemsRelations = relations(shoppingListItems, ({ one }) => ({
  owner: one(users, {
    fields: [shoppingListItems.userId],
    references: [users.id],
  }),
}));

export const competitionEntriesRelations = relations(competitionEntries, ({ one }) => ({
  owner: one(users, {
    fields: [competitionEntries.userId],
    references: [users.id],
  }),
}));

export const cataloguesRelations = relations(catalogues, ({ one }) => ({
  owner: one(users, {
    fields: [catalogues.userId],
    references: [users.id],
  }),
}));
