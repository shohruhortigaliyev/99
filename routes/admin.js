const express = require("express");
const User = require("../server/models/User");
const Category = require("../server/models/Category");
const Test = require("../server/models/Test");
const Result = require("../server/models/Result");
const Video = require("../server/models/Video");
const { auth, requireRole } = require("../server/middleware/auth");

const router = express.Router();

router.get("/stats", auth, requireRole(["admin"]), async (req, res) => {
  try {
    const [users, categories, tests, videos, results] = await Promise.all([
      User.countDocuments(),
      Category.countDocuments(),
      Test.countDocuments(),
      Video.countDocuments(),
      Result.countDocuments(),
    ]);

    const passed = await Result.countDocuments({ passed: true });
    const average = await Result.aggregate([
      { $group: { _id: null, averageScore: { $avg: "$percentage" } } },
    ]);

    res.json({
      success: true,
      stats: {
        users,
        categories,
        tests,
        videos,
        finishedTests: results,
        passed,
        averageScore: average[0]?.averageScore || 0,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/users", auth, requireRole(["admin"]), async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.patch(
  "/users/:id/status",
  auth,
  requireRole(["admin"]),
  async (req, res) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user)
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      user.status = req.body.status || "active";
      await user.save();
      res.json({ success: true, user });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

module.exports = router;
