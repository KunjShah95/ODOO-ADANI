"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, ArrowLeft, Loader2, AlertCircle, Check, User, Mail, Lock } from "lucide-react";

interface RoleSignupFormProps {
  role: string;
  onBack: () => void;
  onSuccess?: () => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  general?: string;
}

// Validation helpers
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password: string): boolean => {
  return password.length >= 8;
};

const validateName = (name: string): boolean => {
  return name.trim().length >= 2;
};

export const RoleSignupForm = ({ role, onBack, onSuccess }: RoleSignupFormProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Dummy credentials for testing
  const DUMMY_DATA: { [key: string]: { name: string; email: string; password: string } } = {
    engineer: { name: "John Engineer", email: "engineer@ecoflow.com", password: "engineer123" },
    approver: { name: "Sarah Approver", email: "approver@ecoflow.com", password: "approver123" },
    operations: { name: "Mike Operations", email: "operations@ecoflow.com", password: "operations123" },
    admin: { name: "Admin User", email: "admin@ecoflow.com", password: "admin123" },
  };

  const getRoleTitle = useCallback(() => {
    const titles: { [key: string]: string } = {
      engineer: "Engineer",
      approver: "Approver",
      operations: "Operations",
      admin: "Admin",
    };
    return titles[role] || "User";
  }, [role]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!name.trim()) {
      newErrors.name = "Full name is required";
    } else if (!validateName(name)) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (!validatePassword(password)) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!agreedToTerms) {
      newErrors.general = "You must agree to the Terms of Service";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setErrors({});

      if (!validateForm()) {
        return;
      }

      setIsLoading(true);

      try {
        // Call actual API with role
        const { api } = await import("@/lib/api");
        const response = await api.auth.signup(name, email, password, role);
        
        // Store token
        localStorage.setItem("token", response.token);
        
        // Store user info
        if (response.user) {
          localStorage.setItem("userId", response.user.id);
          localStorage.setItem("userRole", response.user.role);
        }

        // Show success
        setSubmitSuccess(true);
        setTimeout(() => {
          setSubmitSuccess(false);
          setName("");
          setEmail("");
          setPassword("");
          setConfirmPassword("");
          setAgreedToTerms(false);
          onSuccess?.();
        }, 1000);
      } catch (error: any) {
        setErrors({
          general: error.message || "An error occurred. Please try again.",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [onSuccess, agreedToTerms, name, email, password, role]
  );

  // Animation variants
  const pageVariants = {
    initial: { opacity: 0, x: 100 },
    animate: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.5, staggerChildren: 0.08 },
    },
    exit: { opacity: 0, x: -100, transition: { duration: 0.3 } },
  } as const;

  const formItemVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  const buttonVariants = {
    hover: {
      scale: 1.02,
      boxShadow: "0 10px 30px rgba(59, 130, 246, 0.3)",
      transition: { duration: 0.2 },
    },
    tap: { scale: 0.98 },
  };

  return (
    <div className="min-h-screen w-screen bg-[#0A0E27] flex items-center justify-center p-4">
      <motion.div
        className="w-full max-w-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Card Container */}
        <div className="bg-[#1A1F3F] rounded-3xl border border-[#2D3561] p-16 backdrop-blur-xl shadow-2xl">
          {/* Back Button */}
          <motion.button
            onClick={onBack}
            className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors mb-10 font-semibold"
            whileHover={{ scale: 1.05, x: -5 }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </motion.button>

          {/* Title */}
          <motion.h1
            className="text-center text-4xl font-bold text-white mb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            Create Account
          </motion.h1>

          {/* Role Badge */}
          <motion.p
            className="text-center text-base text-gray-400 mb-14 font-semibold"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            Signing up as <span className="text-blue-400">{getRoleTitle()}</span>
          </motion.p>

          {/* Quick Test Button */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-10 p-5 bg-blue-500/10 border border-blue-500/30 rounded-xl"
          >
            <p className="text-xs font-semibold text-blue-300 mb-3">QUICK TEST:</p>
            <motion.button
              type="button"
              onClick={() => {
                const data = DUMMY_DATA[role];
                setName(data.name);
                setEmail(data.email);
                setPassword(data.password);
                setConfirmPassword(data.password);
                setAgreedToTerms(true);
              }}
              className="w-full text-xs sm:text-sm font-semibold text-blue-400 hover:text-blue-300 bg-[#0A0E27] p-3 rounded-lg border border-blue-500/30 hover:border-blue-400 transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Fill Test Credentials
            </motion.button>
          </motion.div>

          {/* General Error Message */}
          <AnimatePresence>
            {errors.general && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <p className="text-sm text-red-300 font-medium">{errors.general}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Name Input */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">
              Full Name
            </label>
            <div className="relative group">
              <User className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
              <input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => {
                  const newName = e.target.value;
                  setName(newName);
                  if (newName.trim()) {
                    setErrors(prev => {
                      const newErrors = { ...prev };
                      delete newErrors.name;
                      return newErrors;
                    });
                  }
                }}
                className="w-full bg-[#232A4A] border-2 border-[#2D3561] text-white placeholder-gray-600 rounded-xl py-4 pl-14 pr-5 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
              />
            </div>
            <AnimatePresence>
              {errors.name && <motion.p className="text-red-400 text-xs mt-2 font-medium">{errors.name}</motion.p>}
            </AnimatePresence>
          </motion.div>

          {/* Email Input */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">
              Email Address
            </label>
            <div className="relative group">
              <Mail className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => {
                  const newEmail = e.target.value;
                  setEmail(newEmail);
                  if (newEmail.trim()) {
                    setErrors(prev => {
                      const newErrors = { ...prev };
                      delete newErrors.email;
                      return newErrors;
                    });
                  }
                }}
                className="w-full bg-[#232A4A] border-2 border-[#2D3561] text-white placeholder-gray-600 rounded-xl py-4 pl-14 pr-5 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
              />
            </div>
            <AnimatePresence>
              {errors.email && <motion.p className="text-red-400 text-xs mt-2 font-medium">{errors.email}</motion.p>}
            </AnimatePresence>
          </motion.div>

          {/* Password Input */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.5 }}
          >
            <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">
              Password
            </label>
            <div className="relative group">
              <Lock className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  const newPassword = e.target.value;
                  setPassword(newPassword);
                  if (newPassword.trim()) {
                    setErrors(prev => {
                      const newErrors = { ...prev };
                      delete newErrors.password;
                      return newErrors;
                    });
                  }
                }}
                className="w-full bg-[#232A4A] border-2 border-[#2D3561] text-white placeholder-gray-600 rounded-xl py-4 pl-14 pr-14 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
              />
              <motion.button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-blue-400 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </motion.button>
            </div>
            <AnimatePresence>
              {errors.password && <motion.p className="text-red-400 text-xs mt-2 font-medium">{errors.password}</motion.p>}
            </AnimatePresence>
          </motion.div>

          {/* Confirm Password Input */}
          <motion.div
            className="mb-10"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
          >
            <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">
              Confirm Password
            </label>
            <div className="relative group">
              <Lock className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => {
                  const newConfirm = e.target.value;
                  setConfirmPassword(newConfirm);
                  if (newConfirm.trim()) {
                    setErrors(prev => {
                      const newErrors = { ...prev };
                      delete newErrors.confirmPassword;
                      return newErrors;
                    });
                  }
                }}
                className="w-full bg-[#232A4A] border-2 border-[#2D3561] text-white placeholder-gray-600 rounded-xl py-4 pl-14 pr-14 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
              />
              <motion.button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-blue-400 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </motion.button>
            </div>
            <AnimatePresence>
              {errors.confirmPassword && <motion.p className="text-red-400 text-xs mt-2 font-medium">{errors.confirmPassword}</motion.p>}
            </AnimatePresence>
          </motion.div>

          {/* Terms Agreement */}
          <motion.div
            className="mb-8 flex items-center gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
          >
            <input
              type="checkbox"
              id="terms"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="w-5 h-5 rounded border-2 border-[#2D3561] bg-[#232A4A] accent-blue-500 cursor-pointer"
            />
            <label htmlFor="terms" className="text-xs text-gray-400 font-medium cursor-pointer">
              I agree to the Terms of Service
            </label>
          </motion.div>

          {/* Sign Up Button */}
          <motion.button
            onClick={handleSubmit}
            disabled={isLoading || submitSuccess}
            className="w-full bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:from-blue-600 hover:via-blue-700 hover:to-blue-800 text-white font-bold text-lg py-4 rounded-xl transition-all mb-10 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 disabled:opacity-70"
            whileHover={!isLoading && !submitSuccess ? { scale: 1.02, boxShadow: "0 0 30px rgba(59, 130, 246, 0.6)" } : {}}
            whileTap={!isLoading && !submitSuccess ? { scale: 0.98 } : {}}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.5 }}
          >
            {isLoading ? (
              <motion.span className="flex items-center justify-center gap-2">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                  <Loader2 className="w-5 h-5" />
                </motion.div>
                Creating Account...
              </motion.span>
            ) : submitSuccess ? (
              <motion.span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                </svg>
                Account Created!
              </motion.span>
            ) : (
              "Sign Up"
            )}
          </motion.button>

          {/* Footer */}
          <motion.p
            className="text-center text-xs text-gray-500 font-medium"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1, duration: 0.6 }}
          >
            © 2024 ECOFLOW SYSTEM'S INC.
          </motion.p>
        </div>
      </motion.div>
    </div>
  );
      <motion.div className="max-w-md w-full">
        {/* Header with Back Button */}
        <motion.div className="flex items-center gap-3 mb-6" variants={formItemVariants}>
          <motion.button
            onClick={onBack}
            className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </motion.button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Create Account</h2>
            <p className="text-gray-600 text-sm">Sign up as {getRoleTitle()}</p>
          </div>
        </motion.div>

        {/* Form Container */}
        <motion.div
          className="bg-white rounded-xl shadow-lg p-6 sm:p-8 border border-gray-200"
          variants={formItemVariants}
        >
          {/* Dummy Data Auto-fill Info */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-lg"
          >
            <p className="text-xs sm:text-sm font-semibold text-blue-900 mb-2">Quick Test:</p>
            <motion.button
              type="button"
              onClick={() => {
                const data = DUMMY_DATA[role];
                setName(data.name);
                setEmail(data.email);
                setPassword(data.password);
                setConfirmPassword(data.password);
                setAgreedToTerms(true);
              }}
              className="text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700 underline transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Use test credentials
            </motion.button>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Field */}
            <motion.div variants={formItemVariants}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <div className="relative">
                <motion.input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors({ ...errors, name: undefined });
                  }}
                  onFocus={() => setFocusedField("name")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Enter your full name"
                  className={`w-full px-4 py-3 pl-12 rounded-lg border-2 transition-all focus:outline-none ${
                    focusedField === "name"
                      ? "border-blue-500 ring-2 ring-blue-200"
                      : errors.name
                        ? "border-red-500 ring-2 ring-red-200"
                        : "border-gray-300"
                  }`}
                  disabled={isLoading}
                />
                <svg
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
                {!errors.name && name && validateName(name) && (
                  <Check className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-emerald-500" />
                )}
              </div>
              <AnimatePresence>
                {errors.name && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-1 flex items-center gap-1 text-red-500 text-xs"
                  >
                    <AlertCircle className="w-4 h-4" />
                    {errors.name}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Email Field */}
            <motion.div variants={formItemVariants}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <motion.input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                  onFocus={() => setFocusedField("email")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Enter your email"
                  className={`w-full px-4 py-3 pl-12 rounded-lg border-2 transition-all focus:outline-none ${
                    focusedField === "email"
                      ? "border-blue-500 ring-2 ring-blue-200"
                      : errors.email
                        ? "border-red-500 ring-2 ring-red-200"
                        : "border-gray-300"
                  }`}
                  disabled={isLoading}
                />
                <svg
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                </svg>
                {!errors.email && email && validateEmail(email) && (
                  <Check className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-emerald-500" />
                )}
              </div>
              <AnimatePresence>
                {errors.email && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-1 flex items-center gap-1 text-red-500 text-xs"
                  >
                    <AlertCircle className="w-4 h-4" />
                    {errors.email}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Password Field */}
            <motion.div variants={formItemVariants}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password (min 8 characters)
              </label>
              <div className="relative">
                <motion.input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: undefined });
                  }}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Create a strong password"
                  className={`w-full px-4 py-3 pl-12 pr-12 rounded-lg border-2 transition-all focus:outline-none ${
                    focusedField === "password"
                      ? "border-blue-500 ring-2 ring-blue-200"
                      : errors.password
                        ? "border-red-500 ring-2 ring-red-200"
                        : "border-gray-300"
                  }`}
                  disabled={isLoading}
                />
                <svg
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5s-5 2.24-5 5v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6z" />
                </svg>
                <motion.button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </motion.button>
              </div>
              <AnimatePresence>
                {errors.password && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-1 flex items-center gap-1 text-red-500 text-xs"
                  >
                    <AlertCircle className="w-4 h-4" />
                    {errors.password}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Confirm Password Field */}
            <motion.div variants={formItemVariants}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <motion.input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: undefined });
                  }}
                  onFocus={() => setFocusedField("confirmPassword")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Confirm your password"
                  className={`w-full px-4 py-3 pl-12 pr-12 rounded-lg border-2 transition-all focus:outline-none ${
                    focusedField === "confirmPassword"
                      ? "border-blue-500 ring-2 ring-blue-200"
                      : errors.confirmPassword
                        ? "border-red-500 ring-2 ring-red-200"
                        : "border-gray-300"
                  }`}
                  disabled={isLoading}
                />
                <svg
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5s-5 2.24-5 5v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6z" />
                </svg>
                <motion.button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  disabled={isLoading}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </motion.button>
              </div>
              <AnimatePresence>
                {errors.confirmPassword && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-1 flex items-center gap-1 text-red-500 text-xs"
                  >
                    <AlertCircle className="w-4 h-4" />
                    {errors.confirmPassword}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Terms Agreement */}
            <motion.div
              className="flex items-center gap-3"
              variants={formItemVariants}
            >
              <input
                type="checkbox"
                id="terms"
                checked={agreedToTerms}
                onChange={(e) => {
                  setAgreedToTerms(e.target.checked);
                  if (errors.general) setErrors({ ...errors, general: undefined });
                }}
                className="w-4 h-4 rounded border-2 border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                disabled={isLoading}
              />
              <label htmlFor="terms" className="text-xs text-gray-600">
                I agree to the{" "}
                <a
                  href="#"
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Terms of Service
                </a>{" "}
                and{" "}
                <a
                  href="#"
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Privacy Policy
                </a>
              </label>
            </motion.div>

            {/* General Error Message */}
            <AnimatePresence>
              {errors.general && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
                >
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  {errors.general}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit Button */}
            <motion.div
              variants={formItemVariants}
              whileHover="hover"
              whileTap="tap"
            >
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-linear-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Creating Account...
                  </>
                ) : submitSuccess ? (
                  <>
                    <Check className="w-5 h-5" />
                    Success!
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>
            </motion.div>
          </form>

          {/* Divider */}
          <motion.div
            className="my-6 flex items-center gap-3"
            variants={formItemVariants}
          >
            <div className="flex-1 h-px bg-gray-300" />
            <span className="text-gray-500 text-sm">or</span>
            <div className="flex-1 h-px bg-gray-300" />
          </motion.div>

          {/* Login Link */}
          <motion.p
            className="text-center text-gray-600 text-sm"
            variants={formItemVariants}
          >
            Already have an account?{" "}
            <button
              onClick={onBack}
              className="text-blue-600 font-semibold hover:text-blue-700 transition-colors"
            >
              Log in here
            </button>
          </motion.p>
        </motion.div>
      </motion.div>
};

export default RoleSignupForm;
