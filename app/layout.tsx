import type { Metadata } from "next";
import { ADLaM_Display, Geist, Righteous, Roboto } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { MainAppDemoProvider } from "@/components/connect/main-app-demo";
import { JourneyShell } from "@/components/connect/journey-navigation";
import { siteOrigin } from "@/lib/site-metadata";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: "ConnectPHL · Programs for Philadelphia students",
  description:
    "Find tutoring, internships, and activities for Philadelphia students. Browse ConnectPHL for free.",
  robots: { index: false, follow: false },
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});
const righteous = Righteous({
  weight: "400",
  variable: "--font-righteous",
  display: "swap",
  subsets: ["latin"],
});
const adlamDisplay = ADLaM_Display({
  weight: "400",
  variable: "--font-adlam",
  display: "swap",
  subsets: ["latin"],
});
const roboto = Roboto({
  variable: "--font-roboto",
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.className} ${righteous.variable} ${adlamDisplay.variable} ${roboto.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <MainAppDemoProvider><JourneyShell>{children}</JourneyShell></MainAppDemoProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
