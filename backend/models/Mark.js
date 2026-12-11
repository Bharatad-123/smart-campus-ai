import mongoose from "mongoose";

const markSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    subject: { type: String, required: true, trim: true },
    exam: { type: String, required: true, trim: true },
    obtained: { type: Number, required: true, min: 0 },
    max: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

export default mongoose.model("Mark", markSchema);
