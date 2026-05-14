import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowLeft, FiPlus, FiTrash2, FiBook,
  FiSave, FiVideo, FiHelpCircle,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { categories } from '../data/courses';

// ── blank templates ───────────────────────────────────────────
const blankLesson = () => ({
  id: Date.now() + Math.random(),
  title: '',
  duration: '',
  content: '',
  videoId: '',
});

const blankQuestion = () => ({
  id: Date.now() + Math.random(),
  question: '',
  options: ['', '', '', ''],
  correct: 0,
});

const blankCourse = () => ({
  title: '',
  subject: '',
  category: '',
  instructor: '',
  duration: '',
  level: 'Beginner',
  description: '',
  thumbnail: '',
  tags: '',
  lessons: [blankLesson()],
  quiz: { questions: [blankQuestion()] },
});

// ── small reusable field wrapper ──────────────────────────────
const Field = ({ label, error, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
    {children}
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

const inputCls = (err = false) =>
  `w-full px-3 py-2.5 rounded-xl border text-sm bg-gray-50 dark:bg-gray-700
   text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none
   focus:ring-2 focus:ring-blue-500 transition-colors
   ${err ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'}`;

export default function AddCourse() {
  const { handleAddCustomCourse, authUser: user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm]     = useState(blankCourse());
  const [errors, setErrors] = useState({});
  const [step, setStep]     = useState(0); // 0=info, 1=lessons, 2=quiz
  const [saving, setSaving] = useState(false);

  // ── field helpers ─────────────────────────────────────────
  const setField = (key, val) => {
    setForm((p) => ({ ...p, [key]: val }));
    setErrors((p) => ({ ...p, [key]: '' }));
  };

  // ── lesson helpers ────────────────────────────────────────
  const addLesson = () =>
    setForm((p) => ({ ...p, lessons: [...p.lessons, blankLesson()] }));

  const removeLesson = (idx) =>
    setForm((p) => ({ ...p, lessons: p.lessons.filter((_, i) => i !== idx) }));

  const setLesson = (idx, key, val) =>
    setForm((p) => {
      const lessons = [...p.lessons];
      lessons[idx] = { ...lessons[idx], [key]: val };
      return { ...p, lessons };
    });

  // ── quiz helpers ──────────────────────────────────────────
  const addQuestion = () =>
    setForm((p) => ({
      ...p,
      quiz: { ...p.quiz, questions: [...p.quiz.questions, blankQuestion()] },
    }));

  const removeQuestion = (idx) =>
    setForm((p) => ({
      ...p,
      quiz: { ...p.quiz, questions: p.quiz.questions.filter((_, i) => i !== idx) },
    }));

  const setQuestion = (idx, key, val) =>
    setForm((p) => {
      const questions = [...p.quiz.questions];
      questions[idx] = { ...questions[idx], [key]: val };
      return { ...p, quiz: { ...p.quiz, questions } };
    });

  const setOption = (qIdx, oIdx, val) =>
    setForm((p) => {
      const questions = [...p.quiz.questions];
      const opts = [...questions[qIdx].options];
      opts[oIdx] = val;
      questions[qIdx] = { ...questions[qIdx], options: opts };
      return { ...p, quiz: { ...p.quiz, questions } };
    });

  // ── validation ────────────────────────────────────────────
  const validateStep0 = () => {
    const e = {};
    if (!form.title.trim())       e.title       = 'Course title is required';
    if (!form.category.trim())    e.category    = 'Category is required';
    if (!form.description.trim()) e.description = 'Description is required';
    return e;
  };

  const validateStep1 = () => {
    const e = {};
    form.lessons.forEach((l, i) => {
      if (!l.title.trim()) e[`lesson_${i}`] = 'Lesson title required';
    });
    return e;
  };

  const validateStep2 = () => {
    const e = {};
    form.quiz.questions.forEach((q, i) => {
      if (!q.question.trim()) e[`q_${i}`] = 'Question text required';
      q.options.forEach((o, j) => {
        if (!o.trim()) e[`q_${i}_o${j}`] = 'Option required';
      });
    });
    return e;
  };

  const nextStep = () => {
    let errs = {};
    if (step === 0) errs = validateStep0();
    if (step === 1) errs = validateStep1();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setStep((s) => s + 1);
  };

  // ── submit ────────────────────────────────────────────────
  const handleSubmit = async () => {
    const errs = validateStep2();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));

    const courseData = {
      ...form,
      instructor: form.instructor || user?.name || 'You',
      tags: form.tags
        ? form.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [],
      subject: form.subject || form.category,
      quiz: {
        id: Date.now(),
        questions: form.quiz.questions.map((q, i) => ({ ...q, id: i + 1 })),
      },
      lessons: form.lessons.map((l, i) => ({ ...l, id: i + 1, completed: false })),
    };

    const created = handleAddCustomCourse(courseData);
    setSaving(false);
    navigate(`/student/course/${created.id}`);
  };

  // ── step config ───────────────────────────────────────────
  const steps = [
    { label: 'Course Info', icon: FiBook },
    { label: 'Lessons',     icon: FiVideo },
    { label: 'Quiz',        icon: FiHelpCircle },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <FiArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create New Course</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Add a custom subject and course to your library
          </p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {steps.map(({ label, icon: Icon }, i) => (
          <React.Fragment key={i}>
            <button
              onClick={() => i < step && setStep(i)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                i === step
                  ? 'bg-blue-600 text-white'
                  : i < step
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 cursor-pointer'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-default'
              }`}
            >
              <Icon size={14} /> {label}
            </button>
            {i < steps.length - 1 && (
              <div
                className={`flex-1 h-0.5 rounded ${
                  i < step ? 'bg-green-400' : 'bg-gray-200 dark:bg-gray-700'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* ── STEP 0: Course Info ── */}
      {step === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
          <h2 className="font-bold text-gray-900 dark:text-white text-lg">Course Information</h2>

          <Field label="Course Title *" error={errors.title}>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
              placeholder="e.g. Introduction to Machine Learning"
              className={inputCls(errors.title)}
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Category / Subject *" error={errors.category}>
              <input
                type="text"
                value={form.category}
                onChange={(e) => {
                  setField('category', e.target.value);
                  setField('subject', e.target.value);
                }}
                placeholder="e.g. Data Science"
                list="cat-suggestions"
                className={inputCls(errors.category)}
              />
              <datalist id="cat-suggestions">
                {categories.slice(1).map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>

            <Field label="Level">
              <select
                value={form.level}
                onChange={(e) => setField('level', e.target.value)}
                className={inputCls()}
              >
                {['Beginner', 'Intermediate', 'Advanced'].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Instructor Name">
              <input
                type="text"
                value={form.instructor}
                onChange={(e) => setField('instructor', e.target.value)}
                placeholder={`Default: ${user?.name || 'You'}`}
                className={inputCls()}
              />
            </Field>
            <Field label="Duration">
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setField('duration', e.target.value)}
                placeholder="e.g. 10 hours"
                className={inputCls()}
              />
            </Field>
          </div>

          <Field label="Description *" error={errors.description}>
            <textarea
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              rows={3}
              placeholder="What will students learn in this course?"
              className={inputCls(errors.description) + ' resize-none'}
            />
          </Field>

          <Field label="Thumbnail URL (optional)">
            <input
              type="url"
              value={form.thumbnail}
              onChange={(e) => setField('thumbnail', e.target.value)}
              placeholder="https://example.com/image.jpg"
              className={inputCls()}
            />
          </Field>

          <Field label="Tags (comma separated)">
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setField('tags', e.target.value)}
              placeholder="e.g. Python, AI, Beginner"
              className={inputCls()}
            />
          </Field>

          <div className="flex justify-end pt-2">
            <button
              onClick={nextStep}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors"
            >
              Next: Add Lessons →
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 1: Lessons ── */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900 dark:text-white text-lg">
              Lessons ({form.lessons.length})
            </h2>
            <button
              onClick={addLesson}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
            >
              <FiPlus size={14} /> Add Lesson
            </button>
          </div>

          {form.lessons.map((lesson, idx) => (
            <div
              key={lesson.id}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-700 dark:text-gray-300 text-sm">
                  Lesson {idx + 1}
                </span>
                {form.lessons.length > 1 && (
                  <button
                    onClick={() => removeLesson(idx)}
                    className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <FiTrash2 size={14} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Lesson Title *" error={errors[`lesson_${idx}`]}>
                  <input
                    type="text"
                    value={lesson.title}
                    onChange={(e) => setLesson(idx, 'title', e.target.value)}
                    placeholder="e.g. Introduction"
                    className={inputCls(errors[`lesson_${idx}`])}
                  />
                </Field>
                <Field label="Duration">
                  <input
                    type="text"
                    value={lesson.duration}
                    onChange={(e) => setLesson(idx, 'duration', e.target.value)}
                    placeholder="e.g. 15 min"
                    className={inputCls()}
                  />
                </Field>
              </div>

              <Field label="Lesson Content (text / markdown)">
                <textarea
                  value={lesson.content}
                  onChange={(e) => setLesson(idx, 'content', e.target.value)}
                  rows={4}
                  placeholder="Write lesson notes, explanations, code examples..."
                  className={inputCls() + ' resize-y'}
                />
              </Field>

              <Field label="YouTube Video ID (optional)">
                <input
                  type="text"
                  value={lesson.videoId}
                  onChange={(e) => setLesson(idx, 'videoId', e.target.value)}
                  placeholder="e.g. dQw4w9WgXcQ  (from youtube.com/watch?v=...)"
                  className={inputCls()}
                />
              </Field>
            </div>
          ))}

          <div className="flex justify-between pt-2">
            <button
              onClick={() => setStep(0)}
              className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold px-6 py-2.5 rounded-xl transition-colors"
            >
              ← Back
            </button>
            <button
              onClick={nextStep}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors"
            >
              Next: Add Quiz →
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 2: Quiz ── */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900 dark:text-white text-lg">
              Quiz Questions ({form.quiz.questions.length})
            </h2>
            <button
              onClick={addQuestion}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
            >
              <FiPlus size={14} /> Add Question
            </button>
          </div>

          {form.quiz.questions.map((q, qIdx) => (
            <div
              key={q.id}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-700 dark:text-gray-300 text-sm">
                  Question {qIdx + 1}
                </span>
                {form.quiz.questions.length > 1 && (
                  <button
                    onClick={() => removeQuestion(qIdx)}
                    className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <FiTrash2 size={14} />
                  </button>
                )}
              </div>

              <Field label="Question *" error={errors[`q_${qIdx}`]}>
                <input
                  type="text"
                  value={q.question}
                  onChange={(e) => setQuestion(qIdx, 'question', e.target.value)}
                  placeholder="Enter your question"
                  className={inputCls(errors[`q_${qIdx}`])}
                />
              </Field>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Options — select the correct answer
                </label>
                {q.options.map((opt, oIdx) => (
                  <div key={oIdx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct_${qIdx}`}
                      checked={q.correct === oIdx}
                      onChange={() => setQuestion(qIdx, 'correct', oIdx)}
                      className="w-4 h-4 text-blue-600 cursor-pointer flex-shrink-0"
                    />
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => setOption(qIdx, oIdx, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                      className={`flex-1 ${inputCls(errors[`q_${qIdx}_o${oIdx}`])}`}
                    />
                  </div>
                ))}
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  🔵 Select the radio button next to the correct answer
                </p>
              </div>
            </div>
          ))}

          <div className="flex justify-between pt-2">
            <button
              onClick={() => setStep(1)}
              className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold px-6 py-2.5 rounded-xl transition-colors"
            >
              ← Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full loader" />
                  Saving...
                </>
              ) : (
                <>
                  <FiSave size={15} /> Create Course
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
