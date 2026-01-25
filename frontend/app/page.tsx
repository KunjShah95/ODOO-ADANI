"use client";

import { useState, useEffect } from "react";
import { SimpleAuth } from "@/components/simple-auth";
import { MainDashboard } from "@/components/main-dashboard";
import { AppDataProvider } from "@/context/AppDataContext";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState<string>("User");
  const [userRole, setUserRole] = useState<"engineer" | "approver" | "operations" | "admin">("engineer");

  // Check if user is already logged in
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem("token");
      const storedRole = localStorage.getItem("userRole");
      const storedUserId = localStorage.getItem("userId");

      if (token && storedRole) {
        setIsAuthenticated(true);
        setUserRole(storedRole.toLowerCase() as "engineer" | "approver" | "operations" | "admin");
        const storedName = localStorage.getItem("userName");
        if (storedName) setUserName(storedName);
      }
    }
  }, []);

  const handleLogin = (email: string, password: string) => {
    // Extract username from email
    const name = email.split('@')[0];
    setUserName(name.charAt(0).toUpperCase() + name.slice(1));

    // Get role from localStorage (set by login)
    const role = localStorage.getItem("userRole");
    if (role) {
      setUserRole(role.toLowerCase() as "engineer" | "approver" | "operations" | "admin");
    }

    setIsAuthenticated(true);
  };

  const handleSignup = (username: string, email: string, password: string, role: string) => {
    // Set username from signup
    setUserName(username.charAt(0).toUpperCase() + username.slice(1));

    // Get role from localStorage (set by signup)
    const storedRole = localStorage.getItem("userRole");
    if (storedRole) {
      setUserRole(storedRole.toLowerCase() as "engineer" | "approver" | "operations" | "admin");
    }

    setIsAuthenticated(true);
  };

  return (
    <AppDataProvider>
      <main>
        {!isAuthenticated ? (
          <SimpleAuth onLogin={handleLogin} onSignup={handleSignup} />
        ) : (
          <MainDashboard
            role={userRole}
            userName={userName}
          />
        )}
      </main>
    </AppDataProvider>
  );
}
