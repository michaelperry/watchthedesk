import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "The Desk",
  description: "Watch The Desk and track the Anchors’ independent sports picks.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
