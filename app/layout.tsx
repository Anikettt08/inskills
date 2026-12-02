import type { Metadata } from "next";
import { Unbounded, Manrope } from "next/font/google";
import { Transition } from "./components/Transition";
import "./globals.css";

const heading = Unbounded({ subsets: ["latin"], variable: "--font-heading", weight: ["500", "700"] });
const body = Manrope({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "inSkills Leaderboard",
  description: "Attendance, roles and peer ratings, scored automatically.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${heading.variable} ${body.variable}`}>
        <Transition>{children}</Transition>
      </body>
    </html>
  );
}