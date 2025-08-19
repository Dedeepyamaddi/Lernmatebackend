import express from "express";
import {
  createQuiz,
  getQuizzes,
  getQuizById,
  submitQuiz,
  getQuizResults,
  exportQuizResults,
  getQuizSummary
} from "../controllers/quizController.js";

const router = express.Router();

// Create a new quiz
router.post("/", createQuiz);

// Get all quizzes
router.get("/", getQuizzes);

// Get a single quiz by ID
router.get("/:id", getQuizById);

// Submit a quiz
router.post("/:id/submit", submitQuiz);

// Get quiz results (with pagination/filtering)
router.get("/:id/results", getQuizResults);

// Export quiz results to CSV or PDF
router.get("/:id/export", exportQuizResults);

// Get performance summary
router.get("/:id/summary", getQuizSummary);

export default router; 