import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import "./globals.css";
import "./genui.css";

// OfferRoom's type: an editorial serif for money and headlines, a grotesk for
// the interface, a mono for figures and provenance.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument-sans" });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://offerroom.app"),
  title: "OfferRoom · negotiate your offer",
  description: "The negotiation room for your job offer: live market comps, a counter plan and the email that asks.",
  openGraph: {
    title: "OfferRoom · negotiate your offer",
    description: "Your offer, as a room you can negotiate in.",
    images: ["/og.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "OfferRoom · negotiate your offer",
    description: "Your offer, as a room you can negotiate in.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${fraunces.variable} ${instrument.variable} ${plexMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
