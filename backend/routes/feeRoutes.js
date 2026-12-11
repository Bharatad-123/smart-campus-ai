import express from "express";
import { protect, authorize } from "../middleware/auth.js";
import { addFee, listFees, payFee, myFees } from "../controllers/feeController.js";

const router = express.Router();
router.use(protect);

router.post("/fees", authorize("admin"), addFee);
router.get("/fees", authorize("admin"), listFees);
router.put("/fees/:id/pay", authorize("admin"), payFee);
router.get("/my/fees", authorize("student"), myFees);

export default router;
