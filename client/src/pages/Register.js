import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiHash, FiLayers, FiLock, FiMail, FiUser } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";

export default function Register() {
  const { register, loading } = useAuth();
  const nav = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [studentId, setStudentId] = useState("");
  const [department, setDepartment] = useState("");
  const [errors, setErrors] = useState({});

  const canSubmit = useMemo(() => {
    if (!name || !email || !password || !studentId || !department) return false;
    return true;
  }, [name, email, password, studentId, department]);

  function validate() {
    const next = {};
    if (!name.trim()) next.name = "Name is required";
    if (!email.trim()) next.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Enter a valid email address";
    if (!password.trim()) next.password = "Password is required";
    else if (password.length < 6) next.password = "Password should be at least 6 characters";
    if (!studentId.trim()) next.studentId = "Student ID is required";
    if (!department.trim()) next.department = "Department is required";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    const payload = { name: name.trim(), email: email.trim(), password, studentId: studentId.trim(), department: department.trim() };
    const user = await register(payload);
    nav("/student", { replace: true });
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl card p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="text-xl font-extrabold">Student signup</div>
            <div className="text-sm text-slate-500 mt-1">Create a student account to apply for leave.</div>
          </div>
        </div>

        <form className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4" onSubmit={onSubmit}>
          <label className="block">
            <div className="text-sm font-bold text-slate-700 mb-1">Name</div>
            <div className="relative">
              <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className={`input pl-10 ${errors.name ? "border-red-500 focus:ring-red-500" : ""}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
              />
            </div>
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </label>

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

          <label className="block sm:col-span-2">
            <div className="text-sm font-bold text-slate-700 mb-1">Password</div>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                className={`input pl-10 ${errors.password ? "border-red-500 focus:ring-red-500" : ""}`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Choose a strong password"
              />
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
          </label>

          <label className="block">
            <div className="text-sm font-bold text-slate-700 mb-1">Student ID</div>
            <div className="relative">
              <FiHash className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className={`input pl-10 ${errors.studentId ? "border-red-500 focus:ring-red-500" : ""}`}
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. 22CS1042"
              />
            </div>
            {errors.studentId && <p className="mt-1 text-xs text-red-600">{errors.studentId}</p>}
          </label>

          <label className="block">
            <div className="text-sm font-bold text-slate-700 mb-1">Department</div>
            <div className="relative">
              <FiLayers className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className={`input pl-10 ${errors.department ? "border-red-500 focus:ring-red-500" : ""}`}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. CSE"
              />
            </div>
            {errors.department && <p className="mt-1 text-xs text-red-600">{errors.department}</p>}
          </label>

          <div className="sm:col-span-2 flex items-center gap-3">
            <button className="btn-primary" disabled={!canSubmit || loading}>
              {loading ? <LoadingSpinner label="Creating..." /> : "Create account"}
            </button>
            <Link className="btn-ghost" to="/login">
              Back to login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

