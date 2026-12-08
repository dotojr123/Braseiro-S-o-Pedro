# Security Specification — Braseiro São Pedro

## 1. Data Invariants
1. **Default-Deny Catch-All**: Every path not explicitly matched is denied (`allow read, write: if false`).
2. **PII Isolation (`users/{userId}`)**: Only the authenticated owner (`request.auth.uid == userId`) with a verified email (`request.auth.token.email_verified == true`) or verified admin can read or write a user profile.
3. **Reservation Ownership & Immutability (`reservations/{reservationId}`)**:
   - A reservation cannot be created unless `ownerId == request.auth.uid`, `status == 'pendente'`, `createdAt == request.time`, `updatedAt == request.time`, and all strings obey strict schema lengths and regex patterns.
   - `ownerId` and `createdAt` are immutable on updates.
   - Terminal state locking: once `status == 'cancelada'`, non-admin users cannot transition or mutate the reservation.
   - `allow list` explicitly requires `resource.data.ownerId == request.auth.uid || isAdmin()`.
4. **Workspace Logs (`workspaceLogs/{logId}`)**:
   - Immutable append-only audit records owned by `request.auth.uid`. Updates and deletes by non-admins are denied.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated read of `reservations/res-1` -> DENIED
2. Unauthenticated write to `reservations/res-1` -> DENIED
3. Spoofed `ownerId` on create (`ownerId: 'victim-uid'` != `request.auth.uid`) -> DENIED
4. Shadow/ghost field injection (`isAdmin: true`) on `users/{uid}` -> DENIED
5. Unverified email (`email_verified: false`) pretending to be admin `artnaweb2022@gmail.com` -> DENIED
6. Overlong `guestName` (> 100 chars) or invalid `date` format (`2026/12/08`) -> DENIED
7. Invalid `reservationId` path poisoning (`../admin/hack` or > 128 chars) -> DENIED
8. Cross-user `get` or `list` without matching `ownerId` -> DENIED
9. Client-forged `createdAt` timestamp (`!= request.time`) -> DENIED
10. Status shortcutting on create (`status: 'confirmada'` directly by non-admin guest) -> DENIED
11. Mutating `ownerId` or `createdAt` during reservation update -> DENIED
12. Mutating a `cancelada` (terminal) reservation as a non-admin user -> DENIED
