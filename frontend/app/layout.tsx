import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppDataProvider } from "@/context/AppDataContext";
import { ToastProvider } from "@/context/ToastContext";
import { OfflineProvider } from "@/context/OfflineContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "EcoFlow - Engineering Change Order Management",
    description: "A comprehensive Engineering Change Order (ECO) Management System for manufacturing operations",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <OfflineProvider>
                    <ToastProvider>
                        <AppDataProvider>
                            {children}
                        </AppDataProvider>
                    </ToastProvider>
                </OfflineProvider>
            </body>
        </html>
    );
}
