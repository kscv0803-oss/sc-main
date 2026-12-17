import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { backgroundInitScript } from "@/lib/background";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SC",
  description: "여러 서비스로 이동할 수 있는 포털 페이지",
  // 아이폰 홈 화면에 추가했을 때 앱처럼(주소창 없이) 열리고 이름이 SC로 표시되게 한다.
  // 상태 표시줄은 라이트/다크 어느 쪽 배경에서도 글자가 보이도록 기본 스타일을 쓴다.
  appleWebApp: {
    capable: true,
    title: "SC",
    statusBarStyle: "default",
  },
  // 구형 iOS는 표준 mobile-web-app-capable 대신 apple- 접두사 태그만 읽는다.
  other: {
    "apple-mobile-web-app-capable": "yes",
  },
};

// viewportFit: cover → 노치/홈 바 영역까지 화면을 쓰고, 가려지지 않게 하는 건
// globals.css 의 safe-area 패딩이 맡는다.
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#cfe8ff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1030" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <Script src="/theme-init.js" strategy="beforeInteractive" />
        {/* 첫 화면을 그리기 전에 배경색·글자색(tone-dark)을 정해서 색이 바뀌며 깜빡이지 않게 한다(theme-init 다음에 실행) */}
        <Script
          id="background-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: backgroundInitScript() }}
        />
        {children}
      </body>
    </html>
  );
}
