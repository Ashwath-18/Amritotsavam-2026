import type { Metadata, Viewport } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import { FEST_NAME, FEST_TAGLINE } from "@/lib/constants";

export const metadata: Metadata = {
  title: `${FEST_NAME} — Cultural Fest Portal`,
  description: FEST_TAGLINE,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Amritotsavam",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#b91c1c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className="antialiased bg-[#f7f8fa] text-slate-900 font-sans"
        suppressHydrationWarning
      >
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: "12px",
              fontSize: "14px",
            },
          }}
        />
      </body>
    </html>
  );
}
