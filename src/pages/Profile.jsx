import React, { useState } from 'react';
import { FiUser, FiMail, FiEdit2, FiSave, FiX, FiPlus, FiTrash2 } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { isValidEmail, getInitials, getAvatarColor, formatDate } from '../utils/helpers';

const SKILL_SUGGESTIONS = ['JavaScript', 'Python', 'React', 'Node.js', 'CSS', 'HTML', 'TypeScript', 'Java', 'C++', 'SQL', 'Flutter', 'Docker'];
const INTEREST_OPTIONS = ['Web Development', 'Data Science', 'Mobile Development', 'Design', 'DevOps', 'Cybersecurity', 'Machine Learning', 'Cloud Computing'];

export default function Profile() {
  const { authUser: user, updateProfile, enrolledCourses, certificates, quizScores } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || '',
    skills: user?.skills || [],
    interests: user?.interests || [],
  });
  const [errors, setErrors] = useState({});
  const [newSkill, setNewSkill] = useState('');

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!isValidEmail(form.email)) errs.email = 'Invalid email address';
    return errs;
  };

  const handleSave = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    updateProfile(form);
    setEditing(false);
    setErrors({});
  };

  const handleCancel = () => {
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      bio: user?.bio || '',
      skills: user?.skills || [],
      interests: user?.interests || [],
    });
    setEditing(false);
    setErrors({});
  };

  const addSkill = (skill) => {
    const s = skill.trim();
    if (s && !form.skills.includes(s)) {
      setForm((prev) => ({ ...prev, skills: [...prev.skills, s] }));
    }
    setNewSkill('');
  };

  const removeSkill = (skill) => {
    setForm((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }));
  };

  const toggleInterest = (interest) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const quizCount = Object.keys(quizScores).length;
  const avgScore = quizCount > 0
    ? Math.round(Object.values(quizScores).reduce((sum, s) => sum + s.percentage, 0) / quizCount)
    : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Profile</h1>

      {/* Profile card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Cover */}
        <div className="h-24 bg-gradient-to-r from-blue-500 to-indigo-600" />

        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="flex items-end justify-between -mt-10 mb-4">
            <div className={`w-20 h-20 rounded-2xl border-4 border-white dark:border-gray-800 flex items-center justify-center text-white text-2xl font-bold shadow-lg ${getAvatarColor(user?.name)}`}>
              {getInitials(user?.name)}
            </div>
            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
              >
                <FiEdit2 size={14} /> Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleCancel}
                  className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
                >
                  <FiX size={14} /> Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
                >
                  <FiSave size={14} /> Save
                </button>
              </div>
            )}
          </div>

          {/* Name & Email */}
          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => { setForm((p) => ({ ...p, name: e.target.value })); setErrors((p) => ({ ...p, name: '' })); }}
                    className={`w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.name ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'}`}
                  />
                </div>
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => { setForm((p) => ({ ...p, email: e.target.value })); setErrors((p) => ({ ...p, email: '' })); }}
                    className={`w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.email ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'}`}
                  />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio</label>
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                  rows={3}
                  placeholder="Tell us about yourself..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 text-sm bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name}</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{user?.email}</p>
              {user?.bio && <p className="text-gray-600 dark:text-gray-300 text-sm mt-2">{user.bio}</p>}
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                Member since {formatDate(user?.joinDate || new Date().toISOString())}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Courses Enrolled', value: enrolledCourses.length },
          { label: 'Certificates', value: certificates.length },
          { label: 'Avg Quiz Score', value: quizCount > 0 ? `${avgScore}%` : 'N/A' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 text-center">
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stat.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Skills */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4">Skills</h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {(editing ? form.skills : user?.skills || []).map((skill) => (
            <span
              key={skill}
              className="flex items-center gap-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm px-3 py-1 rounded-full"
            >
              {skill}
              {editing && (
                <button onClick={() => removeSkill(skill)} className="hover:text-red-500">
                  <FiX size={12} />
                </button>
              )}
            </span>
          ))}
          {(editing ? form.skills : user?.skills || []).length === 0 && (
            <p className="text-sm text-gray-400 dark:text-gray-500">No skills added yet</p>
          )}
        </div>
        {editing && (
          <div>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSkill(newSkill)}
                placeholder="Add a skill..."
                className="flex-1 px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 text-sm bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => addSkill(newSkill)}
                className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors"
              >
                <FiPlus size={16} />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SKILL_SUGGESTIONS.filter((s) => !form.skills.includes(s)).map((s) => (
                <button
                  key={s}
                  onClick={() => addSkill(s)}
                  className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2.5 py-1 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Learning Interests */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4">Learning Interests</h3>
        <div className="flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map((interest) => {
            const selected = editing
              ? form.interests.includes(interest)
              : user?.interests?.includes(interest);
            return (
              <button
                key={interest}
                onClick={() => editing && toggleInterest(interest)}
                disabled={!editing}
                className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
                  selected
                    ? 'bg-purple-100 dark:bg-purple-900/30 border-purple-300 dark:border-purple-600 text-purple-700 dark:text-purple-300'
                    : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400'
                } ${editing ? 'cursor-pointer hover:border-purple-400' : 'cursor-default'}`}
              >
                {interest}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
