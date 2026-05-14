import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiShield, FiMail, FiLock, FiEye, FiEyeOff, FiSun, FiMoon } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin() {
  const { login, authUser: admin, theme, toggleTheme } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]     = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loginErr, setLoginErr] = useState('');
  const [showPwd, setShowPwd]   = useState(false);
  const [busy, setBusy]         = useState(false);

  useEffect(() => {
    if (admin) navigate('/admin/dashboard', { replace: true });
  }, [admin]);

  const validate = () => {
    const e = {};
    if (!form.username.trim()) e.username = 'Email is required';
    if (!form.password)        e.password = 'Password is required';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 700));
    const res = await login(form);
    setBusy(false);
    if (res.success) navigate('/admin/dashboard', { replace: true });
    else setLoginErr(res.error);
  };

  const autofill = () => {
    setForm({ username: 'Admin@gmail.com', password: 'admin123' });
    setErrors({}); setLoginErr('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-3xl" />
      </div>

      {/* Theme toggle */}
      <button onClick={toggleTheme}
        className="fixed top-4 right-4 p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors backdrop-blur-sm border border-white/10">
        {theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
      </button>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl shadow-2xl mb-5 ring-4 ring-blue-500/20">
            <FiShield className="text-white" size={38} />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">
            Edu<span className="text-blue-400">Track</span>
          </h1>
          <p className="text-blue-300/80 mt-2 text-sm font-medium tracking-wide uppercase">
            Admin Control Panel
          </p>
        </div>

        {/* Card */}
        <div className="bg-white/8 backdrop-blur-xl rounded-3xl border border-white/15 p-8 shadow-2xl">
          <h2 className="text-xl font-bold text-white mb-1">Administrator Login</h2>
          <p className="text-blue-300/70 text-sm mb-6">Restricted access — authorized personnel only</p>

          {/* Credential hint */}
          <div className="bg-blue-500/15 border border-blue-400/30 rounded-2xl p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-200 text-xs font-semibold uppercase tracking-wide mb-1">Admin Credentials</p>
                <p className="text-blue-100 text-sm">
                  <span className="opacity-70">Email:</span> <strong>Admin@gmail.com</strong>
                </p>
                <p className="text-blue-100 text-sm">
                  <span className="opacity-70">Password:</span> <strong>admin123</strong>
                </p>
              </div>
              <button onClick={autofill}
                className="bg-blue-500/30 hover:bg-blue-500/50 text-blue-200 text-xs font-semibold px-3 py-2 rounded-xl transition-colors border border-blue-400/30">
                Auto-fill
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-blue-200 mb-2">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-400" size={16} />
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => { setForm((p) => ({ ...p, username: e.target.value })); setErrors((p) => ({ ...p, username: '' })); setLoginErr(''); }}
                  placeholder="Admin@gmail.com"
                  className={`w-full pl-11 pr-4 py-3 rounded-xl border text-sm bg-white/10 text-white placeholder-blue-300/40 focus:outline-none focus:ring-2 focus:ring-blue-400/60 transition-all ${errors.username ? 'border-red-400/60' : 'border-white/15 hover:border-white/25'}`}
                />
              </div>
              {errors.username && <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">⚠ {errors.username}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-blue-200 mb-2">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-400" size={16} />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => { setForm((p) => ({ ...p, password: e.target.value })); setErrors((p) => ({ ...p, password: '' })); setLoginErr(''); }}
                  placeholder="Enter your password"
                  className={`w-full pl-11 pr-11 py-3 rounded-xl border text-sm bg-white/10 text-white placeholder-blue-300/40 focus:outline-none focus:ring-2 focus:ring-blue-400/60 transition-all ${errors.password ? 'border-red-400/60' : 'border-white/15 hover:border-white/25'}`}
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-blue-400 hover:text-white transition-colors">
                  {showPwd ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">⚠ {errors.password}</p>}
            </div>

            {/* Error */}
            {loginErr && (
              <div className="p-3.5 bg-red-500/15 border border-red-400/30 rounded-xl">
                <p className="text-red-300 text-sm">⚠ {loginErr}</p>
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={busy}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-blue-500/25 mt-2">
              {busy ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full loader" /> Authenticating...</>
              ) : (
                <><FiShield size={17} /> Sign In to Admin Panel</>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-blue-400/40 mt-6">
          EduTrack Admin Panel &copy; {new Date().getFullYear()} — All rights reserved
        </p>
      </div>
    </div>
  );
}
