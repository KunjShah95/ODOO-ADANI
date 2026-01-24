"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
    Factory,
    ClipboardCheck,
    Settings,
    Shield,
    Package,
    FileText,
    GitBranch,
    BarChart3,
    Users,
    Bell,
    Search,
    Menu,
    X,
    ChevronRight,
    Plus,
    Clock,
    CheckCircle2,
    AlertCircle,
    LogOut
} from "lucide-react";

interface DashboardPageProps {
    role: "engineer" | "approver" | "operations" | "admin";
    userName: string;
}

const roleConfig = {
    engineer: {
        title: "Engineer Dashboard",
        icon: Factory,
        color: "from-blue-500 to-cyan-500",
        bgColor: "bg-blue-500",
    },
    approver: {
        title: "Approver Dashboard",
        icon: ClipboardCheck,
        color: "from-emerald-500 to-teal-500",
        bgColor: "bg-emerald-500",
    },
    operations: {
        title: "Operations Dashboard",
        icon: Settings,
        color: "from-amber-500 to-orange-500",
        bgColor: "bg-amber-500",
    },
    admin: {
        title: "Admin Dashboard",
        icon: Shield,
        color: "from-purple-500 to-pink-500",
        bgColor: "bg-purple-500",
    },
};

const menuItems = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "ecos", label: "ECOs", icon: GitBranch },
    { id: "products", label: "Products", icon: Package },
    { id: "boms", label: "BOMs", icon: FileText },
    { id: "users", label: "Users", icon: Users },
];

const recentECOs = [
    { id: "ECO-001", title: "Update Solar Panel Specs", stage: "APPROVAL_1", type: "PRODUCT", status: "pending" },
    { id: "ECO-002", title: "BOM Component Change", stage: "NEW", type: "BOM", status: "draft" },
    { id: "ECO-003", title: "Price Adjustment", stage: "DONE", type: "PRODUCT", status: "completed" },
];

const stats = [
    { label: "Active ECOs", value: "12", change: "+3", icon: GitBranch, color: "text-blue-500" },
    { label: "Pending Approvals", value: "5", change: "-2", icon: Clock, color: "text-amber-500" },
    { label: "Completed This Week", value: "8", change: "+5", icon: CheckCircle2, color: "text-emerald-500" },
    { label: "Products", value: "156", change: "+12", icon: Package, color: "text-purple-500" },
];

export function DashboardPage({ role, userName }: DashboardPageProps) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeMenu, setActiveMenu] = useState("overview");

    const config = roleConfig[role];
    const IconComponent = config.icon;

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.reload();
    };

    return (
        <div className="min-h-screen bg-slate-950 flex">
            {/* Sidebar */}
            <motion.aside
                initial={{ x: -280 }}
                animate={{ x: sidebarOpen ? 0 : -280 }}
                className="fixed left-0 top-0 h-full w-[280px] bg-slate-900/95 backdrop-blur-xl border-r border-slate-800 z-50 flex flex-col"
            >
                {/* Logo */}
                <div className="p-6 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center`}>
                            <Factory className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-white">ECOFlow</h1>
                            <p className="text-xs text-slate-500">{config.title}</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 overflow-y-auto">
                    <ul className="space-y-1">
                        {menuItems.map((item) => (
                            <li key={item.id}>
                                <button
                                    onClick={() => setActiveMenu(item.id)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeMenu === item.id
                                            ? `bg-gradient-to-r ${config.color} text-white`
                                            : "text-slate-400 hover:text-white hover:bg-slate-800"
                                        }`}
                                >
                                    <item.icon className="w-5 h-5" />
                                    <span className="font-medium">{item.label}</span>
                                    {activeMenu === item.id && (
                                        <ChevronRight className="w-4 h-4 ml-auto" />
                                    )}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* User Section */}
                <div className="p-4 border-t border-slate-800">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50">
                        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${config.color} flex items-center justify-center`}>
                            <span className="text-white font-semibold">{userName.charAt(0).toUpperCase()}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{userName}</p>
                            <p className="text-xs text-slate-500 capitalize">{role}</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </motion.aside>

            {/* Main Content */}
            <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? "ml-[280px]" : "ml-0"}`}>
                {/* Header */}
                <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
                    <div className="flex items-center justify-between px-6 py-4">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all"
                            >
                                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </button>
                            <h2 className="text-xl font-semibold text-white capitalize">{activeMenu}</h2>
                        </div>

                        <div className="flex items-center gap-4">
                            {/* Search */}
                            <div className="relative hidden md:block">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    className="pl-10 pr-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 w-64"
                                />
                            </div>

                            {/* Notifications */}
                            <button className="relative p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                            </button>

                            {/* Create Button */}
                            <button className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white bg-gradient-to-r ${config.color} hover:opacity-90 transition-all`}>
                                <Plus className="w-4 h-4" />
                                <span className="hidden sm:inline">Create ECO</span>
                            </button>
                        </div>
                    </div>
                </header>

                {/* Dashboard Content */}
                <div className="p-6">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                        {stats.map((stat, index) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="p-6 bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800 hover:border-slate-700 transition-all"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`w-10 h-10 rounded-xl ${stat.color.replace("text", "bg")}/10 flex items-center justify-center`}>
                                        <stat.icon className={`w-5 h-5 ${stat.color}`} />
                                    </div>
                                    <span className={`text-xs font-medium ${stat.change.startsWith("+") ? "text-emerald-400" : "text-red-400"}`}>
                                        {stat.change}
                                    </span>
                                </div>
                                <p className="text-3xl font-bold text-white mb-1">{stat.value}</p>
                                <p className="text-sm text-slate-400">{stat.label}</p>
                            </motion.div>
                        ))}
                    </div>

                    {/* Recent ECOs */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800"
                    >
                        <div className="flex items-center justify-between p-6 border-b border-slate-800">
                            <h3 className="text-lg font-semibold text-white">Recent ECOs</h3>
                            <button className="text-sm text-blue-400 hover:text-blue-300 font-medium">
                                View All
                            </button>
                        </div>
                        <div className="divide-y divide-slate-800">
                            {recentECOs.map((eco) => (
                                <div key={eco.id} className="flex items-center gap-4 p-6 hover:bg-slate-800/30 transition-colors">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${eco.status === "completed"
                                            ? "bg-emerald-500/10"
                                            : eco.status === "pending"
                                                ? "bg-amber-500/10"
                                                : "bg-slate-500/10"
                                        }`}>
                                        {eco.status === "completed" ? (
                                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                        ) : eco.status === "pending" ? (
                                            <Clock className="w-5 h-5 text-amber-500" />
                                        ) : (
                                            <AlertCircle className="w-5 h-5 text-slate-500" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-white truncate">{eco.title}</p>
                                        <p className="text-sm text-slate-500">{eco.id} • {eco.type}</p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${eco.stage === "DONE"
                                            ? "bg-emerald-500/10 text-emerald-400"
                                            : eco.stage === "APPROVAL_1"
                                                ? "bg-amber-500/10 text-amber-400"
                                                : "bg-slate-500/10 text-slate-400"
                                        }`}>
                                        {eco.stage.replace("_", " ")}
                                    </span>
                                    <ChevronRight className="w-5 h-5 text-slate-600" />
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </main>
        </div>
    );
}
