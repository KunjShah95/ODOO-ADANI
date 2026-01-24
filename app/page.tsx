"use client";

import { useState } from "react";
import { LoginPage } from "@/components/login-page";
import { RoleLoginForm } from "@/components/role-login-form";
import { MainDashboard } from "@/components/main-dashboard";
import { AppDataProvider } from "@/context/AppDataContext";

export default function Home() {
  const [currentPage, setCurrentPage] = useState<
    "login" | "roleLogin" | "dashboard"
  >("login");
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("User");

  // Login handlers
  const handleRoleSelectLogin = (role: string) => {
    setSelectedRole(role);
    setCurrentPage("roleLogin");
  };

  // Navigation handlers
  const handleBackToLogin = () => {
    setCurrentPage("login");
    setSelectedRole(null);
  };

  const handleSwitchToSignup = () => {
    console.log("Signup not implemented yet");
  };

  const handleAuthSuccess = () => {
    console.log("Authentication successful for role:", selectedRole);
    setCurrentPage("dashboard");
  };

  return (
    <AppDataProvider>
      <main>
        {/* Login Flow */}
        {currentPage === "login" && (
          <LoginPage onRoleSelect={handleRoleSelectLogin} onSignupClick={handleSwitchToSignup} />
        )}

        {currentPage === "roleLogin" && selectedRole && (
          <RoleLoginForm role={selectedRole} onBack={handleBackToLogin} onSuccess={handleAuthSuccess} />
        )}

        {/* Dashboard */}
        {currentPage === "dashboard" && selectedRole && (
          <MainDashboard
            role={selectedRole as "engineer" | "approver" | "operations" | "admin"}
            userName={userName}
          />
        )}
      </main>
    </AppDataProvider>
  );
}
