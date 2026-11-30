import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Leben in Deutschland",
  description: "Leben in Deutschland",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
