const Notice = require("../models/Notice");

async function createNotice(req, res) {
  const { title, description } = req.body || {};
  if (!title || !description) return res.status(400).json({ message: "Title and description are required" });
  const notice = await Notice.create({ title, description });
  return res.status(201).json({ notice });
}

async function getAllNotices(req, res) {
  const notices = await Notice.find({}).sort({ createdAt: -1 });
  return res.json({ notices });
}

async function editNotice(req, res) {
  const { noticeId, title, description } = req.body || {};
  if (!noticeId) return res.status(400).json({ message: "noticeId is required" });
  if (!title || !description) return res.status(400).json({ message: "Title and description are required" });
  const notice = await Notice.findByIdAndUpdate(noticeId, { title, description }, { new: true });
  if (!notice) return res.status(404).json({ message: "Notice not found" });
  return res.json({ notice });
}

async function deleteNotice(req, res) {
  const { noticeId } = req.body || {};
  if (!noticeId) return res.status(400).json({ message: "noticeId is required" });
  const deleted = await Notice.findByIdAndDelete(noticeId);
  if (!deleted) return res.status(404).json({ message: "Notice not found" });
  return res.json({ ok: true });
}

module.exports = { createNotice, getAllNotices, editNotice, deleteNotice };

