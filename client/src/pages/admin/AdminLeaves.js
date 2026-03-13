import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/StatusBadge";
import Modal from "../../components/Modal";
import { fmtDate, clip } from "../../utils/format";

export default function AdminLeaves() {
  const [loading, setLoading] = useState(true);
  const [leaves, setLeaves] = useState([]);
  const [responseMap, setResponseMap] = useState({});
  const [confirm, setConfirm] = useState({ open: false, type: "", leaveId: "", studentName: "" });
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/api/leave/all");
      setLeaves(data.leaves || []);
      const map = {};
      for (const l of data.leaves || []) map[l._id] = l.adminResponse || "";
      setResponseMap(map);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load leave requests");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const countsByStudent = useMemo(() => {
    const m = new Map();
    for (const l of leaves) {
      const key = l.studentId || l.studentName;
      m.set(key, (m.get(key) || 0) + l.days);
    }
    return m;
  }, [leaves]);

  function openConfirm(type, leave) {
    setConfirm({ open: true, type, leaveId: leave._id, studentName: leave.studentName });
  }

  async function act() {
    if (!confirm.leaveId) return;
    setSaving(true);
    try {
      const adminResponse = responseMap[confirm.leaveId] || "";
      if (confirm.type === "approve") {
        await api.put("/api/leave/approve", { leaveId: confirm.leaveId, adminResponse });
        toast.success("Leave approved");
      } else {
        await api.put("/api/leave/reject", { leaveId: confirm.leaveId, adminResponse });
        toast.success("Leave rejected");
      }
      setConfirm({ open: false, type: "", leaveId: "", studentName: "" });
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Action failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="text-lg font-extrabold">All Leave Applications</div>
        <div className="text-sm text-slate-500">Approve or reject requests, and add a response message.</div>
      </div>

      <div className="card p-5 overflow-auto">
        {loading ? (
          <LoadingSpinner label="Loading leave requests..." />
        ) : (
          <table className="min-w-[1100px] w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="py-2 pr-3">Student Name</th>
                <th className="py-2 pr-3">Student ID</th>
                <th className="py-2 pr-3">Department</th>
                <th className="py-2 pr-3">Leave Dates</th>
                <th className="py-2 pr-3">Days</th>
                <th className="py-2 pr-3">Reason</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Approve</th>
                <th className="py-2 pr-3">Reject</th>
                <th className="py-2">Response</th>
              </tr>
            </thead>
            <tbody>
              {leaves.length ? (
                leaves.map((l) => (
                  <tr key={l._id} className="border-t border-slate-100 hover:bg-slate-50 transition align-top">
                    <td className="py-3 pr-3 font-bold text-slate-900">{l.studentName}</td>
                    <td className="py-3 pr-3 font-mono text-xs">{l.studentId}</td>
                    <td className="py-3 pr-3">{l.department}</td>
                    <td className="py-3 pr-3">
                      {fmtDate(l.startDate)} → {fmtDate(l.endDate)}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="font-extrabold">{l.days}</div>
                      <div className="text-xs text-slate-500">
                        Total by student: {countsByStudent.get(l.studentId) || 0} days
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-slate-700">{clip(l.reason, 70)}</td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={l.status} />
                    </td>
                    <td className="py-3 pr-3">
                      <button className="btn-green px-3 py-2" onClick={() => openConfirm("approve", l)} disabled={l.status === "Approved"}>
                        Approve
                      </button>
                    </td>
                    <td className="py-3 pr-3">
                      <button className="btn-ghost px-3 py-2 border-rose-200 text-rose-700 hover:bg-rose-50" onClick={() => openConfirm("reject", l)} disabled={l.status === "Rejected"}>
                        Reject
                      </button>
                    </td>
                    <td className="py-3">
                      <textarea
                        className="textarea min-h-[68px] w-72"
                        value={responseMap[l._id] || ""}
                        onChange={(e) => setResponseMap((p) => ({ ...p, [l._id]: e.target.value }))}
                        placeholder={l.status === "Approved" ? "Approved - Take care" : l.status === "Rejected" ? "Rejected - Attendance shortage" : "Add a response (optional)"}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} className="py-6 text-center text-slate-500">
                    No leave requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={confirm.open}
        title={confirm.type === "approve" ? "Approve leave request?" : "Reject leave request?"}
        onClose={() => setConfirm({ open: false, type: "", leaveId: "", studentName: "" })}
        footer={
          <div className="flex justify-end gap-2">
            <button className="btn-ghost" onClick={() => setConfirm({ open: false, type: "", leaveId: "", studentName: "" })} disabled={saving}>
              Cancel
            </button>
            <button className={confirm.type === "approve" ? "btn-green" : "btn-primary"} onClick={act} disabled={saving}>
              {saving ? <LoadingSpinner label="Saving..." /> : confirm.type === "approve" ? "Approve" : "Reject"}
            </button>
          </div>
        }
      >
        <div className="text-sm text-slate-700">
          You are about to <span className="font-bold">{confirm.type}</span> this leave request for{" "}
          <span className="font-bold">{confirm.studentName}</span>. This will update the student dashboard immediately.
        </div>
      </Modal>
    </div>
  );
}

