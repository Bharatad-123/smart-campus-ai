import mongoose from "mongoose";

const facultySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    employeeId: { type: String, required: true, unique: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    department: { type: String, trim: true },
    designation: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model("Faculty", facultySchema);
