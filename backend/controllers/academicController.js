import Attendance from "../models/Attendance.js";
import Mark from "../models/Mark.js";
import Student from "../models/Student.js";

export const saveAttendance = async (req, res) => {
  try {
    const { date, records } = req.body;
    if (!date || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, message: "date and records are required" });
    }
    await Attendance.bulkWrite(
      records.map((r) => ({
        updateOne: {
          filter: { student: r.student, date },
          update: { $set: { status: r.status } },
          upsert: true,
        },
      }))
    );
    res.json({ success: true, message: "Attendance saved" });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const addMark = async (req, res) => {
  try {
    const mark = await Mark.create(req.body);
    res.status(201).json({ success: true, mark });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const myAttendance = async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: "Student profile not found" });
  const records = await Attendance.find({ student: student._id }).sort("-date");
  const present = records.filter((r) => r.status === "present").length;
  const percentage = records.length ? Math.round((present / records.length) * 100) : 0;
  res.json({ success: true, total: records.length, present, percentage, records });
};

export const myMarks = async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: "Student profile not found" });
  const marks = await Mark.find({ student: student._id }).sort("-createdAt");
  res.json({ success: true, marks });
};
