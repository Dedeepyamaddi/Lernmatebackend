import Quiz from "../models/Quiz.js";
import QuizResult from "../models/QuizResult.js";

// Create a new quiz
export const createQuiz = async (req, res) => {
  try {
    const { title, description, questions } = req.body;
    if (!title || !questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: "Title and at least one question are required." });
    }
    // Validate each question
    for (const q of questions) {
      if (!q.question || !q.options || !Array.isArray(q.options) || q.options.length < 2 || !q.correctAnswer) {
        return res.status(400).json({ message: "Each question must have a question, at least two options, and a correctAnswer." });
      }
    }
    const quiz = new Quiz({ title, description, questions });
    await quiz.save();
    res.status(201).json(quiz);
  } catch (error) {
    res.status(500).json({ message: "Failed to create quiz", error: error.message });
  }
};

// Get all quizzes
export const getQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find();
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch quizzes", error: error.message });
  }
};

// Get a single quiz by ID
export const getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }
    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch quiz", error: error.message });
  }
};

// Submit a quiz
export const submitQuiz = async (req, res) => {
  try {
    const quizId = req.params.id;
    const { user, answers } = req.body;
    if (!user || !answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ message: "User and answers are required." });
    }
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }
    // Map questionId to correctAnswer
    const correctAnswersMap = {};
    quiz.questions.forEach(q => {
      correctAnswersMap[q._id.toString()] = q.correctAnswer;
    });
    // Calculate score and details
    let score = 0;
    const results = answers.map(ans => {
      const isCorrect = correctAnswersMap[ans.questionId] === ans.selectedOption;
      if (isCorrect) score++;
      return {
        questionId: ans.questionId,
        selectedOption: ans.selectedOption,
        correctAnswer: correctAnswersMap[ans.questionId],
        isCorrect
      };
    });
    // Save QuizResult
    const quizResult = new QuizResult({
      quiz: quizId,
      user,
      answers,
      score,
      submittedAt: new Date()
    });
    await quizResult.save();
    res.status(201).json({
      message: "Quiz submitted successfully",
      score,
      total: quiz.questions.length,
      results,
      quizResultId: quizResult._id
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to submit quiz", error: error.message });
  }
};

// Get quiz results (with pagination/filtering)
export const getQuizResults = async (req, res) => {
  // TODO: Implement fetching quiz results
};

// Export quiz results to CSV or PDF
export const exportQuizResults = async (req, res) => {
  // TODO: Implement exporting results
};

// Get performance summary (highest score, average, etc.)
export const getQuizSummary = async (req, res) => {
  // TODO: Implement performance summary
}; 