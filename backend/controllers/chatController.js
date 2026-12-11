import Student from "../models/Student.js";
import Attendance from "../models/Attendance.js";
import Mark from "../models/Mark.js";
import Notice from "../models/Notice.js";

const has = (text, words) => words.some((w) => text.includes(w));

export const chat = async (req, res) => {
  try {
    const text = (req.body.message || "").toLowerCase().trim();
    if (!text) return res.status(400).json({ success: false, message: "message is required" });

    const role = req.user.role;
    let reply = "";

    if (has(text, ["notice", "announce", "news"])) {
      const notices = await Notice.find().sort("-createdAt").limit(3);
      reply = notices.length
        ? "Latest notices:\n" + notices.map((n) => "- " + n.title + ": " + n.message).join("\n")
        : "There are no notices right now.";
    } else if (role !== "student") {
      if (has(text, ["student", "how many"])) {
        const count = await Student.countDocuments();
        reply = "There are " + count + " students registered.";
      } else if (has(text, ["hello", "hi", "hey"])) {
        reply = "Hello " + req.user.name + "! Ask me about notices or the number of students.";
      } else {
        reply = "I can answer questions about notices and the number of students. Try: 'any notices?' or 'how many students?'";
      }
    } else {
      const student = await Student.findOne({ user: req.user._id });
      if (!student) {
        reply = "I cannot find your student profile. Please ask the admin to add you.";
      } else {
        const records = await Attendance.find({ student: student._id });
        const marks = await Mark.find({ student: student._id });
        const present = records.filter((r) => r.status === "present").length;
        const attendance = records.length ? Math.round((present / records.length) * 100) : null;
        const obtained = marks.reduce((a, m) => a + m.obtained, 0);
        const max = marks.reduce((a, m) => a + m.max, 0);
        const avg = max ? Math.round((obtained / max) * 100) : null;

        if (has(text, ["attendance", "present", "absent", "class"])) {
          reply = attendance === null
            ? "No attendance has been recorded for you yet."
            : "Your attendance is " + attendance + "% (" + present + " present out of " + records.length + " days)." +
              (attendance < 75 ? " This is below 75%, so try not to miss more classes." : " Good, keep it up.");
        } else if (has(text, ["mark", "score", "grade", "result", "exam"])) {
          reply = marks.length
            ? "Your marks:\n" + marks.map((m) => "- " + m.subject + " (" + m.exam + "): " + m.obtained + "/" + m.max).join("\n") + "\nAverage: " + avg + "%"
            : "No marks have been entered for you yet.";
        } else if (has(text, ["risk", "fail", "danger", "improve", "advice", "tip", "help me"])) {
          const tips = [];
          if (attendance !== null && attendance < 75) tips.push("Raise your attendance above 75%.");
          if (avg !== null && avg < 50) tips.push("Your average marks are low. Ask your faculty for extra help and revise weak subjects.");
          if (attendance === null && avg === null) tips.push("There is no data yet, so I cannot judge your risk.");
          if (tips.length === 0) tips.push("You are doing well. Keep your attendance and marks steady.");
          reply = "Advice for you:\n" + tips.map((t) => "- " + t).join("\n");
        } else if (has(text, ["hello", "hi", "hey"])) {
          reply = "Hello " + req.user.name + "! Ask me about your attendance, marks, risk or notices.";
        } else {
          reply = "I can help with: attendance, marks, risk advice and notices. Try: 'what is my attendance?'";
        }
      }
    }

    res.json({ success: true, reply });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
