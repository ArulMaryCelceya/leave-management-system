import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiLock, FiMail } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";

export default function Login() {
  const { login, loading } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Student");
   const [errors, setErrors] = useState({});

  function validate() {
    const next = {};
    if (!email.trim()) next.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Enter a valid email address";

    if (!password.trim()) next.password = "Password is required";
    if (!role) next.role = "Please choose a role";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    const user = await login(email.trim(), password, role);
    nav(user.role === "Admin" ? "/admin" : "/student", { replace: true });
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex items-center justify-center bg-gradient-to-br from-brand-blue-700 via-brand-blue-600 to-brand-green-600 text-white p-10">
        <div className="max-w-md">
          <div className="text-4xl font-extrabold leading-tight">College Leave Management System</div>
          <div className="mt-3 text-white/85">
            Apply leaves online, track status instantly, and let your HOD manage requests with clean analytics.
          </div>
          <div className="mt-8 glass rounded-2xl p-5 text-slate-900">
            <div className="text-sm font-bold">Tip</div>
            <div className="text-sm text-slate-700 mt-1">Students have a monthly limit of 6 leave days. The system validates this automatically.</div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md card p-6">
          <div className="text-xl font-extrabold">Sign in</div>
          <div className="text-sm text-slate-500 mt-1">Use your college email and password.</div>

          <form className="mt-6 space-y-5" onSubmit={onSubmit}>
            <label className="block">
              <div className="text-sm font-bold text-slate-700 mb-1">Email</div>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className={`input pl-10 ${errors.email ? "border-red-500 focus:ring-red-500" : ""}`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@college.edu"
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </label>

            <label className="block">
              <div className="text-sm font-bold text-slate-700 mb-1">Password</div>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  className={`input pl-10 ${errors.password ? "border-red-500 focus:ring-red-500" : ""}`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
            </label>

            <label className="block">
              <div className="text-sm font-bold text-slate-700 mb-1">Login as</div>
              <select
                className={`input ${errors.role ? "border-red-500 focus:ring-red-500" : ""}`}
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Student">Student</option>
                <option value="Admin">Admin</option>
              </select>
              {errors.role && <p className="mt-1 text-xs text-red-600">{errors.role}</p>}
            </label>

            <button className="btn-primary w-full" disabled={loading}>
              {loading ? <LoadingSpinner label="Signing in..." /> : "Login"}
            </button>
          </form>

          <div className="mt-5 text-sm text-slate-600">
            New student?{" "}
            <Link className="font-bold text-brand-blue-700 hover:underline" to="/register">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

