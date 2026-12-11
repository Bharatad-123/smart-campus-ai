import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import timetableRoutes from "./routes/timetableRoutes.js";
import feeRoutes from "./routes/feeRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import noticeRoutes from "./routes/noticeRoutes.js";
import academicRoutes from "./routes/academicRoutes.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "SmartCampus API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api", adminRoutes);
app.use("/api", analyticsRoutes);
app.use("/api", timetableRoutes);
app.use("/api", feeRoutes);
app.use("/api", chatRoutes);
app.use("/api", noticeRoutes);
app.use("/api", academicRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});






