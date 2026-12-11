import Student from "../models/Student.js";
import Attendance from "../models/Attendance.js";
import Mark from "../models/Mark.js";

// Risk score from attendance and marks (weights: 50% attendance, 50% marks).
const predict = (attendance, avgMarks) => {
  const score = 0.5 * attendance + 0.5 * avgMarks;
  const probability = Math.min(1, Math.max(0, (80 - score) / 50));
  let risk = "Low";
  if (probability >= 0.66) risk = "High";
  else if (probability >= 0.33) risk = "Medium";

  const advice = [];
  if (attendance < 75) advice.push("Attendance is below 75%. Attend more classes.");
  if (avgMarks < 50) advice.push("Average marks are low. Ask faculty for extra help.");
  if (advice.length === 0) advice.push("Keep up the good work.");

  return { risk, probability: Math.round(probability * 100) / 100, advice };
};

export const myRisk = async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: "Student profile not found" });

  const records = await Attendance.find({ student: student._id });
  const marks = await Mark.find({ student: student._id });
  if (records.length === 0 && marks.length === 0) {
    return res.json({ success: true, risk: "Unknown", advice: ["No attendance or marks yet."] });
  }

  const present = records.filter((r) => r.status === "present").length;
  const attendance = records.length ? (present / records.length) * 100 : 100;
  const obtained = marks.reduce((a, m) => a + m.obtained, 0);
  const max = marks.reduce((a, m) => a + m.max, 0);
  const avgMarks = max ? (obtained / max) * 100 : 100;

  res.json({
    success: true,
    attendance: Math.round(attendance),
    avg_marks: Math.round(avgMarks),
    ...predict(attendance, avgMarks),
  });
};
