import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiDownload, FiAward, FiLock } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/helpers';

export default function Certificate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    authUser, allCourses, certificates,
    handleGenerateCertificate, getCourseProg, quizScores, enrolledCourses,
  } = useAuth();
  const certRef = useRef(null);
  const [cert, setCert] = useState(null);

  const course    = allCourses.find((c) => String(c.id) === String(id));
  const progress  = getCourseProg(course?.id);
  const quizScore = quizScores[course?.id];
  const isEnrolled = (enrolledCourses || []).includes(course?.id);
  const isEligible = isEnrolled && progress?.percentage === 100 && quizScore;

  useEffect(() => {
    if (course) {
      const existing = (certificates || []).find((c) => c.courseId === course.id);
      if (existing) {
        setCert(existing);
      } else if (isEligible) {
        const newCert = handleGenerateCertificate(course.id, course.title);
        setCert(newCert);
      }
    }
  }, [course?.id]);

  const handleDownload = () => {
    if (!certRef.current) return;
    const w = window.open('', '_blank');
    w.document.write(`
      <html><head><title>Certificate - ${course.title}</title>
      <style>body{margin:0;font-family:Georgia,serif;}
      .cert{width:800px;height:560px;margin:0 auto;padding:40px;
        background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);
        color:white;text-align:center;}
      .border{border:4px solid rgba(255,255,255,0.4);padding:30px;height:calc(100% - 60px);}
      h1{font-size:36px;margin:0 0 8px;}h2{font-size:28px;margin:16px 0;color:#ffd700;}
      h3{font-size:22px;margin:8px 0;}p{font-size:14px;opacity:0.9;}
      </style></head><body>
      <div class="cert"><div class="border">
        <p style="font-size:12px;letter-spacing:3px;text-transform:uppercase;opacity:0.8">Certificate of Completion</p>
        <h1>🎓 EduTrack</h1>
        <p>This certifies that</p>
        <h2>${cert?.studentName || authUser?.name}</h2>
        <p>has successfully completed</p>
        <h3>${course.title}</h3>
        <p style="margin-top:16px">Completion Date: ${formatDate(cert?.completionDate || new Date().toISOString())}</p>
        <p>Score: ${quizScore?.percentage}%</p>
        <p style="font-size:11px;opacity:0.6;margin-top:20px">Certificate ID: ${cert?.id}</p>
      </div></div></body></html>
    `);
    w.document.close();
    w.print();
  };

  if (!course) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 dark:text-gray-400">Course not found.</p>
        <Link to="/student/courses" className="text-blue-600 hover:underline mt-2 inline-block">Back to courses</Link>
      </div>
    );
  }

  if (!isEligible && !cert) {
    return (
      <div className="max-w-lg mx-auto text-center py-20">
        <FiLock size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Certificate Not Available Yet</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-4">Complete all lessons and pass the quiz to earn your certificate.</p>
        <div className="text-left bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 mb-6 space-y-3">
          <div className={`flex items-center gap-3 text-sm ${isEnrolled ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
            {isEnrolled ? '✅' : '⬜'} Enroll in the course
          </div>
          <div className={`flex items-center gap-3 text-sm ${(progress?.percentage || 0) === 100 ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
            {(progress?.percentage || 0) === 100 ? '✅' : '⬜'} Complete all lessons ({progress?.percentage || 0}% done)
          </div>
          <div className={`flex items-center gap-3 text-sm ${quizScore ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
            {quizScore ? '✅' : '⬜'} Pass the quiz
          </div>
        </div>
        <Link to={`/student/course/${course.id}`}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors">
          Continue Learning
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)}
          className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <FiArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-gray-900 dark:text-white text-xl">Certificate of Completion</h1>
      </div>

      {/* Certificate */}
      <div ref={certRef} className="certificate-bg rounded-2xl p-1 shadow-2xl">
        <div className="border-4 border-white/30 rounded-xl p-8 md:p-12 text-white text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <FiAward size={32} className="text-yellow-300" />
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase opacity-80">Certificate of Completion</p>
              <h1 className="text-3xl font-bold">EduTrack</h1>
            </div>
          </div>
          <div className="w-24 h-0.5 bg-white/40 mx-auto mb-6" />
          <p className="text-sm opacity-80 mb-2">This is to certify that</p>
          <h2 className="text-3xl md:text-4xl font-bold text-yellow-300 mb-2">
            {cert?.studentName || authUser?.name}
          </h2>
          <p className="text-sm opacity-80 mb-2">has successfully completed the course</p>
          <h3 className="text-xl md:text-2xl font-bold mb-6">{course.title}</h3>
          <div className="w-24 h-0.5 bg-white/40 mx-auto mb-6" />
          <div className="grid grid-cols-3 gap-4 text-center mb-6">
            <div>
              <p className="text-xs opacity-60 uppercase tracking-wide">Completion Date</p>
              <p className="font-semibold text-sm mt-1">{formatDate(cert?.completionDate || new Date().toISOString())}</p>
            </div>
            <div>
              <p className="text-xs opacity-60 uppercase tracking-wide">Quiz Score</p>
              <p className="font-semibold text-sm mt-1">{quizScore?.percentage}%</p>
            </div>
            <div>
              <p className="text-xs opacity-60 uppercase tracking-wide">Instructor</p>
              <p className="font-semibold text-sm mt-1">{course.instructor}</p>
            </div>
          </div>
          <p className="text-xs opacity-50">Certificate ID: {cert?.id}</p>
        </div>
      </div>

      {/* Download */}
      <div className="flex justify-center">
        <button onClick={handleDownload}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-xl transition-colors shadow-lg">
          <FiDownload size={18} /> Download Certificate
        </button>
      </div>

      <div className="text-center">
        <Link to={`/student/course/${course.id}`} className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
          ← Back to {course.title}
        </Link>
      </div>
    </div>
  );
}
