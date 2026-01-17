import mongoose from "mongoose";

const scoreSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  subject: { type: String, required: true },   // e.g. "Sets"
  difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true },
  score: { type: Number, required: true }
}, { timestamps: true });

export default mongoose.model("Score", scoreSchema);
