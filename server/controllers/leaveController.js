const Leave = require("../models/Leave");
const User = require("../models/User");
const { daysBetweenInclusiveUtc, splitRangeByMonthUtc, clampRangeOverlapDaysUtc, startOfMonthUtc, endOfMonthUtc } = require("../utils/date");

const MONTHLY_LIMIT_DAYS = 6;

async function applyLeave(req, res) {
  const { leaveType, startDate, endDate, reason } = req.body || {};
  if (!leaveType || !startDate || !endDate || !reason) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return res.status(400).json({ message: "Invalid dates" });
  }
  if (end < start) return res.status(400).json({ message: "End date must be after start date" });

  const days = daysBetweenInclusiveUtc(start, end);
  if (days < 1) return res.status(400).json({ message: "Invalid number of days" });

  const user = await User.findById(req.user.id);
  if (!user || user.role !== "Student") return res.status(403).json({ message: "Forbidden" });

  // Monthly leave limit validation (max 6 days per calendar month).
  const requestedMonths = splitRangeByMonthUtc(start, end);
  for (const chunk of requestedMonths) {
    const monthStart = startOfMonthUtc(chunk.monthStart);
    const monthEnd = endOfMonthUtc(chunk.monthStart);
    const existing = await Leave.find({
      student: user._id,
      status: { $ne: "Rejected" },
      startDate: { $lte: monthEnd },
      endDate: { $gte: monthStart },
    }).select("startDate endDate");

    const used = existing.reduce((sum, l) => sum + clampRangeOverlapDaysUtc(l.startDate, l.endDate, monthStart, monthEnd), 0);
    if (used + chunk.days > MONTHLY_LIMIT_DAYS) {
      return res.status(400).json({ message: "Monthly Leave Limit Reached" });
    }
  }

  const leave = await Leave.create({
    student: user._id,
    studentId: user.studentId,
    studentName: user.name,
    department: user.department,
    leaveType,
    startDate: start,
    endDate: end,
    days,
    reason,
    status: "Pending",
    adminResponse: "",
  });

  return res.status(201).json({ leave });
}

async function getStudentLeaves(req, res) {
  const leaves = await Leave.find({ student: req.user.id }).sort({ createdAt: -1 });
  return res.json({ leaves });
}

async function getAllLeaves(req, res) {
  const leaves = await Leave.find({}).sort({ createdAt: -1 });
  return res.json({ leaves });
}

async function approveLeave(req, res) {
  const { leaveId, adminResponse = "" } = req.body || {};
  if (!leaveId) return res.status(400).json({ message: "leaveId is required" });

  const leave = await Leave.findByIdAndUpdate(
    leaveId,
    { status: "Approved", adminResponse: String(adminResponse || "").trim() },
    { new: true }
  );
  if (!leave) return res.status(404).json({ message: "Leave not found" });
  return res.json({ leave });
}

async function rejectLeave(req, res) {
  const { leaveId, adminResponse = "" } = req.body || {};
  if (!leaveId) return res.status(400).json({ message: "leaveId is required" });

  const leave = await Leave.findByIdAndUpdate(
    leaveId,
    { status: "Rejected", adminResponse: String(adminResponse || "").trim() },
    { new: true }
  );
  if (!leave) return res.status(404).json({ message: "Leave not found" });
  return res.json({ leave });
}

module.exports = { applyLeave, getStudentLeaves, getAllLeaves, approveLeave, rejectLeave, MONTHLY_LIMIT_DAYS };

