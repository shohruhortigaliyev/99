const express = require("express");
const Result = require("../server/models/Result");
const Test = require("../server/models/Test");
const { auth, requireRole } = require("../server/middleware/auth");

const router = express.Router();

router.post("/", auth, requireRole(["student"]), async (req, res) => {
  try {
    const {
      test,
      score,
      correctAnswers,
      wrongAnswers,
      skipped,
      percentage,
      timeSpent,
      passed,
      answers,
    } = req.body;
    const result = await Result.create({
      user: req.user._id,
      test,
      score,
      correctAnswers,
      wrongAnswers,
      skipped,
      percentage,
      timeSpent,
      passed,
      answers,
    });
    res.status(201).json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/my", auth, requireRole(["student"]), async (req, res) => {
  try {
    const results = await Result.find({ user: req.user._id })
      .populate("test")
      .sort({ completedAt: -1 });
    res.json({ success: true, results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/all", auth, requireRole(["admin"]), async (req, res) => {
  try {
    const results = await Result.find()
      .populate("user test")
      .sort({ completedAt: -1 });
    res.json({ success: true, results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/leaderboard", async (req, res) => {
  try {
    const results = await Result.find().populate("user");
    const leaderboard = results
      .map((item) => ({
        ...item.toObject(),
        userName: item.user?.fullName || item.user?.username,
      }))
      .sort((a, b) => b.percentage - a.percentage);
    res.json({ success: true, leaderboard });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
