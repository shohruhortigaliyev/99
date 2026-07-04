const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["single", "multiple", "truefalse", "text"],
    default: "single",
  },
  prompt: { type: String, required: true },
  options: [{ type: String }],
  correctAnswer: { type: mongoose.Schema.Types.Mixed },
  explanation: { type: String, default: "" },
  image: { type: String, default: "" },
});

const testSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    emoji: { type: String, default: "🧠" },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Medium",
    },
    timeLimit: { type: Number, default: 30 },
    passingScore: { type: Number, default: 70 },
    questions: [questionSchema],
    image: { type: String, default: "" },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Test", testSchema);
