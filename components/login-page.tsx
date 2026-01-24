"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, Apple, Chrome, Twitter, ChevronDown } from "lucide-react";

interface LoginPageProps {
  onRoleSelect?: (role: string) => void;
  onSignupClick?: () => void;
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

export const LoginPage = ({ onRoleSelect, onSignupClick }: LoginPageProps) => {
  const [selectedRole, setSelectedRole] = useState<string>("");

  const handleRoleChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const role = e.target.value;
      setSelectedRole(role);
      if (role) {
        // Redirect to role login page
        onRoleSelect?.(role);
      }
    },
    [onRoleSelect]
  );

  return (
    <div className="min-h-screen w-screen bg-[#0A0E27] flex items-center justify-center p-4">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Card Container */}
        <div className="bg-[#1A1F3F] rounded-3xl border border-[#2D3561] p-8 backdrop-blur-xl shadow-2xl">
          {/* Logo */}
          <motion.div
            className="flex justify-center mb-6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 100, damping: 15, delay: 0.1 }}
          >
            <motion.div
              className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg"
              whileHover={{ scale: 1.1 }}
              transition={{ type: "spring" }}
            >
              <svg
                className="w-8 h-8 text-white"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
            </motion.div>
          </motion.div>

          {/* Title */}
          <motion.h1
            className="text-center text-2xl font-bold text-white mb-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            Welcome Back
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            className="text-center text-sm text-gray-400 mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            Don&apos;t have an account?{" "}
            <button
              onClick={onSignupClick}
              className="text-blue-400 font-semibold hover:text-blue-300 transition-colors duration-200"
            >
              Sign up
            </button>
          </motion.p>

          {/* Role Selection Dropdown */}
          <motion.div
            className="mb-5"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">
              Select Role
            </label>
            <div className="relative">
              <select
                value={selectedRole}
                onChange={handleRoleChange}
                className="w-full bg-[#232A4A] border-2 border-[#2D3561] text-white text-sm rounded-lg py-3 pl-4 pr-10 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 appearance-none cursor-pointer"
              >
                <option value="" disabled className="bg-[#232A4A] text-gray-400">
                  Choose your role...
                </option>
                {ROLES.map((role) => (
                  <option key={role.id} value={role.id} className="bg-[#232A4A] text-white py-2">
                    {role.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </motion.div>

          {/* Email Input */}
          <motion.div
            className="mb-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">
              Email Address
            </label>
            <div className="relative group">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
              <input
                type="email"
                placeholder="engineer@ecoflow.com"
                className="w-full bg-[#232A4A] border-2 border-[#2D3561] text-white text-sm placeholder-gray-600 rounded-lg py-3 pl-10 pr-4 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
              />
            </div>
          </motion.div>

          {/* Password Input */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">
              Password
            </label>
            <div className="relative group">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
              <input
                type="password"
                placeholder="••••••••"
                className="w-full bg-[#232A4A] border-2 border-[#2D3561] text-white text-sm placeholder-gray-600 rounded-lg py-3 pl-10 pr-4 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
              />
            </div>
          </motion.div>

          {/* Login Button */}
          <motion.button
            onClick={() => {
              // Use selected role, or default to 'engineer' if none selected
              const roleToUse = selectedRole || 'engineer';
              onRoleSelect?.(roleToUse);
            }}
            className="w-full bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:from-blue-600 hover:via-blue-700 hover:to-blue-800 text-white font-bold text-base py-3 rounded-lg transition-all mb-6 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.5 }}
          >
            Sign In
          </motion.button>

          {/* Divider */}
          <motion.div
            className="flex items-center my-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
          >
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#2D3561] to-transparent" />
            <span className="px-3 text-xs text-gray-500 font-medium">Or continue with</span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#2D3561] to-transparent" />
          </motion.div>

          {/* Social Login */}
          <motion.div
            className="flex justify-center gap-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.5 }}
          >
            <motion.button
              onClick={() => alert("Google/Chrome login - OAuth integration coming soon!")}
              className="w-11 h-11 bg-[#232A4A] border-2 border-[#2D3561] rounded-lg flex items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-400 hover:bg-[#2A3250] transition-all"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Chrome className="w-5 h-5" />
            </motion.button>
            <motion.button
              onClick={() => alert("Apple login - OAuth integration coming soon!")}
              className="w-11 h-11 bg-[#232A4A] border-2 border-[#2D3561] rounded-lg flex items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-400 hover:bg-[#2A3250] transition-all"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Apple className="w-5 h-5" />
            </motion.button>
            <motion.button
              onClick={() => alert("Twitter/X login - OAuth integration coming soon!")}
              className="w-11 h-11 bg-[#232A4A] border-2 border-[#2D3561] rounded-lg flex items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-400 hover:bg-[#2A3250] transition-all"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Twitter className="w-5 h-5" />
            </motion.button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
