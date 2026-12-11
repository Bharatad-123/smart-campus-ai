import express from "express";
import { protect } from "../middleware/auth.js";
import { getFaculty, createFaculty, updateFaculty, deleteFaculty } from "../controllers/facultyController.js";

const router = express.Router();

router.use(protect);
router.route("/").get(getFaculty).post(createFaculty);
router.route("/:id").put(updateFaculty).delete(deleteFaculty);

export default router;
