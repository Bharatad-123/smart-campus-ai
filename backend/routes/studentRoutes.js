import express from "express";
import { protect } from "../middleware/auth.js";
import { getStudents, createStudent, updateStudent, deleteStudent } from "../controllers/studentController.js";

const router = express.Router();

router.use(protect);
router.route("/").get(getStudents).post(createStudent);
router.route("/:id").put(updateStudent).delete(deleteStudent);

export default router;
