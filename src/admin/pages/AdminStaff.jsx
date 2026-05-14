import React, { useState, useEffect } from 'react';
import { FiShield, FiPlus, FiEdit2, FiTrash2, FiX, FiSave, FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiCalendar } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { getInitials, getAvatarColor, formatDate, isValidEmail } from '../../utils/helpers';

const blank = () => ({ name: '', username: '', email: '', password: '', role: 'staff', phone: '', department: '' });

const inputCls = (err) =>
  `w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${err ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'}`;

export default function AdminStaff() {
  const { authUser: admin, fetchAdmins, handleAddAdmin, handleUpdateAdmin, handleDeleteAdmin } = useAuth();

  const [admins, setAdmins]     = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(blank());
  const [errors, setErrors]     = useState({});
  const [showPwd, setShowPwd]   = useState(false);
  const [busy, setBusy]         = useState(false);

  const load = () => setAdmins(fetchAdmins());
  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm(blank()); setErrors({}); setShowForm(true); };
  const openEdit = (a) => {
    setEditing(a);
    setForm({ name: a.name, username: a.username, email: a.email, password: '', role: a.role, phone: a.phone || '', department: a.department || '' });
    setErrors({});
    setShowForm(true);
  };
  const closeForm = () => { setShowForm(false); setEditing(null); setErrors({}); };

  const validate = () => {
    const e = {};
    if (!form.name.trim())     e.name     = 'Name is required';
    if (!form.username.trim()) e.username = 'Username is required';
    if (!form.email.trim())    e.email    = 'Email is required';
    else if (!isValidEmail(form.email)) e.email = 'Invalid email';
    if (!editing && !form.password)              e.password = 'Password is required';
    if (!editing && form.password && form.password.length < 6) e.password = 'Min 6 characters';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 400));
    if (editing) {
      const updated = { ...editing, name: form.name, username: form.username, email: form.email, role: form.role, phone: form.phone, department: form.department };
      if (form.password) updated.password = form.password;
      handleUpdateAdmin(updated);
    } else {
      const res = handleAddAdmin(form);
      if (!res.success) { setErrors({ username: res.error }); setBusy(false); return; }
    }
    setBusy(false);
    closeForm();
    load();
  };

  const handleDelete = (a) => {
    if (a.id === admin.id) { alert("You can't delete your own account."); return; }
    if (!window.confirm(`Delete "${a.name}"?`)) return;
    handleDeleteAdmin(a.id, a.name);
    load();
  };

  const ROLE_BADGE = {
    superadmin: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
    staff:      'bg-purple-500/20 text-purple-300 border border-purple-500/30',
    moderator:  'bg-green-500/20 text-green-300 border border-green-500/30',
  };

  const CARD_GRADIENT = {
    superadmin: 'bg-gradient-to-r from-blue-600 to-indigo-600',
    moderator:  'bg-gradient-to-r from-green-600 to-teal-600',
    staff:      'bg-gradient-to-r from-purple-600 to-pink-600',
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Staff & Admins</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">{admins.length} admin accounts</p>
        </div>
        {admin?.role === 'superadmin' && (
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
            <FiPlus size={15} /> Add Staff
          </button>
        )}
      </div>

      {/* Staff cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {admins.map((a) => (
          <div key={a.id} className={`bg-white dark:bg-gray-800 rounded-2xl border-2 overflow-hidden ${a.id === admin?.id ? 'border-blue-400 dark:border-blue-500' : 'border-gray-200 dark:border-gray-700'}`}>
            {/* Card header */}
            <div className={`px-5 py-4 ${CARD_GRADIENT[a.role] || CARD_GRADIENT.staff}`}>
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg ${getAvatarColor(a.name)}`}>
                  {getInitials(a.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-white truncate">{a.name}</p>
                  <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">
                    {a.role === 'superadmin' ? '⭐ Super Admin' : a.role === 'moderator' ? '🛡 Moderator' : '👤 Staff'}
                  </span>
                </div>
                {a.id === admin?.id && (
                  <span className="text-xs bg-white/30 text-white px-2 py-1 rounded-full font-semibold">You</span>
                )}
              </div>
            </div>

            {/* Card body */}
            <div className="px-5 py-4 space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <FiUser size={13} className="flex-shrink-0" /> @{a.username}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <FiMail size={13} className="flex-shrink-0" />
                <span className="truncate">{a.email}</span>
              </div>
              {a.department && (
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <FiShield size={13} className="flex-shrink-0" /> {a.department}
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <FiCalendar size={13} className="flex-shrink-0" /> Joined {formatDate(a.joinDate)}
              </div>
              {a.lastLogin && (
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <FiCalendar size={11} className="flex-shrink-0" /> Last login: {formatDate(a.lastLogin)}
                </div>
              )}
            </div>

            {/* Actions */}
            {admin?.role === 'superadmin' && (
              <div className="px-5 pb-4 flex gap-2">
                <button onClick={() => openEdit(a)}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-xs font-semibold py-2 rounded-xl transition-colors">
                  <FiEdit2 size={12} /> Edit
                </button>
                {a.id !== admin?.id && (
                  <button onClick={() => handleDelete(a)}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 text-xs font-semibold py-2 rounded-xl transition-colors">
                    <FiTrash2 size={12} /> Delete
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add/Edit modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={closeForm}>
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-600 to-indigo-600">
              <h2 className="font-bold text-white">{editing ? 'Edit Staff Member' : 'Add New Staff'}</h2>
              <button onClick={closeForm} className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10">
                <FiX size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input type="text" value={form.name}
                    onChange={(e) => { setForm((p) => ({ ...p, name: e.target.value })); setErrors((p) => ({ ...p, name: '' })); }}
                    placeholder="Full name" className={inputCls(errors.name)} />
                </div>
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              {/* Username */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Username</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input type="text" value={form.username}
                    onChange={(e) => { setForm((p) => ({ ...p, username: e.target.value })); setErrors((p) => ({ ...p, username: '' })); }}
                    placeholder="username" className={inputCls(errors.username)} />
                </div>
                {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input type="email" value={form.email}
                    onChange={(e) => { setForm((p) => ({ ...p, email: e.target.value })); setErrors((p) => ({ ...p, email: '' })); }}
                    placeholder="email@example.com" className={inputCls(errors.email)} />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Password {editing && <span className="text-gray-400 font-normal">(leave blank to keep)</span>}
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input type={showPwd ? 'text' : 'password'} value={form.password}
                    onChange={(e) => { setForm((p) => ({ ...p, password: e.target.value })); setErrors((p) => ({ ...p, password: '' })); }}
                    placeholder={editing ? 'New password (optional)' : 'Min 6 characters'}
                    className={inputCls(errors.password) + ' pr-10'} />
                  <button type="button" onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                    {showPwd ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              </div>

              {/* Department */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department</label>
                <div className="relative">
                  <FiShield className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input type="text" value={form.department}
                    onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                    placeholder="e.g. Content, Support" className={inputCls(false)} />
                </div>
              </div>

              {/* Role */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
                <div className="relative">
                  <FiShield className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <select value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                    className={inputCls(false)}>
                    <option value="staff">Staff</option>
                    <option value="moderator">Moderator</option>
                    <option value="superadmin">Super Admin</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeForm}
                  className="flex-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold py-2.5 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={busy}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2.5 rounded-xl transition-colors">
                  {busy
                    ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full loader" />
                    : <><FiSave size={15} /> {editing ? 'Update' : 'Add Staff'}</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
