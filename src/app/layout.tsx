import type { Metadata } from "next";
import "./globals.css";
import { PROFILE } from "@/data/profile";

export const metadata: Metadata = {
  title: `${PROFILE.fullName} — Quantitative Research, C++20 Systems & Live Terminal | NIT Trichy`,
  description:
    "Samartha Tilwankar — NIT Trichy B.Tech undergraduate specializing in Quantitative Research, C++20 low-latency order books, market microstructure, volatility modeling, and a live 24/7 multi-market quant terminal.",
  keywords: [
    "Samartha Tilwankar",
    "Samartha Tilwankar NIT Trichy",
    "Samartha Tilwankar Quant",
    "Samartha Tilwankar GitHub",
    "samartha.online",
    "Quantitative Research",
    "C++20 Order Book",
    "Market Microstructure",
    "ITCH Feed Handler",
    "SVI Volatility Surface",
  ],
  authors: [{ name: "Samartha Tilwankar", url: "https://samartha.online" }],
  creator: "Samartha Tilwankar",
  metadataBase: new URL(`https://${PROFILE.domain}`),
  alternates: {
    canonical: "https://samartha.online",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [{ url: "/logo.png?v=2", type: "image/png", sizes: "72x72" }],
    shortcut: "/logo.png?v=2",
    apple: "/logo.png?v=2",
  },
  openGraph: {
    title: `${PROFILE.fullName} — Quantitative Research & C++20 Systems`,
    description:
      "Official portfolio, live 24/7 multi-market quant terminal, C++20 microstructure infrastructure repos, 6 verified Coursera certificates, and NIT Trichy resume of Samartha Tilwankar.",
    url: `https://${PROFILE.domain}`,
    siteName: "Samartha Tilwankar — samartha.online",
    type: "profile",
    images: [{ url: "/logo.png", width: 72, height: 72, alt: "Samartha Tilwankar" }],
  },
  twitter: {
    card: "summary",
    title: `${PROFILE.fullName} — Quantitative Research & C++20 Systems`,
    description: PROFILE.subheadline,
    images: ["/logo.png"],
  },
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://samartha.online/#person",
      name: "Samartha Tilwankar",
      alternateName: ["Samartha", "Samartha Tilwankar NIT Trichy"],
      url: "https://samartha.online",
      image: "https://samartha.online/logo.png",
      jobTitle: "Quantitative Researcher & Low-Latency C++20 Systems Engineer",
      description:
        "B.Tech Engineering student at NIT Trichy specializing in market microstructure, C++20 matching engines, volatility surfaces, and systematic trading.",
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "National Institute of Technology, Tiruchirappalli",
        sameAs: "https://www.nitt.edu/",
      },
      sameAs: [
        "https://github.com/Samartha-Tilwankar",
        "https://samartha.online",
        "https://samartha.online/resume",
        "https://samartha.online/terminal",
      ],
      knowsAbout: [
        "Quantitative Finance",
        "Market Microstructure",
        "C++20 Low-Latency Systems",
        "Limit Order Books",
        "Volatility Modeling",
        "Machine Learning",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://samartha.online/#website",
      url: "https://samartha.online",
      name: "Samartha Tilwankar — samartha.online",
      publisher: { "@id": "https://samartha.online/#person" },
    },
  ],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased transition-colors duration-200">
        {children}
      </body>
    </html>
  );
}
