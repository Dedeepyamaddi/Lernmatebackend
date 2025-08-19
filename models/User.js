import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password:{type:String,required:true},
  role: { type: String, enum: ["student", "tutor"], required: true },
  // Payment related fields
  trialDownloadsUsed: { type: Number, default: 0 },
  trialDownloadsLimit: { type: Number, default: 3 },
  isSubscribed: { type: Boolean, default: false },
  subscriptionExpiry: Date,
  paymentMethod: {
    type: { type: String, enum: ["phonepe", "googlepay", "card"], default: null },
    lastFourDigits: String,
    isDefault: { type: Boolean, default: false }
  }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
