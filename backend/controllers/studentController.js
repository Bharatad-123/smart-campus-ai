import Student from "../models/Student.js";

export const getStudents = async (req, res) => {
  const students = await Student.find().sort({ createdAt: -1 });
  res.json({ success: true, students });
};

export const createStudent = async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json({ success: true, student });
  } catch (err) {
    res.status(400).json({ success: false, message: err.code === 11000 ? "Roll number already exists" : err.message });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!student) return res.status(404).json({ success: false, message: "Student not found" });
    res.json({ success: true, student });
  } catch (err) {
    res.status(400).json({ success: false, message: err.code === 11000 ? "Roll number already exists" : err.message });
  }
};

export const deleteStudent = async (req, res) => {
  await Student.findByIdAndDelete(req.params.id);
  res.json({ success: true });
};
