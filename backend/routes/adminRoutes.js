import express from "express";
import { protect, authorize } from "../middleware/auth.js";
import { createCourse, listCourses, createStudent, listStudents } from "../controllers/adminController.js";

const router = express.Router();
router.use(protect);

router.get("/courses", authorize("admin", "faculty"), listCourses);
router.post("/courses", authorize("admin"), createCourse);
router.get("/students", authorize("admin", "faculty"), listStudents);
router.post("/students", authorize("admin"), createStudent);

export default router;
