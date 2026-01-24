"use client";

import { useState } from "react";
import { SimpleAuth } from "@/components/simple-auth";
import { MainDashboard } from "@/components/main-dashboard";
import { AppDataProvider } from "@/context/AppDataContext";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState<string>("User");

  const handleLogin = (email: string, password: string) => {
    // Extract username from email
    const name = email.split('@')[0];
    setUserName(name.charAt(0).toUpperCase() + name.slice(1));
    setIsAuthenticated(true);
  };

  const handleSignup = (username: string, email: string, password: string) => {
    // Set username from signup
    setUserName(username.charAt(0).toUpperCase() + username.slice(1));
    setIsAuthenticated(true);
  };

  return (
    <AppDataProvider>
      <main>
        {!isAuthenticated ? (
          <SimpleAuth onLogin={handleLogin} onSignup={handleSignup} />
        ) : (
          <MainDashboard
            role="engineer"
            userName={userName}
          />
        )}
      </main>
    </AppDataProvider>
  );
}
