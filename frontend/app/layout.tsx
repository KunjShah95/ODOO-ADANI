import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppDataProvider } from "@/context/AppDataContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "ODOO ADANI",
    description: "Dashboard Application",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <AppDataProvider>
                    {children}
                </AppDataProvider>
            </body>
        </html>
    );
}
