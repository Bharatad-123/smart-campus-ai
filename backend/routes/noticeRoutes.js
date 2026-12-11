import express from "express";
import { protect, authorize } from "../middleware/auth.js";
import { listNotices, createNotice, deleteNotice } from "../controllers/noticeController.js";

const router = express.Router();
router.use(protect);

router.get("/notices", listNotices);
router.post("/notices", authorize("admin"), createNotice);
router.delete("/notices/:id", authorize("admin"), deleteNotice);

export default router;
