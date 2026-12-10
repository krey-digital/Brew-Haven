import type { Metadata, Viewport } from "next";
import "./globals.css";
import PageAnimations from "@/components/PageAnimations";
import LenisScroll from "@/components/LenisScroll";

export const metadata: Metadata = {
  title: { default: "Brew Haven | Best Coffee in Vadodara", template: "%s | Brew Haven" },
  description: "Fresh brews, warm bites and good vibes. Browse the Brew Haven menu and order in a few clicks.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: false,
  themeColor: "#f7efe4",
};


// Runs before first paint: tells the CSS whether intro animations will play, so nothing flashes.
const motionFlag = `document.documentElement.dataset.motion=matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"on"`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Google Fonts: Playfair Display (Headings) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,500;1,600;1,700;1,800;1,900&family=Work+Sans:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400;1,700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: motionFlag }} />
      </head>
      <body>
        <LenisScroll />
        <PageAnimations />
        {children}
      </body>
    </html>
  );
}
