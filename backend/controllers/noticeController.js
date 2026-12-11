import Notice from "../models/Notice.js";

export const listNotices = async (req, res) => {
  const notices = await Notice.find().sort("-createdAt").limit(20);
  res.json({ success: true, notices });
};

export const createNotice = async (req, res) => {
  try {
    const { title, message } = req.body;
    if (!title || !message) {
      return res.status(400).json({ success: false, message: "title and message are required" });
    }
    const notice = await Notice.create({ title, message, postedBy: req.user.name });
    res.status(201).json({ success: true, notice });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const deleteNotice = async (req, res) => {
  await Notice.findByIdAndDelete(req.params.id);
  res.json({ success: true });
};
