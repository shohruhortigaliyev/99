const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../server/models/User");
const { auth, requireRole } = require("../server/middleware/auth");

const router = express.Router();

const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || "dev-secret",
    { expiresIn: "7d" },
  );

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Username and password are required" });
  }

  try {
    const user = await User.findOne({ username });
    if (!user || user.status === "blocked") {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const isValid = await user.comparePassword(password);
    if (!isValid) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    user.loginHistory.push({ date: new Date(), ip: req.ip });
    await user.save();

    const token = signToken(user);
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });

    return res.json({
      success: true,
      user: { ...user.toObject(), password: undefined },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/register", auth, requireRole(["admin"]), async (req, res) => {
  const {
    username,
    password,
    fullName,
    email,
    role = "student",
    category,
  } = req.body;
  if (!username || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Username and password are required" });
  }

  try {
    const exists = await User.findOne({ username });
    if (exists) {
      return res
        .status(409)
        .json({ success: false, message: "User already exists" });
    }

    const user = await User.create({
      username,
      password,
      fullName,
      email,
      role,
      category,
      createdBy: req.user._id,
    });
    return res.status(201).json({
      success: true,
      user: { ...user.toObject(), password: undefined },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/me", auth, async (req, res) => {
  res.json({ success: true, user: req.user });
});

router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ success: true, message: "Logged out" });
});

router.patch("/change-password", auth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  try {
    const user = await User.findById(req.user._id);
    const isValid = await user.comparePassword(currentPassword);
    if (!isValid)
      return res
        .status(400)
        .json({ success: false, message: "Current password is incorrect" });
    user.password = newPassword;
    await user.save();
    return res.json({ success: true, message: "Password changed" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
