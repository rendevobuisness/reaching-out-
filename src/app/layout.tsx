import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Reaching Out — B2B Workspace",
  description: "Lead discovery, CRM, outreach and business operations in one workspace.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
