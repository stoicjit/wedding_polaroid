"use client";

import { useState } from "react";
import CaptureTab from "./CaptureTab";
import GalleryTab from "./GalleryTab";
import styles from "./gallery.module.css";
import { useI18n } from "@/components/I18nProvider";
import Icon from "@/components/Icons";

type Tab = "capture" | "gallery";

export default function GalleryPage() {
  const [activeTab, setActiveTab] = useState<Tab>("capture");
  const { t } = useI18n();

  return (
    <main className={styles.root}>
      <div className={styles.header}>
        <p className={styles.headerTitle}>Gurdeep &amp; Idan</p>
        <p className={styles.headerSub}>13.09.2026</p>
      </div>

      <div className={styles.body}>
        {/* Both tabs stay mounted so a draft photo, the gallery scroll position and loaded pages survive tab switches.
            display: contents keeps the layout identical to rendering the tab directly. */}
        <div style={{ display: activeTab === "capture" ? "contents" : "none" }}>
          <CaptureTab active={activeTab === "capture"} />
        </div>
        <div style={{ display: activeTab === "gallery" ? "contents" : "none" }}>
          <GalleryTab active={activeTab === "gallery"} />
        </div>
      </div>

      <div className={styles.tabs}>
        <button
          type="button"
          className={`${styles.tab} ${activeTab === "capture" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("capture")}
        >
          <span className={styles.tabIcon}>
            <Icon name="camera" />
          </span>
          <span className={styles.tabLabel}>{t("tabs.capture")}</span>
        </button>
        <button
          type="button"
          className={`${styles.tab} ${activeTab === "gallery" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("gallery")}
        >
          <span className={styles.tabIcon}>
            <Icon name="grid" />
          </span>
          <span className={styles.tabLabel}>{t("tabs.gallery")}</span>
        </button>
      </div>
    </main>
  );
}
