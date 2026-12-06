"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

export type AppSettings = {
  /** false until the first answer from Firestore arrives. */
  loaded: boolean;
  /** settings/app.uploadsEnabled must be exactly `true` (this is what the security rules check too). */
  uploadsEnabled: boolean;
  /** settings/app.installRequired; only an explicit `false` turns the install gate off. */
  installRequired: boolean;
};

const INITIAL: AppSettings = {
  loaded: false,
  uploadsEnabled: false,
  installRequired: true,
};

export function useAppSettings(): AppSettings {
  const [settings, setSettings] = useState<AppSettings>(INITIAL);

  useEffect(() => {
    return onSnapshot(
      doc(db, "settings", "app"),
      (snapshot) => {
        const data = snapshot.data();
        setSettings({
          loaded: true,
          uploadsEnabled: data?.uploadsEnabled === true,
          installRequired: data?.installRequired !== false,
        });
      },
      () => setSettings({ ...INITIAL, loaded: true }),
    );
  }, []);

  return settings;
}
