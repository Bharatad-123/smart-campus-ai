import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    semesters: { type: Number, default: 4 },
  },
  { timestamps: true }
);

export default mongoose.model("Course", courseSchema);
