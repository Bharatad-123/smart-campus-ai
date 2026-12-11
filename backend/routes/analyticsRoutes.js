import express from "express";
import { protect, authorize } from "../middleware/auth.js";
import { overview } from "../controllers/analyticsController.js";

const router = express.Router();
router.get("/analytics/overview", protect, authorize("admin", "faculty"), overview);

export default router;
