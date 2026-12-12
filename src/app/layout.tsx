import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

// Self-hosted variable fonts (OFL-1.1). No font requests at build time or to third parties.
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "@fontsource-variable/dm-sans/index.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "BizBop",
  description:
    "An AI business development agent for neighborhood shops. Sample accounts with fictional businesses.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#faf1e6",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
