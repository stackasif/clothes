import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
});

export const metadata = {
  metadataBase: new URL("https://sarfraz-seven.vercel.app"),
  title: "SARFRAZ® — Archive 04 Digital Showroom",
  description:
    "Welcome to Sarfraz Clothing Store. An interactive luxury streetwear digital showroom.",
  openGraph: {
    title: "SARFRAZ® — Archive 04 Digital Showroom",
    description:
      "Welcome to Sarfraz Clothing Store. Explore 11 pieces on an interactive 3D hanging rail.",
    url: "https://sarfraz-seven.vercel.app",
    siteName: "SARFRAZ® Clothing Store",
    images: [
      {
        url: "/images/og-thumbnail.jpg",
        width: 1200,
        height: 630,
        alt: "SARFRAZ® — Archive 04 Digital Showroom",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SARFRAZ® — Archive 04 Digital Showroom",
    description:
      "Welcome to Sarfraz Clothing Store. Explore 11 pieces on an interactive 3D hanging rail.",
    images: ["/images/og-thumbnail.jpg"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#F5F2EB] font-sans text-[#0A0A0A]">
        {children}
      </body>
    </html>
  );
}
