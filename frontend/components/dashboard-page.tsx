"use client";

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

    // CSS Animations embedded in component
    const styles = `
        @keyframes fadeInUp {
            0% { opacity: 0; transform: translateY(10px); }
            100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInScale {
            0% { opacity: 0; transform: scale(0.9); }
            100% { opacity: 1; transform: scale(1); }
        }
        @keyframes slideInLeft {
            0% { opacity: 0; transform: translateX(-20px); }
            100% { opacity: 1; transform: translateX(0); }
        }
        .animate-fade-in-up { animation: fadeInUp 0.5s ease-in-out forwards; }
        .animate-fade-in-up-delay-1 { animation: fadeInUp 0.5s ease-in-out 0.1s forwards; opacity: 0; }
        .animate-fade-in-up-delay-2 { animation: fadeInUp 0.5s ease-in-out 0.2s forwards; opacity: 0; }
        .animate-fade-in-up-delay-3 { animation: fadeInUp 0.5s ease-in-out 0.3s forwards; opacity: 0; }
        .animate-fade-in-up-delay-4 { animation: fadeInUp 0.5s ease-in-out 0.4s forwards; opacity: 0; }
        .animate-fade-in-up-delay-5 { animation: fadeInUp 0.5s ease-in-out 0.5s forwards; opacity: 0; }
        .animate-fade-in-up-delay-6 { animation: fadeInUp 0.5s ease-in-out 0.6s forwards; opacity: 0; }
        .animate-fade-in-up-delay-7 { animation: fadeInUp 0.5s ease-in-out 0.7s forwards; opacity: 0; }
        .animate-fade-in-up-delay-8 { animation: fadeInUp 0.5s ease-in-out 0.8s forwards; opacity: 0; }
        .animate-fade-in-scale-delay-5 { animation: fadeInScale 0.5s ease-in-out 0.5s forwards; opacity: 0; }
        .animate-fade-in-scale-delay-6 { animation: fadeInScale 0.5s ease-in-out 0.6s forwards; opacity: 0; }
        .animate-fade-in-scale-delay-7 { animation: fadeInScale 0.5s ease-in-out 0.7s forwards; opacity: 0; }
        .animate-slide-in-left { animation: slideInLeft 0.5s ease-in-out forwards; }
        .hover-lift { transition: transform 0.3s ease-in-out; }
        .hover-lift:hover { transform: translateY(-5px); }
        .hover-shift-right { transition: transform 0.3s ease-in-out; }
        .hover-shift-right:hover { transform: translateX(5px); }
        .hover-scale { transition: transform 0.3s ease-in-out; }
        .hover-scale:hover { transform: scale(1.02); }
    `;

    // Inject styles
    if (typeof document !== 'undefined') {
        const styleId = 'dashboard-animations';
        if (!document.getElementById(styleId)) {
            const styleElement = document.createElement('style');
            styleElement.id = styleId;
            styleElement.textContent = styles;
            document.head.appendChild(styleElement);
        }
    }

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
            {/* Welcome Section - Fade in from 0% opacity with 10px slide up */}
            <div className="animate-fade-in-up">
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
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div
                            key={stat.label}
                            className={`bg-[#1A1F3F] rounded-2xl border-2 border-[#2D3561] p-6 hover:border-blue-500/50 transition-all cursor-pointer hover-lift ${index === 0 ? 'animate-fade-in-up-delay-1' :
                                    index === 1 ? 'animate-fade-in-up-delay-2' :
                                        index === 2 ? 'animate-fade-in-up-delay-3' :
                                            'animate-fade-in-up-delay-4'
                                }`}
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
                        </div>
                    );
                })}
            </div>

            {/* Quick Access - Fade in with 0.4s delay */}
            <div className="animate-fade-in-up-delay-4">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-white">Quick Access</h2>
                    <button
                        onClick={() => onNavigate?.("eco")}
                        className="text-blue-400 hover:text-blue-300 text-sm font-semibold flex items-center gap-1 hover-shift-right"
                    >
                        View All ECOs
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {quickActions
                        .filter(action => action.roles.includes(role))
                        .map((action, index) => {
                            const Icon = action.icon;
                            return (
                                <div
                                    key={action.title}
                                    onClick={() => onNavigate?.(action.page)}
                                    className={`bg-[#1A1F3F] rounded-2xl border-2 border-[#2D3561] p-6 hover:border-blue-500/50 transition-all cursor-pointer hover-scale ${index === 0 ? 'animate-fade-in-scale-delay-5' :
                                            index === 1 ? 'animate-fade-in-scale-delay-6' :
                                                'animate-fade-in-scale-delay-7'
                                        }`}
                                >
                                    <div className={`w-12 h-12 bg-gradient-to-br from-${action.color}-500 to-${action.color}-600 rounded-xl flex items-center justify-center mb-4`}>
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                    <h3 className="text-white font-bold text-lg mb-1">{action.title}</h3>
                                    <p className="text-gray-400 text-sm">{action.description}</p>
                                </div>
                            );
                        })}
                </div>
            </div>

            {/* Recent Activity - Fade in with 0.8s delay */}
            {role !== "operations" && recentActivity.length > 0 && (
                <div className="bg-[#1A1F3F] rounded-2xl border-2 border-[#2D3561] overflow-hidden animate-fade-in-up-delay-8">
                    <div className="bg-[#232A4A] p-4 border-b border-[#2D3561]">
                        <h3 className="text-white font-bold text-lg">Recent ECO Activity</h3>
                    </div>
                    <div className="p-4 space-y-3">
                        {recentActivity.map((activity, index) => (
                            <div
                                key={activity.id}
                                className="flex items-center justify-between p-3 bg-[#232A4A] rounded-lg hover:bg-[#2A3250] transition-colors cursor-pointer animate-slide-in-left"
                                style={{ animationDelay: `${0.9 + index * 0.05}s`, opacity: 0 }}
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
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardPage;
