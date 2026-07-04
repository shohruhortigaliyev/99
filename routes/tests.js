const express = require("express");
const Test = require("../server/models/Test");
const { auth, requireRole } = require("../server/middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const filter = req.query.category ? { category: req.query.category } : {};
    const tests = await Test.find(filter)
      .populate("category")
      .sort({ createdAt: -1 });
    res.json({ success: true, tests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const test = await Test.findById(req.params.id).populate("category");
    if (!test)
      return res
        .status(404)
        .json({ success: false, message: "Test not found" });
    res.json({ success: true, test });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/", auth, requireRole(["admin"]), async (req, res) => {
  try {
    const test = await Test.create(req.body);
    res.status(201).json({ success: true, test });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
