import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  DM_Sans,
  Great_Vibes,
  Imperial_Script,
  Permanent_Marker,
  Parisienne,
} from "next/font/google";
import { I18nProvider } from "@/components/I18nProvider";
import InfoDialog from "@/components/InfoDialog";
import LanguageSelector from "@/components/LanguageSelector";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";
import en from "@/locales/en.json";
import "../styles/globals.css";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

const imperialScript = Imperial_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-imperial-script",
});

const parisienne = Parisienne({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-parisienne",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-great-vibes",
});

const permanentMarker = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-permanent-marker",
});

export const metadata: Metadata = {
  title: en.meta.title,
  description: en.meta.description,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Our Night!",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  minimumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${dmSans.variable} ${imperialScript.variable} ${parisienne.variable} ${greatVibes.variable} ${permanentMarker.variable}`}
    >
      <body>
        <ServiceWorkerRegistrar />
        <I18nProvider>
          <InfoDialog />
          <LanguageSelector />
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
