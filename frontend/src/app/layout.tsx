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
  metadataBase: new URL("https://github.com/Sonness1304/AI_THUC_CHIEN_2026"),
  title: {
    default: "AI Thực Chiến 2026 Team — Giới thiệu đội ngũ PM, BA, FE, BE",
    template: "%s | AI Thực Chiến 2026 Team",
  },
  description:
    "Website giới thiệu năng lực tổng quan và hồ sơ chi tiết 4 thành viên cốt lõi (PM, BA, FE, BE) của AI Thực Chiến 2026 Team.",
  keywords: [
    "AI Thực Chiến 2026",
    "Team Portfolio",
    "PM",
    "BA",
    "FE",
    "BE",
    "Software Engineering Team",
  ],
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "AI Thực Chiến 2026 Team",
    title: "AI Thực Chiến 2026 Team — Đội ngũ PM, BA, FE, BE",
    description:
      "Khám phá năng lực tổng quan, vai trò và hồ sơ chi tiết 4 thành viên cốt lõi của AI Thực Chiến 2026 Team.",
    images: [
      {
        url: "/images/avatars/pm.svg",
        width: 160,
        height: 160,
        alt: "AI Thực Chiến 2026 Team",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "AI Thực Chiến 2026 Team — Đội ngũ PM, BA, FE, BE",
    description:
      "Hồ sơ năng lực 4 thành viên PM, BA, FE, BE của AI Thực Chiến 2026 Team.",
  },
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
