# Backfill existing photo thumbnails

This one-time migration creates a 480px JPEG beside each existing original in
Firebase Storage and writes its `thumbnailUrl` into the matching Firestore
`photos` document. It skips records that already have a thumbnail.

The script uses Firebase Admin credentials, so Firestore and Storage rules do
not need to be loosened. It runs in dry-run mode by default.

## Run it

Use Node.js 22 or newer and an account with permission to read and update
Firestore photo documents and read/write objects in the Firebase Storage
bucket.

From this folder:

```powershell
npm install
gcloud auth application-default login
npm run dry-run
npm run backfill
```

Review the dry-run count before `npm run backfill`. The script is safe to rerun:
it skips documents that already have `thumbnailUrl`. Keep credentials outside
the repository; do not place service-account keys in the app's `public` folder
or commit them.
