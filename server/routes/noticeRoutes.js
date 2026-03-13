const router = require("express").Router();
const { authRequired, requireRole } = require("../middleware/auth");
const { createNotice, getAllNotices, editNotice, deleteNotice } = require("../controllers/noticeController");

router.post("/create", authRequired, requireRole("Admin"), createNotice);
router.put("/edit", authRequired, requireRole("Admin"), editNotice);
router.get("/all", authRequired, getAllNotices); // both roles can read
router.delete("/delete", authRequired, requireRole("Admin"), deleteNotice);

module.exports = router;

