import * as React from "react";
import { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
interface User {
  userId: number;
  Display_name: string;
  user_email: string;
  full_name?: string;
  user_bio?: string;
}

interface AuthContextType {
  isLoggedIn: boolean;
  user: User | null;
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      fetchUserProfile(token);
    }
  }, []);

  const fetchUserProfile = async (token: string) => {
    try {
      const decoded = jwtDecode<{ userId: number; email: string }>(token);
      const response = await fetch(`http://localhost:3000/api/users/${decoded.userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setUser(data);
        setIsLoggedIn(true);
      } else {
        localStorage.removeItem("authToken");
        setIsLoggedIn(false);
        setUser(null);
      }
    } catch (err) {
      console.error("Error fetching user profile:", err);
      localStorage.removeItem("authToken");
      setIsLoggedIn(false);
      setUser(null);
    }
  };

  const login = (token: string, user: User) => {
    localStorage.setItem("authToken", token);
    setUser(user);
    setIsLoggedIn(true);
  };

  const logout = () => {
    localStorage.removeItem("authToken");
    setIsLoggedIn(false);
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}