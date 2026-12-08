# Security Specification & Threat Model (Firestore Rules TDD)

## Data Invariants
1. **Owner-Scoped Progress & Alerts**: A student's `progress`, `activity`, `private/info`, and `alerts` documents under `/users/{userId}` can only be accessed by that authenticated `userId` (`request.auth.uid == userId`) or a verified Admin.
2. **Privilege Escalation Prevention**: Users creating `/users/{userId}` can only assign `role: 'student'`, never `'admin'`, and cannot change their `role` on update unless they are already an Admin.
3. **PII Isolation**: User email addresses reside solely in `/users/{userId}/private/info` and are strictly readable only by the owner or an Admin.
4. **Broadcast Announcements Governance**: Platform-wide `/announcements/{announcementId}` can be read by signed-in users when `active == true` (or any status by Admin), and can ONLY be created, updated, or deleted by a verified Admin (`drakshayanitanneru4@gmail.com` with `email_verified == true` or `/admins/{uid}`).
5. **Temporal Integrity & Strict Keys**: Every create enforces `createdAt == request.time`, every update enforces `updatedAt == request.time` and `affectedKeys().hasOnly(...)`, and every string/array/ID is strictly bounded.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated read of `/users/alice/progress/unit-1` -> `PERMISSION_DENIED`
2. Authenticated user `bob` reading `/users/alice/private/info` -> `PERMISSION_DENIED`
3. Authenticated user `bob` creating `/users/bob` with `role: 'admin'` -> `PERMISSION_DENIED`
4. Authenticated user `bob` updating `/users/bob` to elevate `role` to `'admin'` -> `PERMISSION_DENIED`
5. Authenticated user `bob` updating `/users/bob` with a shadow field `isVerified: true` -> `PERMISSION_DENIED`
6. Authenticated user `bob` forging `createdAt` to a past timestamp -> `PERMISSION_DENIED`
7. Authenticated non-admin `bob` creating a platform-wide `/announcements/spam1` -> `PERMISSION_DENIED`
8. Spoofed unverified email (`email_verified: false`) attempting admin broadcast -> `PERMISSION_DENIED`
9. Oversized ID injection (`/users/bob/alerts/<200-char-id>`) -> `PERMISSION_DENIED`
10. Unbounded array injection (`videosCompleted` with > 100 items or non-string first item) -> `PERMISSION_DENIED`
11. Cross-user alert injection (`bob` writing `/users/alice/alerts/a1` with `userId: 'bob'`) -> `PERMISSION_DENIED`
12. Query scraping `list` on `/users` collection without Admin role -> `PERMISSION_DENIED`
