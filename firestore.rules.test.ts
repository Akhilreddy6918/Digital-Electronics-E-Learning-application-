/**
 * Security rules specification tests covering the Dirty Dozen adversarial payloads.
 * Intended for execution against the Firestore Emulator Suite (@firebase/rules-unit-testing).
 */
export const DIRTY_DOZEN_SECURITY_CASES = [
  { id: 1, name: 'Unauthenticated read of student progress', path: 'users/alice/progress/unit-1', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Cross-user read of isolated PII email', path: 'users/alice/private/info', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Self-assignment of admin role on create', path: 'users/bob', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Privilege escalation updating role to admin', path: 'users/bob', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Shadow field injection on profile update', path: 'users/bob', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Timestamp spoofing on createdAt', path: 'users/bob/activity/act1', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Non-admin creating global announcement', path: 'announcements/ann1', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Unverified email spoofing admin broadcast', path: 'announcements/ann2', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Oversized document ID poisoning (>128 chars)', path: 'users/bob/alerts/' + 'x'.repeat(200), expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Unbounded array injection on videosCompleted', path: 'users/bob/progress/unit-1', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Cross-user alert spoofing', path: 'users/alice/alerts/a1', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Unauthorized user collection query scraping', path: 'users', expected: 'PERMISSION_DENIED' }
];
