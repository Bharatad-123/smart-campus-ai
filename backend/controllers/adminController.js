import Course from "../models/Course.js";
import Student from "../models/Student.js";
import User from "../models/User.js";

export const createCourse = async (req, res) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json({ success: true, course });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const listCourses = async (req, res) => {
  const courses = await Course.find().sort("name");
  res.json({ success: true, courses });
};

export const createStudent = async (req, res) => {
  try {
    const { name, email, password, rollNo, course, semester } = req.body;
    if (!name || !email || !password || !rollNo || !course) {
      return res.status(400).json({ success: false, message: "name, email, password, rollNo and course are required" });
    }
    if (await User.findOne({ email })) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }
    const user = await User.create({ name, email, password, role: "student" });
    try {
      const student = await Student.create({ user: user._id, rollNo, course, semester });
      res.status(201).json({ success: true, student });
    } catch (err) {
      await User.findByIdAndDelete(user._id);
      res.status(400).json({ success: false, message: err.message });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const listStudents = async (req, res) => {
  const students = await Student.find().populate("user", "name email").populate("course", "name code");
  res.json({ success: true, students });
};
