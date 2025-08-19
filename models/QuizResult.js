import mongoose from "mongoose";

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
  selectedOption: { type: String, required: true }
});

const quizResultSchema = new mongoose.Schema({
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true },
  user: { type: String, required: true }, // Can be changed to ObjectId if you have a User model
  answers: [answerSchema],
  score: { type: Number, required: true },
  submittedAt: { type: Date, default: Date.now }
});

const QuizResult = mongoose.model("QuizResult", quizResultSchema);
export default QuizResult; 