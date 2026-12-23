import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { AccountProvider } from "@/lib/account";
import { MotionProvider } from "@/components/motion-provider";

export const metadata: Metadata = {
  title: { default: "QA Arena: Practice. Test. Automate. Prove Your Skills.", template: "%s · QA Arena" },
  description: "Practical testing challenges, automation coding and interview practice for QA engineers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col"><MotionProvider><AccountProvider>{children}</AccountProvider></MotionProvider></body>
    </html>
  );
}
