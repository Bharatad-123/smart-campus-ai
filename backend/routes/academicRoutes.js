import express from "express";
import { protect, authorize } from "../middleware/auth.js";
import { myRisk } from "../controllers/riskController.js";
import { saveAttendance, addMark, myAttendance, myMarks } from "../controllers/academicController.js";

const router = express.Router();
router.use(protect);

router.post("/attendance", authorize("faculty", "admin"), saveAttendance);
router.post("/marks", authorize("faculty", "admin"), addMark);
router.get("/my/attendance", authorize("student"), myAttendance);
router.get("/my/marks", authorize("student"), myMarks);
router.get("/my/risk", authorize("student"), myRisk);

export default router;

