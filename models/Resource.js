import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema({
  title: String,
  description: String,
  subject: String,
  type: { type: String, enum: ["document", "video", "link"] },
  url: String,
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  // Payment related fields
  isPremium: { type: Boolean, default: false },
  price: { type: Number, default: 0 }, // Price in INR
  category: String,
  fileSize: String,
  downloads: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  thumbnail: String
}, { timestamps: true });

export default mongoose.model("Resource", resourceSchema);
