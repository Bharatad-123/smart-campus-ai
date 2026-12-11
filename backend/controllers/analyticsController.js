import Student from "../models/Student.js";
import Attendance from "../models/Attendance.js";
import Mark from "../models/Mark.js";

export const overview = async (req, res) => {
  try {
    const students = await Student.find().populate("user", "name");
    const attendance = await Attendance.find();
    const marks = await Mark.find();

    const rows = students.map((s) => {
      const id = String(s._id);
      const recs = attendance.filter((a) => String(a.student) === id);
      const present = recs.filter((a) => a.status === "present").length;
      const ms = marks.filter((m) => String(m.student) === id);
      const obtained = ms.reduce((a, m) => a + m.obtained, 0);
      const max = ms.reduce((a, m) => a + m.max, 0);
      const att = recs.length ? Math.round((present / recs.length) * 100) : null;
      const avg = max ? Math.round((obtained / max) * 100) : null;
      const atRisk = (att !== null && att < 75) || (avg !== null && avg < 50);
      return { name: s.user?.name || s.rollNo, rollNo: s.rollNo, attendance: att, avgMarks: avg, atRisk };
    });

    res.json({
      success: true,
      totalStudents: rows.length,
      atRisk: rows.filter((r) => r.atRisk).length,
      students: rows,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
