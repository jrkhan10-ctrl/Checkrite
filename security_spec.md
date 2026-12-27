# Checkrite Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **Default Deny**: No path outside `/users/{userId}` and its explicit subcollections (`private/info`, `shoppingList/{itemId}`, `competitionEntries/{entryId}`) may be read or written.
2. **Owner-Only Access & PII Isolation**: Every user document, email record, shopping list item, and competition entry (which includes `fullName` and `phone`) is readable and writable **only** by the verified authenticated owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
3. **Master Gate**: Subcollection mutations on `shoppingList/{itemId}` and `competitionEntries/{entryId}` verify that the parent `/users/{userId}` document exists and belongs to `request.auth.uid` (and atomically exists on create/update).
4. **Strict Key Allowlists & Size Bounds**: Every `create` verifies `hasAll` + `hasOnly` with strict type checks, string `.size()` bounds, regex IDs (`^[a-zA-Z0-9_\-]+$`), and numeric bounds. Every `update` wraps `isValid[Entity](incoming())` and uses named action branches with `affectedKeys().hasOnly(...)`.
5. **Immutable Identity & Temporal Integrity**: `ownerId` and `createdAt` cannot be modified after creation. `createdAt == request.time` on create; `updatedAt == request.time` on create/update.
6. **Terminal State on Competition Entries**: Once a competition entry is created with `status == 'submitted'`, client updates and deletes are denied to preserve till-slip audit integrity.
7. **Secure List Queries**: `allow list` on `shoppingList` and `competitionEntries` requires `isVerifiedOwner(userId) && resource.data.ownerId == request.auth.uid`.

## 2. The "Dirty Dozen" Attack Payloads (All MUST Return `PERMISSION_DENIED`)
1. **Unauthenticated read** of `/users/alice/shoppingList/item-1` (missing `request.auth`).
2. **Cross-tenant read** by `bob` on `/users/alice/private/info` (PII blanket test).
3. **Unverified email write** where `request.auth.token.email_verified == false` creating `/users/alice`.
4. **Identity spoofing** where `alice` writes `/users/alice/shoppingList/item-1` with `ownerId: "bob"`.
5. **Shadow / ghost field injection** adding `isAdmin: true` to `/users/alice` on create.
6. **Invalid region enum** setting `selectedRegion: "Atlantis"` on `/users/alice`.
7. **ID poisoning** creating `/users/alice/shoppingList/bad$id!with/1500chars`.
8. **Value poisoning** updating `quantity: 99999` or `price: -50` on `/users/alice/shoppingList/item-1`.
9. **Timestamp spoofing** sending a client Date instead of `serverTimestamp()` for `createdAt`.
10. **Immutable field hijack** updating `ownerId` or `createdAt` on `/users/alice`.
11. **Orphaned subcollection write** creating `/users/alice/shoppingList/item-1` before `/users/alice` parent doc exists.
12. **Competition entry tampering** attempting to `update` or `delete` a submitted entry at `/users/alice/competitionEntries/entry-1`.
