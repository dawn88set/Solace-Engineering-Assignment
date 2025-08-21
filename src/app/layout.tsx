import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../contexts/AuthContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Solace Health - Find Your Healthcare Advocate",
  description: "Connect with experienced healthcare advocates who specialize in your specific needs. Mental health, chronic conditions, and personalized care support.",
  keywords: "healthcare advocate, mental health, medical support, patient advocacy, healthcare navigation",
  openGraph: {
    title: "Solace Health - Find Your Healthcare Advocate",
    description: "Connect with experienced healthcare advocates who specialize in your specific needs.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
