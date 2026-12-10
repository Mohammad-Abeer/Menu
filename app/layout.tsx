import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "./globals.css";
import { SelectionProvider } from "@/components/selection/SelectionProvider";
import { SelectionTray } from "@/components/selection/SelectionTray";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://menu-three-steel.vercel.app"),
  title: { default: "Select Lounge — À la carte menu", template: "%s · Select Lounge" },
  description:
    "Explore the Select Lounge shisha menu: four tiers, nineteen flavours, and build-your-own mixes. Search by tasting note and save a selection to show your host.",
  applicationName: "Select Lounge Menu",
  openGraph: {
    type: "website",
    title: "Select Lounge — À la carte menu",
    description: "Four tiers, nineteen flavours. Find your next favourite.",
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#07070a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <a
          href="#menu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-ink"
        >
          Skip to menu
        </a>
        <SelectionProvider>
          {children}
          <SelectionTray />
        </SelectionProvider>
      </body>
    </html>
  );
}
