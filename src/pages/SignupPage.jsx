import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { PasswordInput } from '../components/auth/PasswordInput';
import { isValidEmail } from '../utils/auth';
import {
  GraduationCap,
  ArrowLeft,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

const ROLE_OPTIONS = [
  'Student',
  'Software Engineer',
  'Product Designer',
  'Data Analyst',
  'Career Switcher',
  'Other',
];

export const SignupPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signup } = useAuth();
  const { showToast } = useApp();

  const fromPath = location.state?.from
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/my-learning';

  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'Student',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Enter your full name (at least 2 characters).');
      return;
    }
    if (!isValidEmail(form.email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const result = await signup({
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    showToast(`Account created. Welcome to LearnHub, ${result.user.name.split(' ')[0]}!`, 'success');
    navigate(fromPath, { replace: true });
  };

  return (
    <div className="min-h-screen bg-white grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand Column */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-slate-900 text-slate-100 p-10 xl:p-14 border-r border-slate-800">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <GraduationCap className="w-5 h-5 stroke-[2.2]" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Learn<span className="text-indigo-400">Hub</span>
            </span>
          </Link>

          <div className="mt-16 max-w-sm">
            <h2 className="text-2xl xl:text-3xl font-bold tracking-tight text-white leading-snug">
              Build a personal learning workspace in seconds.
            </h2>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed">
              Create your account to enroll in courses, bookmark tracks for later, and keep your quiz scores separate from other learners on this device.
            </p>

            <div className="mt-10 space-y-4">
              {[
                {
                  title: '12+ technical courses',
                  detail: 'Web dev, Python, data engineering, cloud, mobile, and UI/UX.',
                },
                {
                  title: 'Real progress tracking',
                  detail: 'Lesson completions and resume states persist across refreshes.',
                },
                {
                  title: 'Hands-on quizzes',
                  detail: 'Instant grading with explanations for every answer option.',
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-1" />
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="pt-8 border-t border-slate-800 text-xs text-slate-500">
          Free local account — no credit card or external server required.
        </p>
      </div>

      {/* Right Form Column */}
      <div className="lg:col-span-7 flex flex-col min-h-screen">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 sm:px-10 py-5 border-b border-slate-100">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to catalog</span>
          </Link>

          <Link to="/" className="flex lg:hidden items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <GraduationCap className="w-4 h-4" />
            </div>
            <span className="text-base font-bold text-slate-900">
              Learn<span className="text-indigo-600">Hub</span>
            </span>
          </Link>

          <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500">
            <span>Already have an account?</span>
            <Link
              to="/login"
              state={location.state}
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Sign in
            </Link>
          </div>
        </div>

        {/* Form Container */}
        <div className="flex-1 flex items-center justify-center px-6 sm:px-10 py-10">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Create your account
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Start fresh with your own enrollments, bookmarks, and progress.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-sm text-rose-800"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Jordan Rivera"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-role"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Role
                </label>
                <select
                  id="signup-role"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-500/20"
                >
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <PasswordInput
                  id="signup-password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  showStrength
                />
              </div>

              <div>
                <label
                  htmlFor="signup-confirm"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Confirm password
                </label>
                <PasswordInput
                  id="signup-confirm"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  error={
                    form.confirmPassword && form.confirmPassword !== form.password
                      ? 'Mismatch'
                      : ''
                  }
                />
                {form.confirmPassword && form.confirmPassword !== form.password && (
                  <p className="mt-1.5 text-xs text-rose-600">Passwords do not match.</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating account...</span>
                  </>
                ) : (
                  <span>Create account</span>
                )}
              </button>
            </form>

            <p className="mt-5 text-[11px] text-slate-400 leading-relaxed">
              By creating an account, your profile and hashed password are stored only in this browser’s local storage.
            </p>

            <p className="mt-6 text-center text-sm text-slate-500 sm:hidden">
              Already have an account?{' '}
              <Link
                to="/login"
                state={location.state}
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
