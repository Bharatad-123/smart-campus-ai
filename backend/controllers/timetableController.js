import Timetable from "../models/Timetable.js";

export const listSlots = async (req, res) => {
  const slots = await Timetable.find().sort("startTime");
  res.json({ success: true, slots });
};

export const addSlot = async (req, res) => {
  try {
    const slot = await Timetable.create(req.body);
    res.status(201).json({ success: true, slot });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const deleteSlot = async (req, res) => {
  await Timetable.findByIdAndDelete(req.params.id);
  res.json({ success: true });
};
