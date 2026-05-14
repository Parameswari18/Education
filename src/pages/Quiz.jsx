import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiArrowLeft, FiCheckCircle, FiXCircle, FiAward, FiRefreshCw } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { allBuiltInCourses } from '../data/courses';
import { getScoreColor } from '../utils/helpers';

export default function Quiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { handleQuizSubmit, quizScores, enrolledCourses } = useAuth();

  const course = allBuiltInCourses.find((c) => String(c.id) === String(id));
  const quiz = course?.quiz;

  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);

  const isEnrolled = enrolledCourses.includes(course?.id);
  const previousScore = quizScores[course?.id];

  if (!course || !quiz) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 dark:text-gray-400">Quiz not found.</p>
        <Link to="/student/courses" className="text-blue-600 hover:underline mt-2 inline-block">Back to courses</Link>
      </div>
    );
  }

  if (!isEnrolled) {
    return (
      <div className="max-w-lg mx-auto text-center py-20">
        <FiAward size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Enroll to Take Quiz</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">You need to enroll in this course to take the quiz.</p>
        <Link to={`/student/course/${course.id}`} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors">
          Go to Course
        </Link>
      </div>
    );
  }

  const handleAnswer = (questionId, optionIndex) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = () => {
    if (Object.keys(answers).length < quiz.questions.length) {
      alert('Please answer all questions before submitting.');
      return;
    }
    const score = quiz.questions.reduce((sum, q) => {
      return sum + (answers[q.id] === q.correct ? 1 : 0);
    }, 0);
    handleQuizSubmit(course.id, score, quiz.questions.length, course.title);
    setSubmitted(true);
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
    setCurrentQ(0);
  };

  const score = submitted
    ? quiz.questions.reduce((sum, q) => sum + (answers[q.id] === q.correct ? 1 : 0), 0)
    : 0;
  const percentage = submitted ? Math.round((score / quiz.questions.length) * 100) : 0;

  const answeredCount = Object.keys(answers).length;
  const quizProgress = Math.round((answeredCount / quiz.questions.length) * 100);

  // Results screen
  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 text-sm">
          <FiArrowLeft size={16} /> Back to Course
        </button>

        {/* Score card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 text-center">
          <div className={`text-6xl font-bold mb-2 ${getScoreColor(percentage)}`}>
            {percentage}%
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-1">
            {score} out of {quiz.questions.length} correct
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            {percentage >= 80 ? '🎉 Excellent work!' : percentage >= 60 ? '👍 Good job!' : '📚 Keep studying!'}
          </p>

          {/* Score circle */}
          <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full border-4 mb-6 ${
            percentage >= 80 ? 'border-green-400 bg-green-50 dark:bg-green-900/20' :
            percentage >= 60 ? 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20' :
            'border-red-400 bg-red-50 dark:bg-red-900/20'
          }`}>
            <span className={`text-2xl font-bold ${getScoreColor(percentage)}`}>{score}/{quiz.questions.length}</span>
          </div>

          <div className="flex gap-3 justify-center">
            <button
              onClick={handleRetake}
              className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold px-5 py-2.5 rounded-xl transition-colors"
            >
              <FiRefreshCw size={15} /> Retake Quiz
            </button>
            {percentage >= 60 && (
              <Link
                to={`/student/certificate/${course.id}`}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors"
              >
                <FiAward size={15} /> Get Certificate
              </Link>
            )}
          </div>
        </div>

        {/* Answer review */}
        <div className="space-y-4">
          <h3 className="font-bold text-gray-900 dark:text-white">Answer Review</h3>
          {quiz.questions.map((q, index) => {
            const userAnswer = answers[q.id];
            const isCorrect = userAnswer === q.correct;
            return (
              <div key={q.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                <div className="flex items-start gap-3 mb-3">
                  {isCorrect ? (
                    <FiCheckCircle className="text-green-500 flex-shrink-0 mt-0.5" size={18} />
                  ) : (
                    <FiXCircle className="text-red-500 flex-shrink-0 mt-0.5" size={18} />
                  )}
                  <p className="font-medium text-gray-900 dark:text-white text-sm">
                    {index + 1}. {q.question}
                  </p>
                </div>
                <div className="space-y-2 ml-7">
                  {q.options.map((opt, i) => (
                    <div
                      key={i}
                      className={`text-sm px-3 py-2 rounded-lg ${
                        i === q.correct
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 font-medium'
                          : i === userAnswer && !isCorrect
                          ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                          : 'text-gray-600 dark:text-gray-400'
                      }`}
                    >
                      {i === q.correct && '✓ '}{i === userAnswer && !isCorrect && '✗ '}{opt}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Quiz taking screen
  const question = quiz.questions[currentQ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <FiArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-bold text-gray-900 dark:text-white">{course.title} - Quiz</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{quiz.questions.length} questions</p>
        </div>
      </div>

      {/* Progress */}
      <div>
        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
          <span>Question {currentQ + 1} of {quiz.questions.length}</span>
          <span>{answeredCount} answered</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full progress-bar"
            style={{ width: `${((currentQ + 1) / quiz.questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          {currentQ + 1}. {question.question}
        </h2>
        <div className="space-y-3">
          {question.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswer(question.id, index)}
              className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                answers[question.id] === index
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                  : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-blue-300 hover:bg-blue-50/50 dark:hover:bg-blue-900/10'
              }`}
            >
              <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold mr-3 ${
                answers[question.id] === index
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300'
              }`}>
                {String.fromCharCode(65 + index)}
              </span>
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
          disabled={currentQ === 0}
          className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 disabled:opacity-40 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <FiArrowLeft size={15} /> Previous
        </button>

        {/* Question dots */}
        <div className="flex gap-1.5">
          {quiz.questions.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentQ(i)}
              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                i === currentQ
                  ? 'bg-blue-600'
                  : answers[quiz.questions[i].id] !== undefined
                  ? 'bg-green-400'
                  : 'bg-gray-300 dark:bg-gray-600'
              }`}
            />
          ))}
        </div>

        {currentQ < quiz.questions.length - 1 ? (
          <button
            onClick={() => setCurrentQ(currentQ + 1)}
            className="flex items-center gap-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Next <FiArrowLeft className="rotate-180" size={15} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={answeredCount < quiz.questions.length}
            className="flex items-center gap-2 text-sm font-medium bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Submit Quiz
          </button>
        )}
      </div>
    </div>
  );
}
