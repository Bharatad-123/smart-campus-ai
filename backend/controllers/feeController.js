import Fee from "../models/Fee.js";
import Student from "../models/Student.js";

export const addFee = async (req, res) => {
  try {
    const fee = await Fee.create(req.body);
    res.status(201).json({ success: true, fee });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const listFees = async (req, res) => {
  const fees = await Fee.find().sort("-createdAt").populate({ path: "student", populate: { path: "user", select: "name" } });
  res.json({ success: true, fees });
};

export const payFee = async (req, res) => {
  try {
    const fee = await Fee.findById(req.params.id);
    if (!fee) return res.status(404).json({ success: false, message: "Fee not found" });
    const add = Number(req.body.amount);
    if (!add || add <= 0) return res.status(400).json({ success: false, message: "Enter a valid amount" });
    fee.paid = Math.min(fee.amount, fee.paid + add);
    await fee.save();
    res.json({ success: true, fee });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const myFees = async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: "Student profile not found" });
  const fees = await Fee.find({ student: student._id }).sort("-createdAt");
  res.json({ success: true, fees });
};
