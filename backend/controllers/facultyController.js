import Faculty from "../models/Faculty.js";

const dupMsg = (err) => (err.code === 11000 ? "Employee ID already exists" : err.message);

export const getFaculty = async (req, res) => {
  const faculty = await Faculty.find().sort({ createdAt: -1 });
  res.json({ success: true, faculty });
};

export const createFaculty = async (req, res) => {
  try {
    const faculty = await Faculty.create(req.body);
    res.status(201).json({ success: true, faculty });
  } catch (err) {
    res.status(400).json({ success: false, message: dupMsg(err) });
  }
};

export const updateFaculty = async (req, res) => {
  try {
    const faculty = await Faculty.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!faculty) return res.status(404).json({ success: false, message: "Faculty not found" });
    res.json({ success: true, faculty });
  } catch (err) {
    res.status(400).json({ success: false, message: dupMsg(err) });
  }
};

export const deleteFaculty = async (req, res) => {
  await Faculty.findByIdAndDelete(req.params.id);
  res.json({ success: true });
};
