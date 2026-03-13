const router = require("express").Router();
const { authRequired, requireRole } = require("../middleware/auth");
const { applyLeave, getStudentLeaves, getAllLeaves, approveLeave, rejectLeave } = require("../controllers/leaveController");

router.post("/apply", authRequired, requireRole("Student"), applyLeave);
router.get("/student", authRequired, requireRole("Student"), getStudentLeaves);

router.get("/all", authRequired, requireRole("Admin"), getAllLeaves);
router.put("/approve", authRequired, requireRole("Admin"), approveLeave);
router.put("/reject", authRequired, requireRole("Admin"), rejectLeave);

module.exports = router;

