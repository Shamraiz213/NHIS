import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NHIS | School Management Portal",
  description: "A secure school operations portal for administrators, teachers, parents and print staff."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
