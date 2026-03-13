import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatCard from "../../components/StatCard";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function AdminAnalytics() {
  const [loading, setLoading] = useState(true);
  const [cards, setCards] = useState(null);
  const [monthly, setMonthly] = useState([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [a, m] = await Promise.all([api.get("/api/analytics/overview"), api.get("/api/analytics/monthly?months=6")]);
        setCards(a.data.cards);
        setMonthly(m.data.months || []);
      } catch (err) {
        toast.error(err?.response?.data?.message || "Failed to load analytics");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const chartData = useMemo(() => monthly.map((x) => ({ month: x.month, Approved: x.Approved || 0, Rejected: x.Rejected || 0, Pending: x.Pending || 0 })), [monthly]);

  return (
    <div className="space-y-4">
      <div className="card p-5 bg-gradient-to-br from-white to-brand-green-50 border-brand-green-100">
        <div className="text-xs font-bold uppercase tracking-wide text-slate-500">Admin (HOD) Dashboard</div>
        <div className="mt-1 text-2xl font-extrabold text-slate-900">Analytics Overview</div>
        <div className="mt-1 text-sm text-slate-600">Track leave requests, approvals, and monthly patterns.</div>
      </div>

      {loading ? (
        <div className="card p-6">
          <LoadingSpinner label="Loading analytics..." />
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard title="Total Students" value={cards?.totalStudents ?? 0} />
            <StatCard title="Total Leave Requests" value={cards?.totalLeaveRequests ?? 0} tone="blue" />
            <StatCard title="Approved Leaves" value={cards?.approvedLeaves ?? 0} tone="green" />
            <StatCard title="Rejected Leaves" value={cards?.rejectedLeaves ?? 0} tone="red" />
            <StatCard title="Pending Leaves" value={cards?.pendingLeaves ?? 0} tone="amber" />
          </div>

          <div className="card p-5">
            <div className="flex items-end justify-between gap-3 flex-wrap">
              <div>
                <div className="text-lg font-extrabold">Monthly Leave Analytics</div>
                <div className="text-sm text-slate-500">Requests by status (last 6 months).</div>
              </div>
            </div>

            <div className="mt-4 h-80">
              {chartData.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Approved" fill="#10b981" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="Pending" fill="#f59e0b" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="Rejected" fill="#f43f5e" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-slate-500">No data yet.</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

