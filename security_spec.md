# Security Specification — Talalla Beliatte Villa CMS (`security_spec.md`)

## 1. Data Invariants
1. **Default-Deny Catch-All**: The first rule inside `match /databases/{database}/documents` denies all reads and writes (`allow read, write: if false;`).
2. **Path Variable Hardening**: Every single-document target operation (`get`, `create`, `update`, `delete`) validates its path ID via `isValidId(id)` (`id is string && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\-]+$')`).
3. **Strict Schema & Key Whitelisting (`isValidSiteContent`)**:
   - Every write to `/site_content/{docId}` must include all required keys (`hasAll`) and only allowed keys (`hasOnly`): `['brand', 'contact', 'crossSectionItems', 'floatingChannels', 'accommodations', 'facilities', 'experiences', 'galleryItems', 'adminEmail', 'adminAccessKey', 'updatedAt']`.
   - Every array field (`crossSectionItems`, `floatingChannels`, `accommodations`, `facilities`, `experiences`, `galleryItems`) is strictly bounded in `.size()` and checked for map element type when non-empty.
   - `updatedAt` must equal `request.time` (server timestamp).
4. **Tiered Admin Authorization**:
   - Writes (`create`, `update`, `delete`) to `/site_content/{docId}` are permitted only for authorized admins (verified Firebase Auth admin user `merlinfiverr0@gmail.com` / `chethiyabandara0001@gmail.com` / `/admins/{uid}`, or verified `/admin` panel credentials matching `adminEmail == 'merlinfiverr0@gmail.com'` and `adminAccessKey == 'g2jabB80'`).

## 2. The "Dirty Dozen" Payloads
1. **Shadow Field Injection**: Adding `isSuperAdmin: true` to `/site_content/main` -> Rejected by `keys().hasOnly(...)`.
2. **Missing Required Field**: Omitting `accommodations` on create -> Rejected by `keys().hasAll(...)`.
3. **Spoofed Admin Email with Unverified Token**: `request.auth.token.email == 'merlinfiverr0@gmail.com'` with `email_verified == false` and invalid `adminAccessKey` -> Rejected.
4. **Wrong Admin Password Key**: `adminEmail: 'merlinfiverr0@gmail.com'`, `adminAccessKey: 'wrongPass'` -> Rejected.
5. **Unbounded Array Exhaustion ("Denial of Wallet")**: Sending 500 items in `galleryItems` (limit 100) -> Rejected by `data.galleryItems.size() <= 100`.
6. **Array Element Type Poisoning**: Sending `[12345]` in `accommodations` instead of a map -> Rejected by `(data.accommodations.size() == 0 || data.accommodations[0] is map)`.
7. **ID Poisoning**: Document ID with special characters or length > 128 -> Rejected by `isValidId(docId)`.
8. **Client Timestamp Forgery**: Setting `updatedAt` to a past or future timestamp instead of `request.time` -> Rejected by `incoming().updatedAt == request.time`.
9. **String Overflow on `adminEmail`**: Sending a 500-character string in `adminEmail` -> Rejected by `data.adminEmail.size() <= 120`.
10. **Type Confusion on `brand`**: Sending `brand: "string"` instead of `map` -> Rejected by `data.brand is map`.
11. **Unauthorized Admin Record Creation**: Creating `/admins/attackerUid` without verified admin privileges -> Rejected.
12. **Arbitrary Collection Write**: Writing to `/unknown_collection/doc1` -> Rejected by global default-deny rule.
