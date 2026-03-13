import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../services/api";

const AuthContext = createContext(null);

function safeParse(json) {
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("clms_token") || "");
  const [user, setUser] = useState(() => safeParse(localStorage.getItem("clms_user") || "null"));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) localStorage.setItem("clms_token", token);
    else localStorage.removeItem("clms_token");
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem("clms_user", JSON.stringify(user));
    else localStorage.removeItem("clms_user");
  }, [user]);

  async function login(email, password, role) {
    setLoading(true);
    try {
      const payload = { email, password };
      if (role) payload.role = role;

      const { data } = await api.post("/api/login", payload);
      setToken(data.token);
      setUser(data.user);
      toast.success("Welcome back!");
      return data.user;
    } catch (err) {
      toast.error(err?.response?.data?.message || "Login failed");
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function register(payload) {
    setLoading(true);
    try {
      const { data } = await api.post("/api/register", payload);
      setToken(data.token);
      setUser(data.user);
      toast.success("Account created!");
      return data.user;
    } catch (err) {
      toast.error(err?.response?.data?.message || "Registration failed");
      throw err;
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    setToken("");
    setUser(null);
    toast.success("Logged out");
  }

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthed: Boolean(token),
      role: user?.role || "",
      loading,
      login,
      register,
      logout,
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

