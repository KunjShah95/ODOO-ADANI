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
            <motion.div
                initial={{ x: -280 }}
                animate={{ x: sidebarOpen ? 0 : -280 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="fixed left-0 top-0 h-full w-72 bg-[#1A1F3F] border-r border-[#2D3561] z-50"
            >
                <div className="flex flex-col h-full">
                    {/* Logo Section */}
                    <div className="p-6 border-b border-[#2D3561]">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                                <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-white font-bold text-xl">ECOFlow</h1>
                                <p className="text-gray-400 text-xs">Change Management</p>
                            </div>
                        </div>
                    </div>

                    {/* User Info */}
                    <div className="p-4 border-b border-[#2D3561]">
                        <div className={`flex items-center gap-3 bg-[#232A4A] rounded-xl p-3`}>
                            <div className={`w-10 h-10 bg-gradient-to-br ${currentRole.color} rounded-full flex items-center justify-center`}>
                                <span className="text-white font-bold text-sm">{currentRole.badge}</span>
                            </div>
                            <div className="flex-1">
                                <p className="text-white font-semibold text-sm">{userName}</p>
                                <p className="text-gray-400 text-xs">{currentRole.title}</p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation Menu */}
                    <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                        {filteredMenuItems.map((item, index) => {
                            const Icon = item.icon;
                            const isActive = activePage === item.id;

                            return (
                                <motion.button
                                    key={item.id}
                                    onClick={() => handleNavigation(item.id)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all ${isActive
                                        ? "bg-blue-500 text-white shadow-lg shadow-blue-500/30"
                                        : "text-gray-400 hover:text-white hover:bg-[#232A4A]"
                                        }`}
                                    whileHover={{ scale: 1.02, x: 4 }}
                                    whileTap={{ scale: 0.98 }}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span>{item.label}</span>
                                </motion.button>
                            );
                        })}
                    </nav>

                    {/* Logout Button */}
                    <div className="p-4 border-t border-[#2D3561]">
                        <motion.button
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => window.location.reload()}
                        >
                            <LogOut className="w-5 h-5" />
                            <span>Logout</span>
                        </motion.button>
                    </div>
                </div>
            </motion.div>

            {/* Main Content */}
            <div className={`flex-1 ${sidebarOpen ? "ml-72" : "ml-0"} transition-all duration-300`}>
                {/* Top Header */}
                <div className="bg-[#1A1F3F] border-b border-[#2D3561] sticky top-0 z-40">
                    <div className="flex items-center justify-between px-6 py-4">
                        <div className="flex items-center gap-4">
                            <motion.button
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="w-10 h-10 bg-[#232A4A] rounded-xl flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2A3250] transition-all"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </motion.button>
                            <h2 className="text-white text-xl font-bold">
                                {menuItems.find(item => item.id === activePage)?.label || "Dashboard"}
                            </h2>
                        </div>

                        <div className="flex items-center gap-3">
                            {/* Notification Bell */}
                            <div className="relative notification-button">
                                <motion.button
                                    onClick={handleNotificationClick}
                                    className="w-10 h-10 bg-[#232A4A] rounded-xl flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2A3250] transition-all relative"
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
                                            className="notification-dropdown absolute right-0 mt-2 w-96 bg-[#1A1F3F] border-2 border-[#2D3561] rounded-xl shadow-2xl overflow-hidden"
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
                            <div className="relative profile-button">
                                <motion.button
                                    onClick={handleProfileClick}
                                    className="w-10 h-10 bg-[#232A4A] rounded-xl flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2A3250] transition-all"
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
                                            className="profile-dropdown absolute right-0 mt-2 w-72 bg-[#1A1F3F] border-2 border-[#2D3561] rounded-xl shadow-2xl overflow-hidden"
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
                                                    onClick={() => window.location.reload()}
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
                    </div>
                </div>

                {/* Content Area */}
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default DashboardLayout;
