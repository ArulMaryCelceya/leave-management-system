import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FiPlusCircle } from "react-icons/fi";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/StatusBadge";
import { fmtDate, clip } from "../../utils/format";
import { useAuth } from "../../context/AuthContext";

function calcDaysInclusive(start, end) {
  const a = new Date(start);
  const b = new Date(end);
  a.setHours(0, 0, 0, 0);
  b.setHours(0, 0, 0, 0);
  const ms = b.getTime() - a.getTime();
  return Math.floor(ms / 86400000) + 1;
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [leaves, setLeaves] = useState([]);
  const [notices, setNotices] = useState([]);

  const [leaveType, setLeaveType] = useState("Casual");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

  const days = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const d = calcDaysInclusive(startDate, endDate);
    return Number.isFinite(d) && d > 0 ? d : 0;
  }, [startDate, endDate]);

  async function load() {
    setLoading(true);
    try {
      const [l, n] = await Promise.all([api.get("/api/leave/student"), api.get("/api/notice/all")]);
      setLeaves(l.data.leaves || []);
      setNotices(n.data.notices || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onApply(e) {
    e.preventDefault();
    if (!leaveType || !startDate || !endDate || !reason) {
      toast.error("Please fill all fields");
      return;
    }
    if (days <= 0) {
      toast.error("Invalid dates");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/api/leave/apply", { leaveType, startDate, endDate, reason });
      toast.success("Leave application submitted");
      setReason("");
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to apply leave");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="card p-6">
        <LoadingSpinner label="Loading dashboard..." />
      </div>
    );
  }

  const recentLeaves = leaves.slice(0, 5);
  const recentNotices = notices.slice(0, 4);

  return (
    <div className="space-y-4">
      <div className="card p-5 bg-gradient-to-br from-white to-brand-blue-50 border-brand-blue-100">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-slate-500">Student Dashboard</div>
            <div className="mt-1 text-2xl font-extrabold text-slate-900">Hi, {user?.name}</div>
            <div className="mt-1 text-sm text-slate-600">
              {user?.studentId ? <span className="font-semibold">ID:</span> : null} {user?.studentId}{" "}
              {user?.department ? <span className="ml-2 font-semibold">Dept:</span> : null} {user?.department}
            </div>
          </div>
          <div className="glass rounded-2xl px-4 py-3">
            <div className="text-xs font-bold text-slate-600">Monthly limit</div>
            <div className="text-sm font-extrabold text-slate-900">6 days / month</div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-extrabold">Apply Leave</div>
              <div className="text-sm text-slate-500">Submit a new leave request.</div>
            </div>
            <FiPlusCircle className="text-2xl text-brand-blue-600" />
          </div>

          <form className="mt-4 space-y-3" onSubmit={onApply}>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block">
                <div className="text-sm font-bold text-slate-700 mb-1">Leave Type</div>
                <select className="input" value={leaveType} onChange={(e) => setLeaveType(e.target.value)}>
                  <option>Casual</option>
                  <option>Medical</option>
                  <option>On Duty</option>
                  <option>Other</option>
                </select>
              </label>
              <label className="block">
                <div className="text-sm font-bold text-slate-700 mb-1">Number of Days</div>
                <input className="input" value={days || ""} readOnly placeholder="Auto-calculated" />
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block">
                <div className="text-sm font-bold text-slate-700 mb-1">Start Date</div>
                <input type="date" className="input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </label>
              <label className="block">
                <div className="text-sm font-bold text-slate-700 mb-1">End Date</div>
                <input type="date" className="input" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </label>
            </div>

            <label className="block">
              <div className="text-sm font-bold text-slate-700 mb-1">Reason</div>
              <textarea className="textarea min-h-[96px]" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Explain why you need leave" />
            </label>

            <button className="btn-primary" disabled={submitting}>
              {submitting ? <LoadingSpinner label="Submitting..." /> : "Submit Leave"}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-extrabold">Recent Leaves</div>
                <div className="text-sm text-slate-500">Latest status updates.</div>
              </div>
            </div>
            <div className="mt-4 overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-500">
                    <th className="py-2 pr-3">Leave ID</th>
                    <th className="py-2 pr-3">Dates</th>
                    <th className="py-2 pr-3">Days</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Admin Response</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeaves.length ? (
                    recentLeaves.map((l) => (
                      <tr key={l._id} className="border-t border-slate-100 hover:bg-slate-50 transition">
                        <td className="py-2 pr-3 font-mono text-xs">{l._id.slice(-6).toUpperCase()}</td>
                        <td className="py-2 pr-3">
                          {fmtDate(l.startDate)} → {fmtDate(l.endDate)}
                        </td>
                        <td className="py-2 pr-3 font-bold">{l.days}</td>
                        <td className="py-2 pr-3">
                          <StatusBadge status={l.status} />
                        </td>
                        <td className="py-2 text-slate-600">{clip(l.adminResponse || "—", 40)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-5 text-center text-slate-500">
                        No leave applications yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card p-5">
            <div className="text-lg font-extrabold">Notice Board</div>
            <div className="text-sm text-slate-500">Latest announcements.</div>
            <div className="mt-4 space-y-3">
              {recentNotices.length ? (
                recentNotices.map((n) => (
                  <div key={n._id} className="rounded-2xl border border-slate-100 p-4 hover:shadow-soft transition">
                    <div className="font-bold text-slate-900">{n.title}</div>
                    <div className="text-sm text-slate-600 mt-1">{clip(n.description, 110)}</div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-slate-500">No notices yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

