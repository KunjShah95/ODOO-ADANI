"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, ArrowLeft, Loader2, AlertCircle, Mail, Lock } from "lucide-react";

interface RoleLoginFormProps {
  role: string;
  onBack: () => void;
  onSuccess?: () => void;
}

interface FormErrors {
  email?: string;
  password?: string;
  general?: string;
}

// Validation helper
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

export const RoleLoginForm = ({ role, onBack, onSuccess }: RoleLoginFormProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Dummy credentials for testing
  const DUMMY_CREDENTIALS: { [key: string]: { email: string; password: string } } = {
    engineer: { email: "engineer@ecoflow.com", password: "engineer123" },
    approver: { email: "approver@ecoflow.com", password: "approver123" },
    operations: { email: "operations@ecoflow.com", password: "operations123" },
    admin: { email: "admin@ecoflow.com", password: "admin123" },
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

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (!validatePassword(password)) {
      newErrors.password = "Password must be at least 6 characters";
    }

    // Note: Removed strict credential checking - login will proceed with any valid format
    // You can add actual authentication logic here when connecting to a real backend

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = useCallback(
    async (e?: React.FormEvent | React.MouseEvent) => {
      e?.preventDefault();
      setErrors({});

      if (!validateForm()) {
        return;
      }

      setIsLoading(true);

      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1500));

        // Simulate success
        setSubmitSuccess(true);
        setTimeout(() => {
          setSubmitSuccess(false);
          setEmail("");
          setPassword("");
          onSuccess?.();
        }, 1000);
      } catch (error) {
        setErrors({
          general: "An error occurred. Please try again.",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [email, password, role, onSuccess]
  );


  // Animation variants
  const pageVariants = {
    initial: { opacity: 0, x: 100 },
    animate: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.5, staggerChildren: 0.1 },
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
        <div className="bg-[#1A1F3F] rounded-3xl border border-[#2D3561] p-20 backdrop-blur-xl shadow-2xl">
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
            Welcome Back
          </motion.h1>

          {/* Role Badge */}
          <motion.p
            className="text-center text-base text-gray-400 mb-14 font-semibold"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            Logging in as <span className="text-blue-400">{getRoleTitle()}</span>
          </motion.p>

          {/* Test Credentials Info */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-10 p-5 bg-blue-500/10 border border-blue-500/30 rounded-xl"
          >
            <p className="text-xs font-semibold text-blue-300 mb-3">TEST CREDENTIALS:</p>
            <div className="space-y-3">
              <p className="text-xs text-gray-300 font-mono bg-[#0A0E27] p-3 rounded flex items-center justify-between">
                <span>Email:</span>
                <span className="text-blue-400">{DUMMY_CREDENTIALS[role]?.email}</span>
              </p>
              <p className="text-xs text-gray-300 font-mono bg-[#0A0E27] p-3 rounded flex items-center justify-between">
                <span>Password:</span>
                <span className="text-blue-400">{DUMMY_CREDENTIALS[role]?.password}</span>
              </p>
            </div>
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

          {/* Email Input */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <label className="block text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wide">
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
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                className="w-full bg-[#232A4A] border-2 border-[#2D3561] text-white text-base placeholder-gray-600 rounded-xl py-4 pl-14 pr-5 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
              />
            </div>
            <AnimatePresence>
              {errors.email && (
                <motion.p className="text-red-400 text-xs mt-2 font-medium">{errors.email}</motion.p>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Password Input */}
          <motion.div
            className="mb-12"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            <label className="block text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wide">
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
                onFocus={() => setFocusedField("password")}
                onBlur={() => setFocusedField(null)}
                className="w-full bg-[#232A4A] border-2 border-[#2D3561] text-white text-base placeholder-gray-600 rounded-xl py-4 pl-14 pr-14 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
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
              {errors.password && (
                <motion.p className="text-red-400 text-xs mt-2 font-medium">{errors.password}</motion.p>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Login Button */}
          <motion.button
            onClick={handleSubmit}
            disabled={isLoading || submitSuccess}
            className="w-full bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:from-blue-600 hover:via-blue-700 hover:to-blue-800 text-white font-bold text-lg py-4 rounded-xl transition-all mb-10 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 disabled:opacity-70"
            whileHover={!isLoading && !submitSuccess ? { scale: 1.02, boxShadow: "0 0 30px rgba(59, 130, 246, 0.6)" } : {}}
            whileTap={!isLoading && !submitSuccess ? { scale: 0.98 } : {}}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.5 }}
          >
            {isLoading ? (
              <motion.span className="flex items-center justify-center gap-2">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                  <Loader2 className="w-5 h-5" />
                </motion.div>
                Logging in...
              </motion.span>
            ) : submitSuccess ? (
              <motion.span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                </svg>
                Success!
              </motion.span>
            ) : (
              "Login"
            )}
          </motion.button>

          {/* Footer */}
          <motion.p
            className="text-center text-xs text-gray-500 font-medium"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            © 2024 ECOFLOW SYSTEM'S INC.
          </motion.p>
        </div>
      </motion.div>
    </div>
  );
  <motion.div
    className="w-full max-w-md flex flex-col justify-center"
    variants={pageVariants}
    initial="initial"
    animate="animate"
    exit="exit"
  >
    {/* Header */}
    <motion.div className="text-center mb-10 sm:mb-16" variants={formItemVariants}>
      <motion.h1
        className="text-3xl sm:text-4xl font-bold bg-linear-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2 sm:mb-4"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        Login as {getRoleTitle()}
      </motion.h1>
      <motion.p
        className="text-sm sm:text-base text-blue-600 font-medium"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        Engineering Change Order System
      </motion.p>
    </motion.div>

    {/* Form Container */}
    <motion.div
      className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6 sm:p-12 border border-white/20"
      variants={formItemVariants}
    >
      {/* Dummy Credentials Info */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mb-8 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-lg"
      >
        <p className="text-xs sm:text-sm font-semibold text-blue-900 mb-2">Test Credentials:</p>
        <p className="text-xs text-blue-800 font-mono bg-white p-2 rounded mb-1 flex items-center justify-between">
          <span>{DUMMY_CREDENTIALS[role]?.email}</span>
        </p>
        <p className="text-xs text-blue-800 font-mono bg-white p-2 rounded flex items-center justify-between">
          <span>{DUMMY_CREDENTIALS[role]?.password}</span>
        </p>
      </motion.div>

      {/* General Error Message */}
      <AnimatePresence>
        {errors.general && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <p className="text-sm text-red-600 font-medium">{errors.general}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8" noValidate>
        {/* Email Field */}
        <motion.div variants={formItemVariants}>
          <label htmlFor="email" className="block text-base sm:text-xl font-semibold text-gray-800 mb-2 sm:mb-3">
            Email Address
          </label>
          <motion.div
            animate={{ scale: focusedField === "email" ? 1.01 : 1 }}
            transition={{ duration: 0.2 }}
          >
            <div className="relative">
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: undefined });
                }}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                placeholder="you@example.com"
                className={`w-full px-4 sm:px-5 py-3 sm:py-4 border-2 rounded-xl text-base sm:text-lg font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all ${errors.email
                  ? "border-red-500 shadow-lg shadow-red-100"
                  : focusedField === "email"
                    ? "border-blue-500 shadow-lg shadow-blue-100"
                    : "border-gray-300"
                  }`}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                required
              />
              {email && !errors.email && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-green-500"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                  </svg>
                </motion.div>
              )}
            </div>
          </motion.div>
          <AnimatePresence>
            {errors.email && (
              <motion.p
                id="email-error"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-red-600 text-xs sm:text-sm font-medium mt-2"
              >
                {errors.email}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Password Field */}
        <motion.div variants={formItemVariants}>
          <label htmlFor="password" className="block text-base sm:text-xl font-semibold text-gray-800 mb-2 sm:mb-3">
            Password
          </label>
          <motion.div
            className="relative"
            animate={{ scale: focusedField === "password" ? 1.01 : 1 }}
            transition={{ duration: 0.2 }}
          >
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors({ ...errors, password: undefined });
              }}
              onFocus={() => setFocusedField("password")}
              onBlur={() => setFocusedField(null)}
              placeholder="••••••••"
              className={`w-full px-4 sm:px-5 py-3 sm:py-4 pr-12 border-2 rounded-xl text-base sm:text-lg font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all ${errors.password
                ? "border-red-500 shadow-lg shadow-red-100"
                : focusedField === "password"
                  ? "border-blue-500 shadow-lg shadow-blue-100"
                  : "border-gray-300"
                }`}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-error" : undefined}
              required
            />
            <motion.button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 p-1"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <AnimatePresence mode="wait">
                {showPassword ? (
                  <motion.div
                    key="eye-off"
                    initial={{ opacity: 0, rotate: -90 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: 90 }}
                    transition={{ duration: 0.2 }}
                  >
                    <EyeOff className="w-5 h-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="eye"
                    initial={{ opacity: 0, rotate: 90 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: -90 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Eye className="w-5 h-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </motion.div>
          <AnimatePresence>
            {errors.password && (
              <motion.p
                id="password-error"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-red-600 text-xs sm:text-sm font-medium mt-2"
              >
                {errors.password}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Remember Me */}
        <motion.div
          className="flex items-center py-2 sm:py-4"
          variants={formItemVariants}
        >
          <motion.input
            type="checkbox"
            id="remember"
            className="rounded border-gray-300 cursor-pointer w-4 h-4 sm:w-5 sm:h-5"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          />
          <label htmlFor="remember" className="ml-3 text-base sm:text-lg text-gray-600 font-medium cursor-pointer">
            Remember me
          </label>
        </motion.div>

        {/* Submit Button */}
        <motion.div variants={formItemVariants}>
          <motion.div
            whileHover={!isLoading ? "hover" : undefined}
            whileTap={!isLoading ? "tap" : undefined}
            variants={buttonVariants}
          >
            <Button
              type="submit"
              disabled={isLoading || submitSuccess}
              className="w-full bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold h-12 sm:h-16 text-base sm:text-xl shadow-lg disabled:opacity-70 transition-all"
            >
              {isLoading ? (
                <motion.span
                  className="flex items-center justify-center gap-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Loader2 className="w-5 h-5" />
                  </motion.div>
                  <span className="hidden sm:inline">Logging in...</span>
                  <span className="sm:hidden">Logging in</span>
                </motion.span>
              ) : submitSuccess ? (
                <motion.span
                  className="flex items-center justify-center gap-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                  </svg>
                  <span className="hidden sm:inline">Success!</span>
                </motion.span>
              ) : (
                "Login"
              )}
            </Button>
          </motion.div>
        </motion.div>
      </form>

      {/* Divider */}
      <motion.div
        className="relative my-6 sm:my-8"
        variants={formItemVariants}
        initial={{ opacity: 0, scaleX: 0 }}
        animate={{ opacity: 1, scaleX: 1 }}
        transition={{ delay: 0.6 }}
      >
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center text-xs sm:text-sm">
          <span className="px-2 bg-white/80 text-gray-500">or</span>
        </div>
      </motion.div>

      {/* Back Button */}
      <motion.div
        variants={formItemVariants}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <Button
          type="button"
          onClick={onBack}
          variant="outline"
          className="w-full h-12 sm:h-16 text-base sm:text-lg font-semibold border-2 hover:bg-gray-50 transition-all"
        >
          <span className="flex items-center justify-center gap-2">
            <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="hidden sm:inline">Back to Role Selection</span>
            <span className="sm:hidden">Back</span>
          </span>
        </Button>
      </motion.div>

      {/* Forgot Password */}
      <motion.div className="text-center mt-4" variants={formItemVariants}>
        <motion.a
          href="#"
          className="text-blue-600 hover:text-blue-700 text-base sm:text-lg font-semibold transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Forgot your password?
        </motion.a>
      </motion.div>
    </motion.div>

    {/* Footer Links */}
    <motion.div
      className="mt-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.7 }}
    >
      <div className="flex justify-center gap-3 sm:gap-6 mb-4 text-xs sm:text-base flex-wrap">
        <motion.a
          href="#"
          className="text-blue-600 hover:text-blue-700 font-semibold transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Help Center
        </motion.a>
        <span className="text-gray-300">•</span>
        <motion.a
          href="#"
          className="text-blue-600 hover:text-blue-700 font-semibold transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          System Status
        </motion.a>
      </div>

      {/* Version Info */}
      <motion.div
        className="text-gray-600 text-xs space-y-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <p>Enterprise Edition v2.4.0</p>
        <p>© 2024 ECOFLOW SYSTEM&apos;S INC.</p>
      </motion.div>
    </motion.div>
  </motion.div>
};

export default RoleLoginForm;
