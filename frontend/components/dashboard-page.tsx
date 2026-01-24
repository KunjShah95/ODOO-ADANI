"use client";

import { motion } from "framer-motion";
import { TrendingUp, Clock, CheckCircle, AlertCircle, Settings2, Package2, FileText, ChevronRight } from "lucide-react";
import { useAppData } from "@/context/AppDataContext";

interface DashboardPageProps {
    role: "engineer" | "approver" | "operations" | "admin";
    userName?: string;
    onNavigate?: (page: string) => void;
}

interface StatCard {
    label: string;
    value: string;
    icon: typeof TrendingUp;
    color: string;
    change?: string;
}

export const DashboardPage = ({ role, userName, onNavigate }: DashboardPageProps) => {
    const { data } = useAppData();

    // Calculate real-time stats from actual data
    const getStats = (): StatCard[] => {
        const totalECOs = data.ecos.length;
        const pendingECOs = data.ecos.filter(e => e.status === "Pending").length;
        const approvedECOs = data.ecos.filter(e => e.status === "Approved").length;
        const draftECOs = data.ecos.filter(e => e.status === "Draft").length;
        const activeProducts = data.products.filter(p => p.status === "Active").length;
        const activeBoMs = data.boms.filter(b => b.status === "Active").length;

        const baseStats: StatCard[] = [
            { label: "Total ECOs", value: totalECOs.toString(), icon: TrendingUp, color: "from-blue-500 to-blue-600" },
            { label: "Pending Approval", value: pendingECOs.toString(), icon: Clock, color: "from-yellow-500 to-yellow-600" },
            { label: "Approved", value: approvedECOs.toString(), icon: CheckCircle, color: "from-green-500 to-green-600" },
            { label: "Draft ECOs", value: draftECOs.toString(), icon: AlertCircle, color: "from-red-500 to-red-600" },
        ];

        if (role === "operations") {
            return [
                { label: "Active Products", value: activeProducts.toString(), icon: Package2, color: "from-blue-500 to-blue-600" },
                { label: "Active BoMs", value: activeBoMs.toString(), icon: FileText, color: "from-green-500 to-green-600" },
                { label: "Total Products", value: data.products.length.toString(), icon: TrendingUp, color: "from-purple-500 to-purple-600" },
                { label: "Total BoMs", value: data.boms.length.toString(), icon: CheckCircle, color: "from-orange-500 to-orange-600" },
            ];
        }

        return baseStats;
    };

    const stats = getStats();

    const quickActions = [
        {
            title: "Products",
            description: `${data.products.length} products in catalog`,
            icon: Package2,
            color: "blue",
            page: "product",
            roles: ["engineer", "approver", "operations", "admin"]
        },
        {
            title: "Bill of Materials",
            description: `${data.boms.length} BoMs configured`,
            icon: FileText,
            color: "purple",
            page: "bom",
            roles: ["engineer", "approver", "operations", "admin"]
        },
        {
            title: "ECO Management",
            description: `${data.ecos.filter(e => e.status === "Pending").length} pending approvals`,
            icon: Settings2,
            color: "green",
            page: "eco",
            roles: ["engineer", "approver", "admin"]
        },
    ];

    // Recent Activity - Show latest ECOs
    const recentActivity = data.ecos.slice(0, 5).map(eco => ({
        id: eco.id,
        title: eco.title,
        type: eco.type,
        status: eco.status,
        date: eco.date,
        product: eco.product
    }));

    return (
        <div className="space-y-6">
            {/* Welcome Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h1 className="text-4xl font-bold text-white mb-2">
                    Welcome back, {userName}!
                </h1>
                <p className="text-gray-400 text-lg">
                    {role === "operations"
                        ? "View active products and BoMs"
                        : role === "approver"
                            ? `You have ${data.ecos.filter(e => e.status === "Pending").length} ECOs pending review`
                            : `Here's your ECO Flow overview for today`}
                </p>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ y: -5 }}
                            className="bg-[#1A1F3F] rounded-2xl border-2 border-[#2D3561] p-6 hover:border-blue-500/50 transition-all cursor-pointer"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center`}>
                                    <Icon className="w-6 h-6 text-white" />
                                </div>
                                {stat.change && (
                                    <span className="text-green-400 text-sm font-semibold">{stat.change}</span>
                                )}
                            </div>
                            <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
                            <p className="text-white text-3xl font-bold">{stat.value}</p>
                        </motion.div>
                    );
                })}
            </div>

            {/* Quick Access */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
            >
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-white">Quick Access</h2>
                    <motion.button
                        onClick={() => onNavigate?.("eco")}
                        className="text-blue-400 hover:text-blue-300 text-sm font-semibold flex items-center gap-1"
                        whileHover={{ x: 5 }}
                    >
                        View All ECOs
                        <ChevronRight className="w-4 h-4" />
                    </motion.button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {quickActions
                        .filter(action => action.roles.includes(role))
                        .map((action, index) => {
                            const Icon = action.icon;
                            return (
                                <motion.div
                                    key={action.title}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.5 + index * 0.1 }}
                                    whileHover={{ scale: 1.02 }}
                                    onClick={() => onNavigate?.(action.page)}
                                    className="bg-[#1A1F3F] rounded-2xl border-2 border-[#2D3561] p-6 hover:border-blue-500/50 transition-all cursor-pointer"
                                >
                                    <div className={`w-12 h-12 bg-gradient-to-br from-${action.color}-500 to-${action.color}-600 rounded-xl flex items-center justify-center mb-4`}>
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                    <h3 className="text-white font-bold text-lg mb-1">{action.title}</h3>
                                    <p className="text-gray-400 text-sm">{action.description}</p>
                                </motion.div>
                            );
                        })}
                </div>
            </motion.div>

            {/* Recent Activity */}
            {role !== "operations" && recentActivity.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="bg-[#1A1F3F] rounded-2xl border-2 border-[#2D3561] overflow-hidden"
                >
                    <div className="bg-[#232A4A] p-4 border-b border-[#2D3561]">
                        <h3 className="text-white font-bold text-lg">Recent ECO Activity</h3>
                    </div>
                    <div className="p-4 space-y-3">
                        {recentActivity.map((activity, index) => (
                            <motion.div
                                key={activity.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.9 + index * 0.05 }}
                                className="flex items-center justify-between p-3 bg-[#232A4A] rounded-lg hover:bg-[#2A3250] transition-colors cursor-pointer"
                                onClick={() => onNavigate?.("eco")}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`px-2 py-1 rounded text-xs font-semibold ${activity.type === "Product"
                                            ? "bg-purple-500/20 text-purple-300"
                                            : "bg-orange-500/20 text-orange-300"
                                        }`}>
                                        {activity.type}
                                    </div>
                                    <div>
                                        <p className="text-white font-medium text-sm">{activity.title}</p>
                                        <p className="text-gray-400 text-xs">{activity.product}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${activity.status === "Approved" ? "bg-green-500/20 text-green-300" :
                                            activity.status === "Pending" ? "bg-yellow-500/20 text-yellow-300" :
                                                activity.status === "Draft" ? "bg-gray-500/20 text-gray-400" :
                                                    "bg-red-500/20 text-red-300"
                                        }`}>
                                        {activity.status}
                                    </span>
                                    <span className="text-gray-500 text-xs">{activity.date}</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default DashboardPage;
