import express from "express";
import {
  checkDownloadEligibility,
  processPayment,
  useTrialDownload,
  getPaymentHistory,
  getTrialInfo
} from "../controllers/paymentController.js";

const router = express.Router();

// Check if user can download a resource
router.post("/check-eligibility", checkDownloadEligibility);

// Process payment for resource download
router.post("/process", processPayment);

// Use trial download
router.post("/use-trial", useTrialDownload);

// Get user's payment history
router.get("/history/:userId", getPaymentHistory);

// Get user's trial information
router.get("/trial-info/:userId", getTrialInfo);

export default router;
