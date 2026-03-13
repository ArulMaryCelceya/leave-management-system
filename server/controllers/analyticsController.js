const User = require("../models/User");
const Leave = require("../models/Leave");

async function getOverview(req, res) {
  const [totalStudents, totalLeaveRequests, approvedLeaves, rejectedLeaves, pendingLeaves] = await Promise.all([
    User.countDocuments({ role: "Student" }),
    Leave.countDocuments({}),
    Leave.countDocuments({ status: "Approved" }),
    Leave.countDocuments({ status: "Rejected" }),
    Leave.countDocuments({ status: "Pending" }),
  ]);

  return res.json({
    cards: { totalStudents, totalLeaveRequests, approvedLeaves, rejectedLeaves, pendingLeaves },
  });
}

async function getMonthlyLeaveAnalytics(req, res) {
  const months = Number(req.query.months || 6);
  const safeMonths = Number.isFinite(months) ? Math.min(Math.max(months, 1), 24) : 6;

  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (safeMonths - 1), 1, 0, 0, 0, 0));

  // Group by YYYY-MM and status
  const data = await Leave.aggregate([
    { $match: { createdAt: { $gte: start } } },
    {
      $group: {
        _id: {
          month: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          status: "$status",
        },
        count: { $sum: 1 },
        days: { $sum: "$days" },
      },
    },
    { $sort: { "_id.month": 1 } },
  ]);

  const byMonth = new Map();
  for (const row of data) {
    const key = row._id.month;
    if (!byMonth.has(key)) {
      byMonth.set(key, { month: key, Approved: 0, Rejected: 0, Pending: 0, totalRequests: 0, totalDays: 0 });
    }
    const item = byMonth.get(key);
    item[row._id.status] = row.count;
    item.totalRequests += row.count;
    item.totalDays += row.days;
  }

  return res.json({ months: Array.from(byMonth.values()) });
}

module.exports = { getOverview, getMonthlyLeaveAnalytics };

