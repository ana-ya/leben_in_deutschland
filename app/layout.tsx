import type { Metadata, Viewport } from "next";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Leben in Deutschland",
  description: "Leben in Deutschland",
};

// Brand identity › Implementation: theme colour ink-900.
export const viewport: Viewport = {
  themeColor: "#1B2A4A",
};

// Klar: the app language sets <html lang dir>. Until the product decides on app
// languages (Phase 1), the app is German-only, which is Klar's default locale.
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de" dir="ltr" className={fontVariables}>
      <body className="bg-surface-page font-body text-body text-text-primary antialiased">
        {children}
      </body>
    </html>
  );
}
