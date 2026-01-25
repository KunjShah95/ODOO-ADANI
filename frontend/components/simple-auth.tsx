"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, User, Check, Chrome, Apple, Twitter, ChevronDown, Briefcase } from "lucide-react";
import { useAppData } from "@/context/AppDataContext";
import { api } from "@/lib/api";

interface SimpleAuthProps {
    onLogin: (email: string, password: string) => void;
    onSignup: (username: string, email: string, password: string, role: string) => void;
}

export const SimpleAuth = ({ onLogin, onSignup }: SimpleAuthProps) => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [role, setRole] = useState("engineer");
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!email) newErrors.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Invalid email format";
        if (!password) newErrors.password = "Password is required";
        else if (password.length < 6) newErrors.password = "Password must be at least 6 characters";

        if (!isLogin) {
            if (!username) newErrors.username = "Username is required";
            if (!confirmPassword) newErrors.confirmPassword = "Please confirm your password";
            else if (password !== confirmPassword) newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };


    const { refreshData } = useAppData();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsLoading(true);
        setErrors({});

        try {
            let response;
            if (isLogin) {
                response = await api.auth.login(email, password);
            } else {
                response = await api.auth.signup(username, email, password, role);
            }

            localStorage.setItem("token", response.token);

            // Store user info
            if (response.user) {
                localStorage.setItem("userId", response.user.id);
                localStorage.setItem("userRole", response.user.role);
                localStorage.setItem("userName", response.user.name || username || email.split('@')[0]);
            }

            await refreshData();

            if (isLogin) {
                onLogin(email, password); // Kept for compatibility with parent
            } else {
                onSignup(username, email, password, role);
            }
        } catch (err: any) {
            setErrors({ ...errors, form: err.message || "Authentication failed" });
        } finally {
            setIsLoading(false);
        }
    };

    const handleSocialLogin = (provider: string) => {
        alert(`${provider} login - OAuth integration coming soon!`);
    };

    return (
        <div className="min-h-screen bg-[#0A0E27] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md"
            >
                {/* Card Container */}
                <div className="bg-[#1A1F3F] rounded-3xl border-2 border-[#2D3561] p-8 shadow-2xl">
                    {/* Logo */}
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: "spring" }}
                        className="flex justify-center mb-6"
                    >
                        <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/50">
                            <Check className="w-10 h-10 text-white" strokeWidth={3} />
                        </div>
                    </motion.div>

                    {/* Title */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="text-center mb-6"
                    >
                        <h1 className="text-white text-3xl font-bold mb-2">
                            {isLogin ? "Welcome Back" : "Create Account"}
                        </h1>
                        <p className="text-gray-400 text-sm">
                            {isLogin ? "Don't have an account? " : "Already have an account? "}
                            <button
                                onClick={() => {
                                    setIsLogin(!isLogin);
                                    setErrors({});
                                }}
                                className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
                            >
                                {isLogin ? "Sign up" : "Sign in"}
                            </button>
                        </p>
                        {errors.form && (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 mx-8 mt-4">
                                <p className="text-red-400 text-sm text-center">{errors.form}</p>
                            </div>
                        )}
                    </motion.div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* Username (Signup only) */}
                        {!isLogin && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.4 }}
                            >
                                <label className="block text-gray-400 text-xs font-semibold mb-2 uppercase tracking-wide">
                                    Username
                                </label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => {
                                            setUsername(e.target.value);
                                            setErrors({ ...errors, username: "" });
                                        }}
                                        placeholder="Enter your username"
                                        className="w-full bg-[#232A4A] text-white rounded-lg pl-11 pr-4 py-3 border-2 border-[#2D3561] focus:border-blue-500 focus:outline-none transition-all placeholder:text-gray-500"
                                    />
                                </div>
                                {errors.username && <p className="text-red-400 text-xs mt-1">{errors.username}</p>}
                            </motion.div>
                        )}

                        {/* Role Selection (Signup only) */}
                        {!isLogin && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.42 }}
                            >
                                <label className="block text-gray-400 text-xs font-semibold mb-2 uppercase tracking-wide">
                                    Role
                                </label>
                                <div className="relative">
                                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <select
                                        value={role}
                                        onChange={(e) => setRole(e.target.value)}
                                        className="w-full bg-[#232A4A] text-white rounded-lg pl-11 pr-10 py-3 border-2 border-[#2D3561] focus:border-blue-500 focus:outline-none transition-all appearance-none cursor-pointer"
                                    >
                                        <option value="engineer">Engineer</option>
                                        <option value="approver">Approver</option>
                                        <option value="operations">Operations</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                                </div>
                            </motion.div>
                        )}

                        {/* Email */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: isLogin ? 0.45 : 0.5 }}
                        >
                            <label className="block text-gray-400 text-xs font-semibold mb-2 uppercase tracking-wide">
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        setErrors({ ...errors, email: "" });
                                    }}
                                    placeholder="engineer@ecoflow.com"
                                    className="w-full bg-[#232A4A] text-white rounded-lg pl-11 pr-4 py-3 border-2 border-[#2D3561] focus:border-blue-500 focus:outline-none transition-all placeholder:text-gray-500"
                                />
                            </div>
                            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                        </motion.div>

                        {/* Password */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: isLogin ? 0.5 : 0.55 }}
                        >
                            <label className="block text-gray-400 text-xs font-semibold mb-2 uppercase tracking-wide">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setErrors({ ...errors, password: "" });
                                    }}
                                    placeholder="••••••••"
                                    className="w-full bg-[#232A4A] text-white rounded-lg pl-11 pr-4 py-3 border-2 border-[#2D3561] focus:border-blue-500 focus:outline-none transition-all placeholder:text-gray-500"
                                />
                            </div>
                            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
                        </motion.div>

                        {/* Confirm Password (Signup only) */}
                        {!isLogin && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.6 }}
                            >
                                <label className="block text-gray-400 text-xs font-semibold mb-2 uppercase tracking-wide">
                                    Re-enter Password
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => {
                                            setConfirmPassword(e.target.value);
                                            setErrors({ ...errors, confirmPassword: "" });
                                        }}
                                        placeholder="••••••••"
                                        className="w-full bg-[#232A4A] text-white rounded-lg pl-11 pr-4 py-3 border-2 border-[#2D3561] focus:border-blue-500 focus:outline-none transition-all placeholder:text-gray-500"
                                    />
                                </div>
                                {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>}
                            </motion.div>
                        )}

                        {/* Submit Button */}
                        <motion.button
                            type="submit"
                            disabled={isLoading}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: isLogin ? 0.55 : 0.65 }}
                            whileHover={{ scale: isLoading ? 1 : 1.02 }}
                            whileTap={{ scale: isLoading ? 1 : 0.98 }}
                            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-3 rounded-lg transition-all shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Processing...
                                </span>
                            ) : (
                                isLogin ? "Sign In" : "Sign Up"
                            )}
                        </motion.button>
                    </form>

                    {/* Social Login Divider */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7 }}
                        className="flex items-center gap-3 my-6"
                    >
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#2D3561] to-transparent" />
                        <span className="text-xs text-gray-500 font-medium">Or continue with</span>
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#2D3561] to-transparent" />
                    </motion.div>

                    {/* Social Login Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.75 }}
                        className="flex justify-center gap-3"
                    >
                        <motion.button
                            onClick={() => handleSocialLogin("Google")}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-12 h-12 bg-[#232A4A] border-2 border-[#2D3561] rounded-lg flex items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-400 hover:bg-[#2A3250] transition-all"
                        >
                            <Chrome className="w-5 h-5" />
                        </motion.button>
                        <motion.button
                            onClick={() => handleSocialLogin("Apple")}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-12 h-12 bg-[#232A4A] border-2 border-[#2D3561] rounded-lg flex items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-400 hover:bg-[#2A3250] transition-all"
                        >
                            <Apple className="w-5 h-5" />
                        </motion.button>
                        <motion.button
                            onClick={() => handleSocialLogin("Twitter")}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-12 h-12 bg-[#232A4A] border-2 border-[#2D3561] rounded-lg flex items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-400 hover:bg-[#2A3250] transition-all"
                        >
                            <Twitter className="w-5 h-5" />
                        </motion.button>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

export default SimpleAuth;