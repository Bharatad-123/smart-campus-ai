import mongoose from "mongoose";

const timetableSchema = new mongoose.Schema(
  {
    day: { type: String, required: true, enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    subject: { type: String, required: true, trim: true },
    faculty: { type: String, default: "", trim: true },
    room: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

export default mongoose.model("Timetable", timetableSchema);
