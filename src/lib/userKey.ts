/**
 * Progress is saved per account: every store key ends with the signed-in student's id,
 * so two students on the same browser never see each other's progress.
 * The id is read once when the page loads; switching account reloads the page.
 */
export const ACTIVE_UID = 's2c-active-uid';

export function activeUid(): string {
  try {
    return localStorage.getItem(ACTIVE_UID) ?? 'guest';
  } catch {
    return 'guest';
  }
}

export const ns = (key: string) => `${key}:${activeUid()}`;

/** The stores that are synced to the server (base keys, without the account id). */
export const SYNC_KEYS = ['s2c-progress-v1', 's2c-problems-v1', 's2c-gym-v1', 's2c-debug-v1', 's2c-c-programs'] as const;

/** Removes this account's synced stores from the browser (after they are safely on the server). */
export function forgetAccount(uid: string) {
  try {
    // only the synced stores: the server has them, so the next login brings them back
    for (const k of SYNC_KEYS) localStorage.removeItem(`${k}:${uid}`);
    if (localStorage.getItem(ACTIVE_UID) === uid) localStorage.removeItem(ACTIVE_UID);
  } catch {
    /* storage blocked */
  }
}
