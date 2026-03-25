import type { Metadata } from "next";
import { Heebo } from "next/font/google";
import "./globals.css";

const heebo = Heebo({
  variable: "--font-heebo",
  subsets: ["latin", "hebrew"],
  weight: ["300", "400", "700", "900"],
});

export const metadata: Metadata = {
  title: "ויהי ערב - השכרת בגדי ערב יוקרתיים",
  description: "פלטפורמה להשכרת בגדי ערב וחליפות יוקרתיות בין אנשים פרטיים",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-[family-name:var(--font-heebo)]">
        {children}
      </body>
    </html>
  );
}
