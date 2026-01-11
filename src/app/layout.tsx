
import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";

export const dynamic = "force-dynamic";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-primary",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-accent",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Makeup Xpert | Bangalore's Premier Makeup Artist Platform",
  description:
    "Book verified makeup artists in Bangalore. Bridal, party, HD makeup & more. Professional service at your doorstep. Free artist registration.",
  keywords:
    "makeup artist bangalore, bridal makeup bangalore, wedding makeup, party makeup, makeup booking bangalore, koramangala makeup artist",
  openGraph: {
    title: "Makeup Xpert | Bangalore's Premier Makeup Artist Platform",
    description:
      "Book verified makeup artists in Bangalore. Professional bridal, party, and event makeup services.",
    type: "website",
  },
  icons: {
    icon: "/icon.png",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <AuthProvider>{children}</AuthProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
