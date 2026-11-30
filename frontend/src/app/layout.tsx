import type { Metadata } from "next";
import { Be_Vietnam_Pro, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI Thực Chiến 2026 Team — Giới thiệu đội ngũ PM, BA, FE, BE",
  description:
    "Website giới thiệu năng lực tổng quan và hồ sơ chi tiết 4 thành viên cốt lõi (PM, BA, FE, BE) của AI Thực Chiến 2026 Team.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${spaceGrotesk.variable} ${beVietnamPro.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#2563EB] selection:text-white">
        {children}
      </body>
    </html>
  );
}
