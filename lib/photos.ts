export const MAX_NOTE_LENGTH = 30;
export const MAX_PHOTO_UPLOADS = 20;

export function isPhotoNoteValid(note: string) {
  const trimmedNote = note.trim();

  return trimmedNote.length > 0 && trimmedNote.length <= MAX_NOTE_LENGTH;
}

export const MAX_NAME_LENGTH = 40;

/**
 * Photo documents use the id `${uid}_${slot}` with slot 0..MAX_PHOTO_UPLOADS-1.
 * Firestore rules only accept those ids, and a document can't be created twice,
 * so the per-guest limit is enforced by the server, not just by this app.
 */
export function photoDocId(uid: string, slot: number) {
  return `${uid}_${slot}`;
}

/** Lowest slot not yet used by one of the guest's photo documents, or null when they are all taken. */
export function findFreePhotoSlot(uid: string, existingIds: string[]) {
  const used = new Set(existingIds);

  for (let slot = 0; slot < MAX_PHOTO_UPLOADS; slot += 1) {
    if (!used.has(photoDocId(uid, slot))) {
      return slot;
    }
  }

  return null;
}
