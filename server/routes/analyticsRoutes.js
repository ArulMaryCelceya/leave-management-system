const router = require("express").Router();
const { authRequired, requireRole } = require("../middleware/auth");
const { getOverview, getMonthlyLeaveAnalytics } = require("../controllers/analyticsController");

router.get("/overview", authRequired, requireRole("Admin"), getOverview);
router.get("/monthly", authRequired, requireRole("Admin"), getMonthlyLeaveAnalytics);

module.exports = router;

