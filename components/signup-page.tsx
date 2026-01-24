"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { User, Mail, Lock, Apple, Chrome, Twitter } from "lucide-react";

interface SignupPageProps {
  onRoleSelect?: (role: string) => void;
  onLoginClick?: () => void;
}

interface RoleConfig {
  id: string;
  name: string;
}

const ROLES: RoleConfig[] = [
  { id: "engineer", name: "Engineer" },
  { id: "approver", name: "Approver" },
  { id: "operations", name: "Operations" },
  { id: "admin", name: "Admin" },
];

export const SignupPage = ({ onRoleSelect, onLoginClick }: SignupPageProps) => {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const handleRoleSelect = useCallback(
    (role: string) => {
      setSelectedRole(role);
      onRoleSelect?.(role);
    },
    [onRoleSelect]
  );

  return (
    <div className="min-h-screen w-screen bg-[#0A0E27] flex items-center justify-center p-4">
      <motion.div
        className="w-full max-w-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Card Container */}
        <div className="bg-[#1A1F3F] rounded-3xl border border-[#2D3561] p-20 backdrop-blur-xl shadow-2xl">
          {/* Logo */}
          <motion.div
            className="flex justify-center mb-14"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 100, damping: 15, delay: 0.1 }}
          >
            <motion.div
              className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg"
              whileHover={{ scale: 1.1 }}
              transition={{ type: "spring" }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <svg
                  className="w-12 h-12 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Title */}
          <motion.h1
            className="text-center text-4xl font-bold text-white mb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            Create Account
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            className="text-center text-base text-gray-400 mb-14"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            Already have an account?{" "}
            <button
              onClick={onLoginClick}
              className="text-blue-400 font-semibold hover:text-blue-300 transition-colors duration-200"
            >
              Sign in
            </button>
          </motion.p>

          {/* Role Selection - Large spacing */}
          <motion.div
            className="space-y-5 mb-14"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            {ROLES.map((role, index) => (
              <motion.button
                key={role.id}
                onClick={() => handleRoleSelect(role.id)}
                className={`w-full px-5 py-4 rounded-xl font-semibold transition-all border-2 text-base ${
                  selectedRole === role.id
                    ? "bg-blue-500 border-blue-400 text-white shadow-lg shadow-blue-500/50"
                    : "bg-[#232A4A] border-[#2D3561] text-gray-300 hover:border-blue-400 hover:bg-[#2A3250] hover:text-blue-300 hover:shadow-md hover:shadow-blue-500/20"
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.08, duration: 0.4 }}
              >
                {role.name}
              </motion.button>
            ))}
          </motion.div>

          {/* Full Name Input */}
          <motion.div
            className="mb-5"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.5 }}
          >
            <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">
              Full Name
            </label>
            <div className="relative group">
              <User className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
              <input
                type="text"
                placeholder="John Doe"
                className="w-full bg-[#232A4A] border-2 border-[#2D3561] text-white placeholder-gray-600 rounded-xl py-4 pl-14 pr-5 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
              />
            </div>
          </motion.div>

          {/* Email Input */}
          <motion.div
            className="mb-5"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
          >
            <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">
              Email Address
            </label>
            <div className="relative group">
              <Mail className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
              <input
                type="email"
                placeholder="your@email.com"
                className="w-full bg-[#232A4A] border-2 border-[#2D3561] text-white placeholder-gray-600 rounded-xl py-4 pl-14 pr-5 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
              />
            </div>
          </motion.div>

          {/* Password Input */}
          <motion.div
            className="mb-5"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.5 }}
          >
            <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">
              Password
            </label>
            <div className="relative group">
              <Lock className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
              <input
                type="password"
                placeholder="••••••••"
                className="w-full bg-[#232A4A] border-2 border-[#2D3561] text-white placeholder-gray-600 rounded-xl py-4 pl-14 pr-5 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
              />
            </div>
          </motion.div>

          {/* Confirm Password Input */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.5 }}
          >
            <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">
              Confirm Password
            </label>
            <div className="relative group">
              <Lock className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
              <input
                type="password"
                placeholder="••••••••"
                className="w-full bg-[#232A4A] border-2 border-[#2D3561] text-white placeholder-gray-600 rounded-xl py-4 pl-14 pr-5 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
              />
            </div>
          </motion.div>

          {/* Sign Up Button */}
          <motion.button
            className="w-full bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:from-blue-600 hover:via-blue-700 hover:to-blue-800 text-white font-bold py-4 rounded-xl transition-all mb-12 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50"
            whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(59, 130, 246, 0.6)" }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.5 }}
          >
            Sign Up
          </motion.button>

          {/* Divider */}
          <motion.div
            className="flex items-center gap-4 mb-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.5 }}
          >
            <div className="flex-1 h-px bg-gradient-to-r from-[#2D3561] to-transparent" />
            <span className="text-gray-500 text-sm font-medium">OR</span>
            <div className="flex-1 h-px bg-gradient-to-l from-[#2D3561] to-transparent" />
          </motion.div>

          {/* Social Buttons - Improved spacing */}
          <motion.div
            className="grid grid-cols-3 gap-4 mb-12"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.5 }}
          >
            {/* Apple */}
            <motion.button
              className="bg-[#232A4A] hover:bg-[#2A3250] border-2 border-[#2D3561] hover:border-blue-400 rounded-xl py-3.5 text-white transition-all flex items-center justify-center group shadow-md hover:shadow-lg hover:shadow-blue-500/20"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Apple className="w-5 h-5 group-hover:text-blue-400 transition-colors" />
            </motion.button>

            {/* Google */}
            <motion.button
              className="bg-[#232A4A] hover:bg-[#2A3250] border-2 border-[#2D3561] hover:border-blue-400 rounded-xl py-3.5 text-white transition-all flex items-center justify-center group shadow-md hover:shadow-lg hover:shadow-blue-500/20"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Chrome className="w-5 h-5 group-hover:text-blue-400 transition-colors" />
            </motion.button>

            {/* X/Twitter */}
            <motion.button
              className="bg-[#232A4A] hover:bg-[#2A3250] border-2 border-[#2D3561] hover:border-blue-400 rounded-xl py-3.5 text-white transition-all flex items-center justify-center group shadow-md hover:shadow-lg hover:shadow-blue-500/20"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Twitter className="w-5 h-5 group-hover:text-blue-400 transition-colors" />
            </motion.button>
          </motion.div>

          {/* Footer */}
          <motion.p
            className="text-center text-xs text-gray-500 font-medium"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4, duration: 0.6 }}
          >
            © 2024 ECOFLOW SYSTEM&apos;S INC.
          </motion.p>
        </div>
      </motion.div>
    </div>
  );
};

export default SignupPage;
