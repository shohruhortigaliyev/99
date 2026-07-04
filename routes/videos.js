const express = require("express");
const Video = require("../server/models/Video");
const { auth, requireRole } = require("../server/middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const videos = await Video.find()
      .populate("category")
      .sort({ createdAt: -1 });
    res.json({ success: true, videos });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/", auth, requireRole(["admin"]), async (req, res) => {
  try {
    const video = await Video.create({ ...req.body, uploadedBy: req.user._id });
    res.status(201).json({ success: true, video });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
