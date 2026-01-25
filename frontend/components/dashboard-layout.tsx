"use client";

import { ReactNode, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    LayoutDashboard,
    FileEdit,
    Package,
    Settings,
    LogOut,
    Menu,
    X,
    Bell,
    User,
    Database,
    Box,
    BarChart3,
    CheckCircle,
    AlertCircle,
    Clock,
    UserCircle
} from "lucide-react";
import { api } from "@/lib/api";

interface DashboardLayoutProps {
    children: ReactNode;
    role: "engineer" | "approver" | "operations" | "admin";
    userName?: string;
    activePage?: string;
    onNavigate?: (page: string) => void;
}

interface MenuItem {
    id: string;
    label: string;
    icon: typeof LayoutDashboard;
    path: string;
    roles: string[];
}

interface Notification {
    id: string;
    type: "success" | "warning" | "info" | "error";
    title: string;
    message: string;
    time: string;
    read: boolean;
}

const menuItems: MenuItem[] = [
    {
        id: "dashboard",
        label: "Dashboard",
        icon: LayoutDashboard,
        path: "/dashboard",
        roles: ["engineer", "approver", "operations", "admin"],
    },
    {
        id: "product",
        label: "Product",
        icon: Package,
        path: "/product",
        roles: ["engineer", "approver", "operations", "admin"],
    },
    {
        id: "bom",
        label: "Bill of Materials",
        icon: Box,
        path: "/bom",
        roles: ["engineer", "approver", "operations", "admin"],
    },
    {
        id: "eco",
        label: "ECO",
        icon: FileEdit,
        path: "/eco",
        roles: ["engineer", "approver", "admin"],
    },
    {
        id: "reporting",
        label: "Reporting",
        icon: BarChart3,
        path: "/reporting",
        roles: ["engineer", "approver", "admin"],
    },
    {
        id: "settings",
        label: "Settings",
        icon: Settings,
        path: "/settings",
        roles: ["admin"],
    },
];

const roleConfig = {
    engineer: {
        title: "Engineer",
        color: "from-blue-500 to-blue-600",
        badge: "ENG",
    },
    approver: {
        title: "Approver",
        color: "from-purple-500 to-purple-600",
        badge: "APR",
    },
    operations: {
        title: "Operations",
        color: "from-green-500 to-green-600",
        badge: "OPS",
    },
    admin: {
        title: "Administrator",
        color: "from-red-500 to-red-600",
        badge: "ADM",
    },
};

export const DashboardLayout = ({
    children,
    role,
    userName = "User",
    activePage = "dashboard",
    onNavigate
}: DashboardLayoutProps) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showProfile, setShowProfile] = useState(false);

    // Dynamic notifications based on role and activity
    const [notifications, setNotifications] = useState<Notification[]>([
        {
            id: "1",
            type: "success",
            title: "ECO Approved",
            message: "ECO XYZ has been approved and moved to 'Approved' stage",
            time: "2 minutes ago",
            read: false
        },
        {
            id: "2",
            type: "warning",
            title: "Pending Approval",
            message: "ECO ABC requires your approval",
            time: "15 minutes ago",
            read: false
        },
        {
            id: "3",
            type: "info",
            title: "Version Updated",
            message: "Product 'Laptop 17' version updated to 2.1",
            time: "1 hour ago",
            read: true
        },
        {
            id: "4",
            type: "error",
            title: "Action Required",
            message: "3 ECOs require attention",
            time: "2 hours ago",
            read: false
        }
    ]);

    const filteredMenuItems = menuItems.filter((item) =>
        item.roles.includes(role)
    );

    const currentRole = roleConfig[role];
    const unreadCount = notifications.filter(n => !n.read).length;

    const handleNavigation = (pageId: string) => {
        if (onNavigate) {
            onNavigate(pageId);
        }
        // Close dropdowns when navigating
        setShowNotifications(false);
        setShowProfile(false);
    };

    const handleNotificationClick = () => {
        setShowNotifications(!showNotifications);
        setShowProfile(false);
    };

    const handleProfileClick = () => {
        setShowProfile(!showProfile);
        setShowNotifications(false);
    };

    const markAsRead = (notificationId: string) => {
        setNotifications(notifications.map(n =>
            n.id === notificationId ? { ...n, read: true } : n
        ));
    };

    const markAllAsRead = () => {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
    };

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case "success": return CheckCircle;
            case "warning": return AlertCircle;
            case "error": return AlertCircle;
            default: return Clock;
        }
    };

    const getNotificationColor = (type: string) => {
        switch (type) {
            case "success": return "border-green-500/30 bg-green-500/10";
            case "warning": return "border-yellow-500/30 bg-yellow-500/10";
            case "error": return "border-red-500/30 bg-red-500/10";
            default: return "border-blue-500/30 bg-blue-500/10";
        }
    };

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (!target.closest('.notification-dropdown') && !target.closest('.notification-button')) {
                setShowNotifications(false);
            }
            if (!target.closest('.profile-dropdown') && !target.closest('.profile-button')) {
                setShowProfile(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="min-h-screen bg-[#0A0E27] flex">
            {/* Sidebar */}
            <div className={`bg-[#1A1F3F] border-r border-[#2D3561] fixed left-0 top-0 h-screen transition-all duration-300 z-50 flex flex-col ${sidebarOpen ? 'w-64' : 'w-20'}`}>
                {/* Logo Section */}
                <div className="p-6 border-b border-[#2D3561]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                            </svg>
                        </div>
                        {sidebarOpen && (
                            <motion.h1
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-white font-bold text-lg whitespace-nowrap"
                            >
                                ECOFlow
                            </motion.h1>
                        )}
                    </div>
                </div>

                {/* Navigation Menu */}
                <nav className="flex-1 py-6 overflow-y-auto">
                    {filteredMenuItems.map((item, index) => {
                        const Icon = item.icon;
                        const isActive = activePage === item.id;

                        return (
                            <motion.button
                                key={item.id}
                                onClick={() => handleNavigation(item.id)}
                                className={`w-full flex items-center gap-3 px-6 py-3 font-semibold text-sm transition-all ${isActive
                                    ? "bg-blue-500 text-white border-l-4 border-blue-400"
                                    : "text-gray-400 hover:text-white hover:bg-[#232A4A] border-l-4 border-transparent"
                                    }`}
                                whileHover={{ x: isActive ? 0 : 4 }}
                                whileTap={{ scale: 0.98 }}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Icon className="w-5 h-5 flex-shrink-0" />
                                {sidebarOpen && <span className="whitespace-nowrap">{item.label}</span>}
                            </motion.button>
                        );
                    })}
                </nav>

                {/* User Info Section - Bottom */}
                <div className="p-6 border-t border-[#2D3561]">
                    {/* User Role Badge */}
                    <div className={`bg-[#232A4A] rounded-lg p-3 mb-3 ${sidebarOpen ? '' : 'flex justify-center'}`}>
                        <div className={`flex items-center ${sidebarOpen ? 'gap-3' : 'justify-center'}`}>
                            <div className={`bg-gradient-to-br ${currentRole.color} rounded-full flex items-center justify-center flex-shrink-0 ${sidebarOpen ? 'w-10 h-10' : 'w-8 h-8'}`}>
                                <span className="text-white font-bold text-xs">{currentRole.badge}</span>
                            </div>
                            {sidebarOpen && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="overflow-hidden"
                                >
                                    <p className="text-white font-semibold text-sm truncate">{userName}</p>
                                    <p className="text-gray-400 text-xs truncate">{currentRole.title}</p>
                                </motion.div>
                            )}
                        </div>
                    </div>

                    {/* Notification & Profile Icons */}
                    <div className={`flex gap-2 ${sidebarOpen ? '' : 'flex-col'}`}>
                        {/* Notification Bell */}
                        <div className="relative notification-button flex-1">
                            <motion.button
                                onClick={handleNotificationClick}
                                className="w-full h-10 bg-[#232A4A] rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2A3250] transition-all relative"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Bell className="w-5 h-5" />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                                        {unreadCount}
                                    </span>
                                )}
                            </motion.button>

                            {/* Notification Dropdown */}
                            <AnimatePresence>
                                {showNotifications && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        className="notification-dropdown absolute left-0 bottom-full mb-2 w-96 bg-[#1A1F3F] border-2 border-[#2D3561] rounded-xl shadow-2xl overflow-hidden"
                                    >
                                        <div className="bg-[#232A4A] p-4 border-b border-[#2D3561] flex items-center justify-between">
                                            <h3 className="text-white font-bold">Notifications</h3>
                                            {unreadCount > 0 && (
                                                <motion.button
                                                    onClick={markAllAsRead}
                                                    className="text-blue-400 text-xs hover:text-blue-300"
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                >
                                                    Mark all as read
                                                </motion.button>
                                            )}
                                        </div>
                                        <div className="max-h-96 overflow-y-auto">
                                            {notifications.length === 0 ? (
                                                <div className="p-8 text-center text-gray-400">
                                                    No notifications
                                                </div>
                                            ) : (
                                                notifications.map(notif => {
                                                    const Icon = getNotificationIcon(notif.type);
                                                    return (
                                                        <motion.div
                                                            key={notif.id}
                                                            onClick={() => markAsRead(notif.id)}
                                                            className={`p-4 border-b border-[#2D3561] hover:bg-[#232A4A] transition-colors cursor-pointer ${!notif.read ? 'bg-blue-500/5' : ''
                                                                }`}
                                                            whileHover={{ x: 4 }}
                                                        >
                                                            <div className="flex gap-3">
                                                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getNotificationColor(notif.type)}`}>
                                                                    <Icon className="w-5 h-5" />
                                                                </div>
                                                                <div className="flex-1">
                                                                    <div className="flex items-center justify-between mb-1">
                                                                        <p className="text-white font-semibold text-sm">{notif.title}</p>
                                                                        {!notif.read && (
                                                                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                                                                        )}
                                                                    </div>
                                                                    <p className="text-gray-400 text-xs mb-1">{notif.message}</p>
                                                                    <p className="text-gray-500 text-xs">{notif.time}</p>
                                                                </div>
                                                            </div>
                                                        </motion.div>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Profile */}
                        <div className="relative profile-button flex-1">
                            <motion.button
                                onClick={handleProfileClick}
                                className="w-full h-10 bg-[#232A4A] rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2A3250] transition-all"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <User className="w-5 h-5" />
                            </motion.button>

                            {/* Profile Dropdown */}
                            <AnimatePresence>
                                {showProfile && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        className="profile-dropdown absolute left-0 bottom-full mb-2 w-72 bg-[#1A1F3F] border-2 border-[#2D3561] rounded-xl shadow-2xl overflow-hidden"
                                    >
                                        {/* Profile Header */}
                                        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-16 h-16 bg-white/20 rounded-full flex items-center justify-center`}>
                                                    <UserCircle className="w-10 h-10 text-white" />
                                                </div>
                                                <div>
                                                    <p className="text-white font-bold text-lg">{userName}</p>
                                                    <p className="text-white/80 text-sm">{currentRole.title}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Profile Options */}
                                        <div className="p-3">
                                            <motion.button
                                                onClick={() => alert("Profile settings")}
                                                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-[#232A4A] transition-colors text-gray-300 hover:text-white"
                                                whileHover={{ x: 4 }}
                                                whileTap={{ scale: 0.98 }}
                                            >
                                                <Settings className="w-5 h-5" />
                                                <span className="text-sm font-medium">Settings</span>
                                            </motion.button>

                                            <motion.button
                                                onClick={async () => {
                                                    try {
                                                        await api.auth.logout();
                                                        window.location.href = "/";
                                                    } catch (error) {
                                                        console.error("Logout failed:", error);
                                                        // Force logout even if API fails
                                                        localStorage.removeItem("token");
                                                        window.location.href = "/";
                                                    }
                                                }}
                                                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-500/10 transition-colors text-red-400 hover:text-red-300"
                                                whileHover={{ x: 4 }}
                                                whileTap={{ scale: 0.98 }}
                                            >
                                                <LogOut className="w-5 h-5" />
                                                <span className="text-sm font-medium">Logout</span>
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Toggle Sidebar Button */}
                    <motion.button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="w-full mt-3 h-8 bg-[#232A4A] rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2A3250] transition-all"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                    </motion.button>
                </div>
            </div>

            {/* Content Area */}
            <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default DashboardLayout;
