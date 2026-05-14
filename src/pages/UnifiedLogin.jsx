import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff, FiBook, FiSun, FiMoon, FiUser, FiUserPlus, FiShield } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { isValidEmail } from '../utils/helpers';

const inputCls = (err) =>
  `w-full pl-10 pr-4 py-3 rounded-xl border text-sm bg-gray-50 dark:bg-gray-700/60 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${err ? 'border-red-400 dark:border-red-500' : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'}`;

export default function UnifiedLogin() {
  const { login, register, authUser, theme, toggleTheme } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [tab, setTab]   = useState('login'); // 'login' | 'register'
  const [busy, setBusy] = useState(false);

  // Login form
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginErrs, setLoginErrs] = useState({});
  const [loginMsg,  setLoginMsg]  = useState('');
  const [showPwd,   setShowPwd]   = useState(false);

  // Register form
  const [regForm, setRegForm] = useState({ name: '', username: '', email: '', password: '', confirm: '' });
  const [regErrs, setRegErrs] = useState({});
  const [regMsg,  setRegMsg]  = useState('');
  const [showRegPwd, setShowRegPwd] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (authUser) {
      const dest = authUser.role === 'admin' ? '/admin/dashboard' : '/student/dashboard';
      navigate(dest, { replace: true });
    }
  }, [authUser]);

  // ── Login submit ──────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!loginForm.username.trim()) errs.username = 'Required';
    if (!loginForm.password)        errs.password = 'Required';
    if (Object.keys(errs).length)   { setLoginErrs(errs); return; }

    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    const res = await login({ username: loginForm.username, password: loginForm.password });
    setBusy(false);

    if (res.success) {
      const dest = res.role === 'admin' ? '/admin/dashboard' : '/student/dashboard';
      navigate(dest, { replace: true });
    } else {
      setLoginMsg(res.error);
    }
  };

  // ── Register submit ───────────────────────────────────────
  const handleRegister = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!regForm.name.trim())                       errs.name     = 'Full name is required';
    if (!regForm.username.trim())                   errs.username = 'Username is required';
    else if (regForm.username.length < 3)           errs.username = 'Min 3 characters';
    if (!regForm.email.trim())                      errs.email    = 'Email is required';
    else if (!isValidEmail(regForm.email))          errs.email    = 'Invalid email';
    if (!regForm.password)                          errs.password = 'Password is required';
    else if (regForm.password.length < 6)           errs.password = 'Min 6 characters';
    if (regForm.confirm !== regForm.password)       errs.confirm  = 'Passwords do not match';
    if (Object.keys(errs).length) { setRegErrs(errs); return; }

    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    const res = await register({ name: regForm.name, username: regForm.username, email: regForm.email, password: regForm.password });
    setBusy(false);

    if (res.success) navigate('/student/dashboard', { replace: true });
    else setRegMsg(res.error);
  };

  const autofill = (u, p) => { setLoginForm({ username: u, password: p }); setLoginErrs({}); setLoginMsg(''); };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-950 dark:via-gray-900 dark:to-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none" />

      {/* Theme toggle */}
      <button onClick={toggleTheme}
        className="fixed top-4 right-4 p-2.5 rounded-xl bg-white dark:bg-gray-800 shadow-md text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-700 z-10">
        {theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
      </button>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-xl mb-4">
            <FiBook className="text-white" size={28} />
          </div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
            Edu<span className="text-blue-600">Track</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Your learning journey starts here</p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-200 dark:border-gray-700">
            {[
              { key: 'login',    label: 'Sign In',  icon: FiUser },
              { key: 'register', label: 'Register', icon: FiUserPlus },
            ].map(({ key, label, icon: Icon }) => (
              <button key={key} onClick={() => { setTab(key); setLoginMsg(''); setRegMsg(''); }}
                className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-all ${
                  tab === key
                    ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 bg-blue-50/50 dark:bg-blue-900/10'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}>
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>

          <div className="p-8">
            {/* ── LOGIN TAB ── */}
            {tab === 'login' && (
              <>
                {/* Demo credentials */}
                <div className="grid grid-cols-2 gap-2 mb-6">
                  <button onClick={() => autofill('student', 'password123')}
                    className="flex flex-col items-start bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl p-3 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors text-left">
                    <div className="flex items-center gap-1.5 mb-1">
                      <FiUser size={12} className="text-blue-600 dark:text-blue-400" />
                      <span className="text-xs font-bold text-blue-700 dark:text-blue-300">Student</span>
                    </div>
                    <p className="text-xs text-blue-600 dark:text-blue-400">student / password123</p>
                  </button>
                  <button onClick={() => autofill('Admin@gmail.com', 'admin123')}
                    className="flex flex-col items-start bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700 rounded-xl p-3 hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors text-left">
                    <div className="flex items-center gap-1.5 mb-1">
                      <FiShield size={12} className="text-purple-600 dark:text-purple-400" />
                      <span className="text-xs font-bold text-purple-700 dark:text-purple-300">Admin</span>
                    </div>
                    <p className="text-xs text-purple-600 dark:text-purple-400">Admin@gmail.com / admin123</p>
                  </button>
                </div>

                <form onSubmit={handleLogin} noValidate className="space-y-4">
                  {/* Username/Email */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Username or Email</label>
                    <div className="relative">
                      <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                      <input type="text" value={loginForm.username}
                        onChange={(e) => { setLoginForm((p) => ({ ...p, username: e.target.value })); setLoginErrs((p) => ({ ...p, username: '' })); setLoginMsg(''); }}
                        placeholder="student or Admin@gmail.com"
                        className={inputCls(loginErrs.username)} />
                    </div>
                    {loginErrs.username && <p className="text-red-500 text-xs mt-1">{loginErrs.username}</p>}
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
                    <div className="relative">
                      <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                      <input type={showPwd ? 'text' : 'password'} value={loginForm.password}
                        onChange={(e) => { setLoginForm((p) => ({ ...p, password: e.target.value })); setLoginErrs((p) => ({ ...p, password: '' })); setLoginMsg(''); }}
                        placeholder="Enter your password"
                        className={inputCls(loginErrs.password) + ' pr-10'} />
                      <button type="button" onClick={() => setShowPwd(!showPwd)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                        {showPwd ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                      </button>
                    </div>
                    {loginErrs.password && <p className="text-red-500 text-xs mt-1">{loginErrs.password}</p>}
                  </div>

                  {/* Error */}
                  {loginMsg && (
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl">
                      <p className="text-red-600 dark:text-red-400 text-sm">⚠ {loginMsg}</p>
                    </div>
                  )}

                  <button type="submit" disabled={busy}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 mt-2">
                    {busy ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full loader" /> Signing in...</> : 'Sign In'}
                  </button>
                </form>

                <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-4">
                  No account?{' '}
                  <button onClick={() => setTab('register')} className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
                    Register here
                  </button>
                </p>
              </>
            )}

            {/* ── REGISTER TAB ── */}
            {tab === 'register' && (
              <form onSubmit={handleRegister} noValidate className="space-y-4">
                {[
                  { label: 'Full Name', key: 'name', type: 'text', placeholder: 'Your full name', icon: FiUser },
                  { label: 'Username', key: 'username', type: 'text', placeholder: 'Choose a username', icon: FiUser },
                  { label: 'Email', key: 'email', type: 'email', placeholder: 'your@email.com', icon: FiMail },
                ].map(({ label, key, type, placeholder, icon: Icon }) => (
                  <div key={key}>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
                    <div className="relative">
                      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                      <input type={type} value={regForm[key]}
                        onChange={(e) => { setRegForm((p) => ({ ...p, [key]: e.target.value })); setRegErrs((p) => ({ ...p, [key]: '' })); }}
                        placeholder={placeholder}
                        className={inputCls(regErrs[key])} />
                    </div>
                    {regErrs[key] && <p className="text-red-500 text-xs mt-1">{regErrs[key]}</p>}
                  </div>
                ))}

                {/* Password */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
                  <div className="relative">
                    <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                    <input type={showRegPwd ? 'text' : 'password'} value={regForm.password}
                      onChange={(e) => { setRegForm((p) => ({ ...p, password: e.target.value })); setRegErrs((p) => ({ ...p, password: '' })); }}
                      placeholder="Min 6 characters"
                      className={inputCls(regErrs.password) + ' pr-10'} />
                    <button type="button" onClick={() => setShowRegPwd(!showRegPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                      {showRegPwd ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                    </button>
                  </div>
                  {regErrs.password && <p className="text-red-500 text-xs mt-1">{regErrs.password}</p>}
                </div>

                {/* Confirm */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Confirm Password</label>
                  <div className="relative">
                    <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                    <input type="password" value={regForm.confirm}
                      onChange={(e) => { setRegForm((p) => ({ ...p, confirm: e.target.value })); setRegErrs((p) => ({ ...p, confirm: '' })); }}
                      placeholder="Repeat password"
                      className={inputCls(regErrs.confirm)} />
                  </div>
                  {regErrs.confirm && <p className="text-red-500 text-xs mt-1">{regErrs.confirm}</p>}
                </div>

                {regMsg && (
                  <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl">
                    <p className="text-red-600 dark:text-red-400 text-sm">⚠ {regMsg}</p>
                  </div>
                )}

                <button type="submit" disabled={busy}
                  className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-500 hover:to-teal-500 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-500/25">
                  {busy ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full loader" /> Creating...</> : 'Create Account'}
                </button>

                <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                  Already have an account?{' '}
                  <button onClick={() => setTab('login')} className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
                    Sign in
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-6">
          EduTrack &copy; {new Date().getFullYear()} — All data stored locally
        </p>
      </div>
    </div>
  );
}
