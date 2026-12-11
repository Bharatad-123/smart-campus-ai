import mongoose from "mongoose";

const feeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 1 },
    paid: { type: Number, default: 0, min: 0 },
    dueDate: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Fee", feeSchema);
