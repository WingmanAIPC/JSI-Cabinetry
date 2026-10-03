import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: {
    default: "Rep Portal",
    template: "%s — JSI Rep Portal",
  },
  description: "Field tools for JSI Cabinetry territory reps.",
  manifest: "/rep.webmanifest",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "JSI Reps", statusBarStyle: "default" },
  icons: { icon: "/favicon.png", apple: "/images/rep/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#f5f4f1",
  viewportFit: "cover",
};

export default function RepRootLayout({ children }: LayoutProps<"/rep">) {
  return children;
}
