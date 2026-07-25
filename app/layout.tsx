import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Math } from "next/font/google";
import "./globals.css";
import "./learning-catalog.css";
import "./learning-home.css";
import "./knowledge-network.css";
import "./enderun-mobile.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const notoSansMath = Noto_Sans_Math({
  fallback: ["STIX Two Math", "Cambria Math"],
  subsets: ["latin", "math"],
  variable: "--font-math",
  weight: "400",
});

export const metadata: Metadata = {
  title: "Enderun",
  description: "Interactive engineering learning studio for dynamic systems.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

/** Defines the Enderun application document shell. */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} ${notoSansMath.variable}`}>{children}</body>
    </html>
  );
}
