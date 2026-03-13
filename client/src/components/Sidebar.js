import React from "react";
import { NavLink } from "react-router-dom";
import { FiBarChart2, FiBell, FiClipboard, FiLogOut, FiUser } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";

function Item({ to, icon: Icon, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition",
          isActive ? "bg-brand-blue-50 text-brand-blue-700" : "text-slate-700 hover:bg-slate-100",
        ].join(" ")
      }
    >
      <Icon className="text-lg" />
      <span>{label}</span>
    </NavLink>
  );
}

export default function Sidebar() {
  const { user, role, logout } = useAuth();

  return (
    <aside className="w-full lg:w-72 lg:sticky lg:top-0 lg:h-screen p-4">
      <div className="card p-4">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-blue-600 to-brand-green-600 text-white flex items-center justify-center font-extrabold">
            CL
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-slate-900 leading-tight">College LMS</div>
            <div className="text-xs text-slate-500 truncate">{user?.email}</div>
            <div className="mt-1 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
              {role}
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-1">
          {role === "Admin" ? (
            <>
              <Item to="/admin" icon={FiBarChart2} label="Analytics" />
              <Item to="/admin/leaves" icon={FiClipboard} label="Leave Requests" />
              <Item to="/admin/notices" icon={FiBell} label="Notice Board" />
            </>
          ) : (
            <>
              <Item to="/student" icon={FiUser} label="Dashboard" />
              <Item to="/student/leaves" icon={FiClipboard} label="My Leaves" />
              <Item to="/student/notices" icon={FiBell} label="Notices" />
            </>
          )}
        </div>

        <button onClick={logout} className="btn-ghost w-full mt-5">
          <FiLogOut /> Logout
        </button>
      </div>
    </aside>
  );
}

