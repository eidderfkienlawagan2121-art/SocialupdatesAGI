import type { Metadata } from "next";
import ActionLoader from "@/components/ActionLoader";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atlantic Connect",
  description: "Atlantic Grains Inc. internal company network",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <ActionLoader />
      </body>
    </html>
  );
}
