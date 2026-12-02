import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dynastic Agency | Award-Winning Performance Marketing Agency",
  description:
    "Full-service performance marketing agency specializing in Facebook Ads, Google Ads, YouTube SEO, Website Design, and Conversion Tracking.",
  icons: {
    icon: "/seed/logo.svg",
  },
};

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
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body
        className="antialiased selection:bg-blue-600 selection:text-white"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
