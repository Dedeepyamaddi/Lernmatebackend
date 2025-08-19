import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  resource: { type: mongoose.Schema.Types.ObjectId, ref: "Resource", required: true },
  amount: { type: Number, required: true }, // Amount in INR
  currency: { type: String, default: "INR" },
  paymentMethod: { 
    type: String, 
    enum: ["phonepe", "googlepay", "card"], 
    required: true 
  },
  status: { 
    type: String, 
    enum: ["pending", "completed", "failed", "refunded"], 
    default: "pending" 
  },
  transactionId: String,
  paymentGateway: String,
  description: String,
  metadata: mongoose.Schema.Types.Mixed
}, { timestamps: true });

export default mongoose.model("Payment", paymentSchema);
