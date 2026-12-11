import express from "express";
import { protect, authorize } from "../middleware/auth.js";
import { listSlots, addSlot, deleteSlot } from "../controllers/timetableController.js";

const router = express.Router();
router.use(protect);

router.get("/timetable", listSlots);
router.post("/timetable", authorize("admin"), addSlot);
router.delete("/timetable/:id", authorize("admin"), deleteSlot);

export default router;
