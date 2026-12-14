# VaultDesk Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Verified Identity**: All authenticated reads and writes require `request.auth != null` and `request.auth.token.email_verified == true`.
2. **No Self-Assigned Admin Privileges**: An agent creating `/agents/{agentId}` can only set `role: 'agent'` (unless their verified email matches the bootstrapped admin `harismian21@gmail.com`). Users can never escalate their own `role`.
3. **Zero PII Exposure**: `/agents/{agentId}` stores only `uid`, `displayName`, `role`, `createdAt`, `updatedAt` — never email, phone, or address — and is strictly readable only by the owner or an admin.
4. **Team Shared Notes & Quick Replies**: Every `/liveNotes/{noteId}` and `/quickReplies/{replyId}` document must have `ownerId == request.auth.uid` on create, `visibility == 'team'`, valid `isValidId()`, server timestamps (`createdAt == request.time`, `updatedAt == request.time`), and strict string length bounds matching `firebase-blueprint.json`.
5. **Immutable Audit Fields & Terminal Locking**: `id`, `ownerId`, `visibility`, and `createdAt` are immutable after creation. Archived notes (`status == 'Archived'`) cannot be edited by non-owners/non-admins except re-activation by owner or admin; closed sessions (`status == 'closed'`) cannot accept new messages or non-admin edits.
6. **Master Gate on Subcollections**: `/sessions/{sessionId}/messages/{messageId}` verifies parent `/sessions/{sessionId}` exists, belongs to `request.auth.uid`, and has `status == 'open'`.

## 2. The Dirty Dozen Adversarial Payloads
1. **Unauthenticated Read/Write**: Reading `/liveNotes` or writing `/liveNotes/n1` with `auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: Request with `email: 'harismian21@gmail.com'` and `email_verified: false` -> `PERMISSION_DENIED`.
3. **Self-Assigned Admin Role**: Creating `/agents/u1` with `{ role: 'admin' }` as non-admin user -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Creating `/liveNotes/n1` with all valid fields plus ghost field `isVerified: true` -> `PERMISSION_DENIED`.
5. **ID Poisoning**: Creating `/liveNotes/../../../bad id!@#` or a 500-char ID -> `PERMISSION_DENIED`.
6. **Identity Spoofing**: Creating `/liveNotes/n1` with `ownerId: 'someone-else'` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Creating `/liveNotes/n1` with client-backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
8. **Value Poisoning / Denial of Wallet**: Updating `fix` on `/liveNotes/n1` with a 50,000-character string or non-string boolean -> `PERMISSION_DENIED`.
9. **Immutable Field Tampering**: Updating `ownerId` or `createdAt` on `/liveNotes/n1` -> `PERMISSION_DENIED`.
10. **Cross-Agent Session Access**: Reading or listing `/sessions` belonging to another `ownerId` -> `PERMISSION_DENIED`.
11. **Orphaned / Closed Session Message Write**: Creating a message under a non-existent or `status == 'closed'` session -> `PERMISSION_DENIED`.
12. **Cross-User Profile Scraping**: Reading `/agents/otherUid` as a regular agent -> `PERMISSION_DENIED`.
