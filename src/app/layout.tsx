import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TaskSpace",
  description: "Learn frontend system design by building TaskSpace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
