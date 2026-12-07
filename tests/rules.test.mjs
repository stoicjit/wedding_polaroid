// Security rules tests. Run with: npm run test:rules   (needs Java installed, for the Firebase emulators)
import { readFileSync } from "node:fs";
import { after, before, beforeEach, describe, it } from "node:test";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { deleteObject, ref, uploadBytes } from "firebase/storage";

const BUCKET = "wedding-memory-app-46ee4.firebasestorage.app";
const JPEG = { contentType: "image/jpeg" };
let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-wedding",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
    storage: { rules: readFileSync("storage.rules", "utf8") },
  });
});

after(async () => {
  await env.cleanup();
});

async function setUploadsEnabled(value) {
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "settings", "app"), { uploadsEnabled: value });
  });
}

beforeEach(async () => {
  await env.clearFirestore();
  await env.clearStorage();
  await setUploadsEnabled(true);
});

const url = (uid, slot, suffix = "") =>
  `https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o/photos%2F${uid}%2F${slot}${suffix}?alt=media&token=abc-123`;

const photo = (uid, slot, overrides = {}) => ({
  ownerUid: uid,
  name: "Alice",
  nameLower: "alice",
  url: url(uid, slot),
  note: "Cheers!",
  createdAt: serverTimestamp(),
  ...overrides,
});

describe("firestore: photos", () => {
  it("lets a signed-in guest create a photo in their own slot", async () => {
    const db = env.authenticatedContext("alice").firestore();
    await assertSucceeds(setDoc(doc(db, "photos", "alice_0"), photo("alice", 0)));
    await assertSucceeds(setDoc(doc(db, "photos", "alice_19"), photo("alice", 19)));
  });

  it("accepts a matching thumbnail url", async () => {
    const db = env.authenticatedContext("alice").firestore();
    await assertSucceeds(
      setDoc(doc(db, "photos", "alice_3"), photo("alice", 3, { thumbnailUrl: url("alice", 3, "-thumb.jpg") })),
    );
  });

  it("rejects slot 20, random ids and other people's ids", async () => {
    const db = env.authenticatedContext("alice").firestore();
    await assertFails(setDoc(doc(db, "photos", "alice_20"), photo("alice", 20)));
    await assertFails(setDoc(doc(db, "photos", "random-id"), photo("alice", 0)));
    await assertFails(setDoc(doc(db, "photos", "bob_0"), photo("alice", 0, { ownerUid: "bob" })));
  });

  it("rejects writing the same slot twice (no updates)", async () => {
    const db = env.authenticatedContext("alice").firestore();
    await assertSucceeds(setDoc(doc(db, "photos", "alice_0"), photo("alice", 0)));
    await assertFails(setDoc(doc(db, "photos", "alice_0"), photo("alice", 0)));
  });

  it("rejects deleting", async () => {
    const db = env.authenticatedContext("alice").firestore();
    await assertSucceeds(setDoc(doc(db, "photos", "alice_0"), photo("alice", 0)));
    await assertFails(deleteDoc(doc(db, "photos", "alice_0")));
  });

  it("rejects bad data", async () => {
    const db = env.authenticatedContext("alice").firestore();
    const bad = [
      photo("alice", 0, { note: "x".repeat(31) }),
      photo("alice", 0, { note: "" }),
      photo("alice", 0, { name: "n".repeat(41) }),
      photo("alice", 0, { extra: "field" }),
      photo("alice", 0, { createdAt: new Date("2020-01-01") }),
      photo("alice", 0, { url: "https://evil.example/x.jpg" }),
      photo("alice", 0, { url: url("alice", 1) }),
      photo("alice", 0, { url: url("bob", 0) }),
      photo("alice", 0, { thumbnailUrl: "https://evil.example/t.jpg" }),
    ];
    for (const data of bad) {
      await assertFails(setDoc(doc(db, "photos", "alice_0"), data));
    }
  });

  it("rejects signed-out users and closed uploads", async () => {
    await assertFails(setDoc(doc(env.unauthenticatedContext().firestore(), "photos", "alice_0"), photo("alice", 0)));
    await setUploadsEnabled(false);
    await assertFails(setDoc(doc(env.authenticatedContext("alice").firestore(), "photos", "alice_0"), photo("alice", 0)));
    await setUploadsEnabled("true"); // text instead of a boolean must not count
    await assertFails(setDoc(doc(env.authenticatedContext("alice").firestore(), "photos", "alice_0"), photo("alice", 0)));
  });

  it("lets anyone read photos and settings", async () => {
    await env.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "photos", "alice_0"), { note: "hi" });
    });
    const db = env.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(db, "photos", "alice_0")));
    await assertSucceeds(getDoc(doc(db, "settings", "app")));
    await assertFails(setDoc(doc(db, "settings", "app"), { uploadsEnabled: true }));
  });
});

describe("storage: photos", () => {
  const bytes = new Uint8Array([1, 2, 3]);

  it("lets a guest upload to their own slots", async () => {
    const storage = env.authenticatedContext("alice").storage();
    await assertSucceeds(uploadBytes(ref(storage, "photos/alice/0"), bytes, JPEG));
    await assertSucceeds(uploadBytes(ref(storage, "photos/alice/0-thumb.jpg"), bytes, JPEG));
    await assertSucceeds(uploadBytes(ref(storage, "photos/alice/19"), bytes, JPEG));
    await assertSucceeds(uploadBytes(ref(storage, "photos/alice/0"), bytes, JPEG)); // retry overwrites
  });

  it("rejects other names, other guests' folders, non-images and huge files", async () => {
    const storage = env.authenticatedContext("alice").storage();
    await assertFails(uploadBytes(ref(storage, "photos/alice/20"), bytes, JPEG));
    await assertFails(uploadBytes(ref(storage, "photos/alice/anything.jpg"), bytes, JPEG));
    await assertFails(uploadBytes(ref(storage, "photos/alice/sub/0"), bytes, JPEG));
    await assertFails(uploadBytes(ref(storage, "photos/bob/0"), bytes, JPEG));
    await assertFails(uploadBytes(ref(storage, "photos/alice/1"), bytes, { contentType: "text/html" }));
    await assertFails(uploadBytes(ref(storage, "photos/alice/2"), new Uint8Array(26 * 1024 * 1024), JPEG));
  });

  it("rejects deleting, signed-out users and closed uploads", async () => {
    const storage = env.authenticatedContext("alice").storage();
    await assertSucceeds(uploadBytes(ref(storage, "photos/alice/0"), bytes, JPEG));
    await assertFails(deleteObject(ref(storage, "photos/alice/0")));
    await assertFails(uploadBytes(ref(env.unauthenticatedContext().storage(), "photos/alice/1"), bytes, JPEG));
    await setUploadsEnabled(false);
    await assertFails(uploadBytes(ref(storage, "photos/alice/2"), bytes, JPEG));
  });
});
