import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/StatusBadge";
import { fmtDate } from "../../utils/format";

export default function MyLeaves() {
  const [loading, setLoading] = useState(true);
  const [leaves, setLeaves] = useState([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/api/leave/student");
        setLeaves(data.leaves || []);
      } catch (err) {
        toast.error(err?.response?.data?.message || "Failed to load leaves");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="card p-0 overflow-hidden">
      <div className="bg-gradient-to-r from-brand-blue-700 via-brand-blue-600 to-brand-green-600 px-5 py-4 text-white">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="text-lg font-extrabold tracking-tight">Leave history</div>
            <div className="text-xs md:text-sm text-white/80">
              Track every request, its status, and responses from your HOD.
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 overflow-auto">
        {loading ? (
          <LoadingSpinner label="Loading leave history..." />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-600 bg-slate-50 border-b border-slate-200">
                <th className="py-2.5 pr-3 text-xs font-semibold uppercase tracking-wide">Leave ID</th>
                <th className="py-2.5 pr-3 text-xs font-semibold uppercase tracking-wide">Start Date</th>
                <th className="py-2.5 pr-3 text-xs font-semibold uppercase tracking-wide">End Date</th>
                <th className="py-2.5 pr-3 text-xs font-semibold uppercase tracking-wide text-center">Days</th>
                <th className="py-2.5 pr-3 text-xs font-semibold uppercase tracking-wide">Status</th>
                <th className="py-2.5 text-xs font-semibold uppercase tracking-wide">Admin Response</th>
              </tr>
            </thead>
            <tbody>
              {leaves.length ? (
                leaves.map((l, idx) => (
                  <tr
                    key={l._id}
                    className={`border-t border-slate-100 ${
                      idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"
                    } hover:bg-brand-blue-50/60 transition`}
                  >
                    <td className="py-2.5 pr-3 font-mono text-xs text-slate-700">{l._id.slice(-6).toUpperCase()}</td>
                    <td className="py-2.5 pr-3 text-slate-800">{fmtDate(l.startDate)}</td>
                    <td className="py-2.5 pr-3 text-slate-800">{fmtDate(l.endDate)}</td>
                    <td className="py-2.5 pr-3 font-semibold text-center text-slate-900">{l.days}</td>
                    <td className="py-2.5 pr-3">
                      <StatusBadge status={l.status} />
                    </td>
                    <td className="py-2.5 text-slate-700">
                      {l.status === "Approved" && l.adminResponse ? `Approved - ${l.adminResponse}` : null}
                      {l.status === "Rejected" && l.adminResponse ? `Rejected - ${l.adminResponse}` : null}
                      {l.status === "Pending" ? "Pending" : null}
                      {!l.adminResponse && l.status !== "Pending" ? l.status : null}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No leave applications yet. Once you submit a leave request, you’ll see it listed here with its status.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

