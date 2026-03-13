import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";

export default function StudentNotices() {
  const [loading, setLoading] = useState(true);
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/api/notice/all");
        setNotices(data.notices || []);
      } catch (err) {
        toast.error(err?.response?.data?.message || "Failed to load notices");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="card p-5">
      <div>
        <div className="text-lg font-extrabold">Notice Board</div>
        <div className="text-sm text-slate-500">All college announcements.</div>
      </div>

      <div className="mt-4">
        {loading ? (
          <LoadingSpinner label="Loading notices..." />
        ) : notices.length ? (
          <div className="grid md:grid-cols-2 gap-4">
            {notices.map((n) => (
              <div key={n._id} className="rounded-2xl border border-slate-100 p-5 hover:shadow-soft transition">
                <div className="font-extrabold text-slate-900">{n.title}</div>
                <div className="mt-2 text-sm text-slate-700 whitespace-pre-wrap">{n.description}</div>
                <div className="mt-3 text-xs text-slate-500">{new Date(n.createdAt).toLocaleString()}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm text-slate-500">No notices posted yet.</div>
        )}
      </div>
    </div>
  );
}

