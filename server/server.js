const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");
const { createServer } = require("http");
const { Server } = require("socket.io");
const User = require("./models/User");
const Category = require("./models/Category");
const Test = require("./models/Test");
const Video = require("./models/Video");
const authRoutes = require("../routes/auth");
const categoryRoutes = require("../routes/categories");
const testRoutes = require("../routes/tests");
const resultRoutes = require("../routes/results");
const videoRoutes = require("../routes/videos");
const adminRoutes = require("../routes/admin");

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: true, credentials: true },
});

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/tests", testRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/admin", adminRoutes);

app.get("/api/health", (_req, res) =>
  res.json({ success: true, message: "Attestatsiya Plus API is running" }),
);

app.use("/client", express.static(path.join(__dirname, "..", "client")));
app.use("/admin", express.static(path.join(__dirname, "..", "admin")));
app.use("/", express.static(path.join(__dirname, "..")));

io.on("connection", (socket) => {
  socket.emit("welcome", { message: "Realtime updates connected" });
});

const seedData = async () => {
  try {
    const adminExists = await User.findOne({ role: "admin" });
    if (!adminExists) {
      await User.create({
        username: "admin",
        password: "admin123",
        role: "admin",
        fullName: "Super Admin",
        email: "admin@attestatsiya.uz",
      });
    }

    const categories = await Category.countDocuments();
    if (categories === 0) {
      const sampleCategory = await Category.create({
        name: "Pedagogy",
        emoji: "🎓",
        color: "#2563EB",
        description: "Teaching and educational methods",
      });

      await Test.create({
        title: "Pedagogy Starter Quiz",
        description: "Warm-up test for certification prep",
        emoji: "🧠",
        category: sampleCategory._id,
        difficulty: "Medium",
        timeLimit: 30,
        passingScore: 70,
        questions: [
          {
            type: "single",
            prompt: "What is the main purpose of educational assessment?",
            options: [
              "To punish students",
              "To monitor learning progress",
              "To increase stress",
              "To replace teaching",
            ],
            correctAnswer: "To monitor learning progress",
            explanation: "Assessment helps measure and improve learning.",
          },
        ],
      });
    }

    const videos = await Video.countDocuments();
    if (videos === 0) {
      await Video.create({
        title: "Introduction to Certification Strategy",
        description: "A short guide to preparing with confidence",
        type: "video",
        url: "https://www.w3schools.com/html/mov_bbb.mp4",
        thumbnail:
          "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=800&q=80",
      });
    }
  } catch (error) {
    console.error("Seed error:", error.message);
  }
};

const start = async () => {
  const mongoUri =
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/attestatsiya";
  try {
    await mongoose.connect(mongoUri);
    console.log("MongoDB connected");
    await seedData();
    const port = process.env.PORT || 5000;
    httpServer.listen(port, () => {
      console.log(
        `Attestatsiya Plus server running on http://localhost:${port}`,
      );
    });
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
};

start();
module.exports = { app, io };
