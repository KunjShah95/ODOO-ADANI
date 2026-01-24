"use client";

import { DashboardLayout } from "@/components/dashboard-layout";
import { DashboardPage } from "@/components/dashboard-page";
import { ECOList } from "@/components/eco-list";
import ProductsPage from "@/components/products-page";
import BoMPage from "@/components/bom-page";
import ReportingPage from "@/components/reporting-page";
import SettingsPage from "@/components/settings-page";
import { motion } from "framer-motion";
import { Database } from "lucide-react";
import { useState } from "react";

interface MainDashboardProps {
    role: "engineer" | "approver" | "operations" | "admin";
    userName?: string;
}

// Placeholder page component
const PlaceholderPage = ({ title, icon: Icon, description }: { title: string; icon: any; description: string }) => (
    <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
        >
            <div className="mb-6 flex justify-center">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg border-2 border-blue-500/30">
                    <Icon className="w-12 h-12 text-white" />
                </div>
            </div>
            <h2 className="text-3xl font-bold text-white mb-3">{title}</h2>
            <p className="text-gray-400 text-lg">{description}</p>
        </motion.div>
    </div>
);

export const MainDashboard = ({ role, userName }: MainDashboardProps) => {
    const [activePage, setActivePage] = useState("dashboard");

    const renderPage = () => {
        switch (activePage) {
            case "dashboard":
                return <DashboardPage role={role} userName={userName} onNavigate={setActivePage} />;

            case "master-data":
                return (
                    <PlaceholderPage
                        title="Master Data"
                        icon={Database}
                        description="Manage all master data entries including materials, suppliers, and categories"
                    />
                );

            case "product":
                return <ProductsPage role={role} />;

            case "bom":
                return <BoMPage role={role} />;

            case "eco":
                return <ECOList role={role} onCreateECO={() => console.log("Create ECO")} />;

            case "reporting":
                return <ReportingPage role={role} />;

            case "settings":
                return <SettingsPage role={role} />;

            default:
                return <DashboardPage role={role} userName={userName} onNavigate={setActivePage} />;
        }
    };

    return (
        <DashboardLayout
            role={role}
            userName={userName}
            activePage={activePage}
            onNavigate={setActivePage}
        >
            {renderPage()}
        </DashboardLayout>
    );
};

export default MainDashboard;
