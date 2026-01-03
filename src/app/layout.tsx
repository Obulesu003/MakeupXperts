import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import FooterWrapper from "@/components/FooterWrapper";
import AuthProvider from "@/components/AuthProvider";
import PageWrapper from "@/components/PageWrapper";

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
  title: "Makeup K Xperts | Bangalore's Premier Makeup Artist Platform",
  description: "Book verified makeup artists in Bangalore. Bridal, party, HD makeup & more. Professional service at your doorstep. Free artist registration.",
  keywords: "makeup artist bangalore, bridal makeup bangalore, wedding makeup, party makeup, makeup booking bangalore, koramangala makeup artist",
  openGraph: {
    title: "Makeup K Xperts | Bangalore's Premier Makeup Artist Platform",
    description: "Book verified makeup artists in Bangalore. Professional bridal, party, and event makeup services.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <AuthProvider>
          <Header />
          <PageWrapper>{children}</PageWrapper>
          <FooterWrapper />
        </AuthProvider>
      </body>
    </html>
  );
}
