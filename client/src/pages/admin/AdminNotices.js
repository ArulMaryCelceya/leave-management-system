import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import Modal from "../../components/Modal";

export default function AdminNotices() {
  const [loading, setLoading] = useState(true);
  const [notices, setNotices] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const [edit, setEdit] = useState({ open: false, id: "", title: "", description: "" });
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: "", title: "" });

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/api/notice/all");
      setNotices(data.notices || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load notices");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createNotice(e) {
    e.preventDefault();
    if (!title || !description) {
      toast.error("Please fill title and description");
      return;
    }
    setSaving(true);
    try {
      await api.post("/api/notice/create", { title, description });
      toast.success("Notice created");
      setTitle("");
      setDescription("");
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Create failed");
    } finally {
      setSaving(false);
    }
  }

  async function saveEdit() {
    setSaving(true);
    try {
      await api.put("/api/notice/edit", { noticeId: edit.id, title: edit.title, description: edit.description });
      toast.success("Notice updated");
      setEdit({ open: false, id: "", title: "", description: "" });
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  }

  async function deleteNotice() {
    setSaving(true);
    try {
      await api.delete("/api/notice/delete", { data: { noticeId: confirmDelete.id } });
      toast.success("Notice deleted");
      setConfirmDelete({ open: false, id: "", title: "" });
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Delete failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="text-lg font-extrabold">Notice Board Management</div>
        <div className="text-sm text-slate-500">Create, edit, or delete notices shown to all students.</div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-1">
          <div className="text-md font-extrabold">Create Notice</div>
          <form className="mt-4 space-y-3" onSubmit={createNotice}>
            <label className="block">
              <div className="text-sm font-bold text-slate-700 mb-1">Title</div>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder='e.g. "Mid semester exams start Monday"' />
            </label>
            <label className="block">
              <div className="text-sm font-bold text-slate-700 mb-1">Description</div>
              <textarea className="textarea min-h-[120px]" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Write full notice details..." />
            </label>
            <button className="btn-primary w-full" disabled={saving}>
              {saving ? <LoadingSpinner label="Saving..." /> : "Publish Notice"}
            </button>
          </form>
        </div>

        <div className="card p-5 lg:col-span-2">
          <div className="text-md font-extrabold">All Notices</div>
          <div className="mt-4">
            {loading ? (
              <LoadingSpinner label="Loading notices..." />
            ) : notices.length ? (
              <div className="space-y-3">
                {notices.map((n) => (
                  <div key={n._id} className="rounded-2xl border border-slate-100 p-4 hover:shadow-soft transition">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-extrabold text-slate-900">{n.title}</div>
                        <div className="mt-2 text-sm text-slate-700 whitespace-pre-wrap">{n.description}</div>
                        <div className="mt-3 text-xs text-slate-500">{new Date(n.createdAt).toLocaleString()}</div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button className="btn-ghost" onClick={() => setEdit({ open: true, id: n._id, title: n.title, description: n.description })}>
                          Edit
                        </button>
                        <button className="btn-ghost border-rose-200 text-rose-700 hover:bg-rose-50" onClick={() => setConfirmDelete({ open: true, id: n._id, title: n.title })}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-slate-500">No notices yet.</div>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={edit.open}
        title="Edit Notice"
        onClose={() => setEdit({ open: false, id: "", title: "", description: "" })}
        footer={
          <div className="flex justify-end gap-2">
            <button className="btn-ghost" onClick={() => setEdit({ open: false, id: "", title: "", description: "" })} disabled={saving}>
              Cancel
            </button>
            <button className="btn-primary" onClick={saveEdit} disabled={saving || !edit.title || !edit.description}>
              {saving ? <LoadingSpinner label="Saving..." /> : "Save changes"}
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <label className="block">
            <div className="text-sm font-bold text-slate-700 mb-1">Title</div>
            <input className="input" value={edit.title} onChange={(e) => setEdit((p) => ({ ...p, title: e.target.value }))} />
          </label>
          <label className="block">
            <div className="text-sm font-bold text-slate-700 mb-1">Description</div>
            <textarea className="textarea min-h-[140px]" value={edit.description} onChange={(e) => setEdit((p) => ({ ...p, description: e.target.value }))} />
          </label>
        </div>
      </Modal>

      <Modal
        open={confirmDelete.open}
        title="Delete notice?"
        onClose={() => setConfirmDelete({ open: false, id: "", title: "" })}
        footer={
          <div className="flex justify-end gap-2">
            <button className="btn-ghost" onClick={() => setConfirmDelete({ open: false, id: "", title: "" })} disabled={saving}>
              Cancel
            </button>
            <button className="btn-ghost border-rose-200 text-rose-700 hover:bg-rose-50" onClick={deleteNotice} disabled={saving}>
              {saving ? <LoadingSpinner label="Deleting..." /> : "Delete"}
            </button>
          </div>
        }
      >
        <div className="text-sm text-slate-700">
          This will permanently delete <span className="font-bold">{confirmDelete.title}</span>.
        </div>
      </Modal>
    </div>
  );
}

