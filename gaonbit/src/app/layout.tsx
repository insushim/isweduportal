import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Providers } from "@/components/providers"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: "가온빛 - AI 교육 포털",
    template: "%s | 가온빛",
  },
  description:
    "가온빛은 초등학교 선생님을 위한 AI 기반 교육 포털입니다. AI 교육 칼럼, 학급 관리, 수업 자료, 교사 상담 등 다양한 서비스를 제공합니다.",
  keywords: [
    "교육",
    "초등학교",
    "선생님",
    "AI",
    "교사",
    "학급관리",
    "가온빛",
    "GAONBIT",
  ],
  authors: [{ name: "가온빛" }],
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "가온빛",
    title: "가온빛 - AI 교육 포털",
    description: "초등학교 선생님을 위한 AI 기반 교육 포털",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-background`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
