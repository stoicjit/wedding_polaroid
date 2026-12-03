import { randomUUID } from "node:crypto";
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import sharp from "sharp";

const projectId = process.env.FIREBASE_PROJECT_ID || "wedding-memory-app-46ee4";
const bucketName =
  process.env.FIREBASE_STORAGE_BUCKET ||
  "wedding-memory-app-46ee4.firebasestorage.app";
const applyChanges = process.argv.includes("--apply");

initializeApp({
  credential: applicationDefault(),
  projectId,
  storageBucket: bucketName,
});

const db = getFirestore();
const bucket = getStorage().bucket(bucketName);

function getOriginalUrl(data) {
  const candidates = [
    data.url,
    data.src,
    data.imageUrl,
    data.downloadURL,
    data.photoUrl,
  ];
  return candidates.find((value) => typeof value === "string" && value.trim());
}

function getStoragePath(downloadUrl) {
  const url = new URL(downloadUrl);
  if (url.hostname !== "firebasestorage.googleapis.com") {
    throw new Error("Photo URL is not a Firebase Storage download URL");
  }

  const match = url.pathname.match(/^\/v0\/b\/([^/]+)\/o\/(.+)$/);
  if (!match || decodeURIComponent(match[1]) !== bucketName) {
    throw new Error("Photo URL does not point to the configured Firebase bucket");
  }

  const objectPath = decodeURIComponent(match[2]);
  if (!objectPath.startsWith("photos/") || objectPath.includes("..")) {
    throw new Error("Photo URL is outside the expected photos folder");
  }

  return objectPath;
}

async function createThumbnail(documentSnapshot) {
  const data = documentSnapshot.data();
  if (typeof data.thumbnailUrl === "string" && data.thumbnailUrl.trim()) {
    return "already-done";
  }

  const originalUrl = getOriginalUrl(data);
  if (!originalUrl) {
    return "missing-url";
  }

  const originalPath = getStoragePath(originalUrl);
  if (originalPath.endsWith("-thumb.jpg")) {
    throw new Error("Photo record points to a thumbnail instead of an original");
  }

  const thumbnailPath = `${originalPath}-thumb.jpg`;
  if (!applyChanges) {
    return "would-create";
  }

  const [originalBytes] = await bucket.file(originalPath).download();
  const thumbnailBytes = await sharp(originalBytes)
    .rotate()
    .resize({ width: 480, height: 480, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 76 })
    .toBuffer();

  const token = randomUUID();
  await bucket.file(thumbnailPath).save(thumbnailBytes, {
    resumable: false,
    metadata: {
      contentType: "image/jpeg",
      cacheControl: "public,max-age=31536000,immutable",
      metadata: { firebaseStorageDownloadTokens: token },
    },
  });

  const thumbnailUrl =
    `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/` +
    `${encodeURIComponent(thumbnailPath)}?alt=media&token=${token}`;
  await documentSnapshot.ref.update({ thumbnailUrl });
  return "created";
}

const snapshot = await db.collection("photos").get();
const totals = {
  scanned: snapshot.size,
  created: 0,
  wouldCreate: 0,
  alreadyDone: 0,
  missingUrl: 0,
  failed: 0,
};

for (const [index, photoDocument] of snapshot.docs.entries()) {
  try {
    const result = await createThumbnail(photoDocument);
    if (result === "already-done") totals.alreadyDone += 1;
    if (result === "missing-url") totals.missingUrl += 1;
    if (result === "would-create") totals.wouldCreate += 1;
    if (result === "created") totals.created += 1;
  } catch (error) {
    totals.failed += 1;
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Photo ${index + 1}: ${message}`);
  }
}

console.log(applyChanges ? "Backfill complete:" : "Dry run complete (no writes):");
console.table(totals);
if (totals.failed > 0) process.exitCode = 1;
