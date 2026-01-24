"use client";

import { useState } from "react";
import { LoginPage } from "@/components/login-page";
import { RoleLoginForm } from "@/components/role-login-form";
import { RoleSignupForm } from "@/components/role-signup-form";
import { SignupPage } from "@/components/signup-page";
import { DashboardPage } from "@/components/dashboard-page";

export default function Home() {
  const [currentPage, setCurrentPage] = useState<
    "login" | "roleLogin" | "dashboard" | "signup" | "roleSignup"
  >("login");
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("User");

  // Login handlers
  const handleRoleSelectLogin = (role: string) => {
    setSelectedRole(role);
    setCurrentPage("roleLogin");
  };

  const handleRoleSelectSignup = (role: string) => {
    setSelectedRole(role);
    setCurrentPage("roleSignup");
  };

  // Navigation handlers
  const handleBackToLogin = () => {
    setCurrentPage("login");
    setSelectedRole(null);
  };

  const handleBackToSignup = () => {
    setCurrentPage("signup");
    setSelectedRole(null);
  };

  const handleSwitchToSignup = () => {
    setCurrentPage("signup");
  };

  const handleSwitchToLogin = () => {
    setCurrentPage("login");
  };

  const handleAuthSuccess = () => {
    console.log("Authentication successful for role:", selectedRole);
    setCurrentPage("dashboard");
  };

  return (
    <main>
      {/* Login Flow */}
      {currentPage === "login" && (
        <LoginPage onRoleSelect={handleRoleSelectLogin} onSignupClick={handleSwitchToSignup} />
      )}

      {/* Signup Flow */}
      {currentPage === "signup" && (
        <SignupPage onRoleSelect={handleRoleSelectSignup} onLoginClick={handleSwitchToLogin} />
      )}

      {currentPage === "roleLogin" && selectedRole && (
        <RoleLoginForm role={selectedRole} onBack={handleBackToLogin} onSuccess={handleAuthSuccess} />
      )}

      {currentPage === "roleSignup" && selectedRole && (
        <RoleSignupForm role={selectedRole} onBack={handleBackToSignup} onSuccess={handleAuthSuccess} />
      )}

      {/* Dashboard */}
      {currentPage === "dashboard" && selectedRole && (
        <DashboardPage
          role={selectedRole as "engineer" | "approver" | "operations" | "admin"}
          userName={userName}
        />
      )}
    </main>
  );
}
