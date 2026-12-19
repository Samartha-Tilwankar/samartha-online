import type { Metadata } from "next";
import "./globals.css";
import { PROFILE } from "@/data/profile";

export const metadata: Metadata = {
  title: `${PROFILE.fullName} — Quantitative Research, Live Terminal & Systems`,
  description: PROFILE.subheadline,
  metadataBase: new URL(`https://${PROFILE.domain}`),
  icons: {
    icon: [{ url: "/logo.png?v=2", type: "image/png", sizes: "72x72" }],
    shortcut: "/logo.png?v=2",
    apple: "/logo.png?v=2",
  },
  openGraph: {
    title: `${PROFILE.fullName} — ${PROFILE.domain}`,
    description: PROFILE.subheadline,
    url: `https://${PROFILE.domain}`,
    siteName: PROFILE.domain,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.fullName} — Quantitative Research & Systems`,
    description: PROFILE.subheadline,
  },
};

const themeInitScript = `
  (function() {
    try {
      const saved = localStorage.getItem('samartha-theme');
      if (saved === 'light') {
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.add('dark');
      }
    } catch (e) {
      document.documentElement.classList.add('dark');
    }
  })();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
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
