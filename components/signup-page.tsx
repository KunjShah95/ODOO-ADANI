"use client";

import { motion } from "framer-motion";
import { Factory, ClipboardCheck, Settings, Shield, ArrowRight } from "lucide-react";

interface SignupPageProps {
    onRoleSelect: (role: string) => void;
    onLoginClick: () => void;
}

const roles = [
    {
        id: "engineer",
        title: "Engineer",
        description: "Create and manage ECOs, products, and BOMs",
        icon: Factory,
        color: "from-blue-500 to-cyan-500",
        bgColor: "bg-blue-500/10",
        borderColor: "border-blue-500/20",
    },
    {
        id: "approver",
        title: "Approver",
        description: "Review and approve engineering changes",
        icon: ClipboardCheck,
        color: "from-emerald-500 to-teal-500",
        bgColor: "bg-emerald-500/10",
        borderColor: "border-emerald-500/20",
    },
    {
        id: "operations",
        title: "Operations",
        description: "Monitor production and manage workflows",
        icon: Settings,
        color: "from-amber-500 to-orange-500",
        bgColor: "bg-amber-500/10",
        borderColor: "border-amber-500/20",
    },
    {
        id: "admin",
        title: "Admin",
        description: "Full system access and configuration",
        icon: Shield,
        color: "from-purple-500 to-pink-500",
        bgColor: "bg-purple-500/10",
        borderColor: "border-purple-500/20",
    },
];

export function SignupPage({ onRoleSelect, onLoginClick }: SignupPageProps) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-bl from-emerald-500/5 to-transparent rounded-full blur-3xl" />
                <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-tr from-blue-500/5 to-transparent rounded-full blur-3xl" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="relative z-10 max-w-4xl w-full"
            >
                {/* Header */}
                <div className="text-center mb-12">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="inline-flex items-center gap-3 mb-6"
                    >
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                            <Factory className="w-7 h-7 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                            ECOFlow
                        </h1>
                    </motion.div>
                    <h2 className="text-2xl font-semibold text-white mb-2">
                        Create Your Account
                    </h2>
                    <p className="text-slate-400">
                        Select your role to get started with ECOFlow
                    </p>
                </div>

                {/* Role Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    {roles.map((role, index) => (
                        <motion.button
                            key={role.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 * (index + 1) }}
                            whileHover={{ scale: 1.02, y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onRoleSelect(role.id)}
                            className={`group relative p-6 rounded-2xl border ${role.borderColor} ${role.bgColor} backdrop-blur-sm transition-all duration-300 hover:border-opacity-50 text-left`}
                        >
                            <div className="flex items-start gap-4">
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${role.color} flex items-center justify-center flex-shrink-0`}>
                                    <role.icon className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-white mb-1">
                                        {role.title}
                                    </h3>
                                    <p className="text-sm text-slate-400">
                                        {role.description}
                                    </p>
                                </div>
                                <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
                            </div>
                        </motion.button>
                    ))}
                </div>

                {/* Login Link */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="text-center"
                >
                    <p className="text-slate-400">
                        Already have an account?{" "}
                        <button
                            onClick={onLoginClick}
                            className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
                        >
                            Log in here
                        </button>
                    </p>
                </motion.div>
            </motion.div>
        </div>
    );
}
