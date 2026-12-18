import type { Metadata } from "next";
import "./globals.css";
import { PROFILE } from "@/data/profile";

export const metadata: Metadata = {
  title: `${PROFILE.name} — Quantitative Research & Engineering`,
  description: PROFILE.subheadline,
  metadataBase: new URL(`https://${PROFILE.domain}`),
  openGraph: {
    title: `${PROFILE.name} — ${PROFILE.domain}`,
    description: PROFILE.subheadline,
    url: `https://${PROFILE.domain}`,
    siteName: PROFILE.domain,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.name} — Quantitative Research & Engineering`,
    description: PROFILE.subheadline,
  },
};

const themeInitScript = `
  (function() {
    try {
      const saved = localStorage.getItem('samartha-theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (saved === 'dark' || (!saved && prefersDark)) {
        document.documentElement.classList.add('dark');
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased transition-colors duration-200">
        {children}
      </body>
    </html>
  );
}
