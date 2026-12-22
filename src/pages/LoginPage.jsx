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
  BookOpen,
} from 'lucide-react';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, demoCredentials } = useAuth();
  const { showToast } = useApp();

  const fromPath = location.state?.from
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/my-learning';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }

    setSubmitting(true);
    const result = await login({ email, password, rememberMe });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    showToast(`Welcome back, ${result.user.name.split(' ')[0]}.`, 'success');
    navigate(fromPath, { replace: true });
  };

  const handleFillDemo = () => {
    setEmail(demoCredentials.email);
    setPassword(demoCredentials.password);
    setRememberMe(true);
    setError('');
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
              Pick up right where you left off.
            </h2>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed">
              Your enrolled courses, completed lessons, bookmarks, and quiz scores stay synced to your profile in this browser.
            </p>

            <ul className="mt-8 space-y-3.5 text-sm text-slate-300">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>Resume lessons across React, Python, Design Systems, and Data Science</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>Separate workspace and progress history for each account</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>Track section quizzes and review full explanations anytime</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800">
          <blockquote className="text-sm text-slate-300 leading-relaxed">
            “Having structured lessons with actual code and short checks right inside the syllabus kept me finishing courses instead of abandoning tabs.”
          </blockquote>
          <div className="mt-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center text-xs font-semibold">
              PK
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Priya Kulkarni</p>
              <p className="text-xs text-slate-400">Frontend Engineer, Stripe</p>
            </div>
          </div>
        </div>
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
            <span>New here?</span>
            <Link
              to="/signup"
              state={location.state}
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Create account
            </Link>
          </div>
        </div>

        {/* Form Container */}
        <div className="flex-1 flex items-center justify-center px-6 sm:px-10 py-10">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Sign in to LearnHub
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                {location.state?.from
                  ? 'Sign in to continue to that page.'
                  : 'Enter your account details to access your courses.'}
              </p>
            </div>

            {isAuthenticated && (
              <div className="mb-6 p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2 text-indigo-900">
                  <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>You’re already signed in.</span>
                </div>
                <Link
                  to="/my-learning"
                  className="text-xs font-semibold text-indigo-700 hover:underline whitespace-nowrap"
                >
                  Go to dashboard
                </Link>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-sm text-rose-800"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Password
                  </label>
                </div>
                <PasswordInput
                  id="login-password"
                  name="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Keep me signed in</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Sign in</span>
                )}
              </button>
            </form>

            {/* Demo account helper */}
            <div className="mt-7 pt-6 border-t border-slate-200">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-700">
                      Try with demo account
                    </p>
                    <p className="text-xs text-slate-500 mt-1 font-mono truncate">
                      {demoCredentials.email}
                    </p>
                    <p className="text-xs text-slate-500 font-mono">
                      {demoCredentials.password}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillDemo}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
                  >
                    Fill in
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3 leading-relaxed">
                Authentication runs locally in your browser using <code className="font-mono text-slate-500">localStorage</code>. No data is sent to a server.
              </p>
            </div>

            <p className="mt-6 text-center text-sm text-slate-500 sm:hidden">
              Don’t have an account?{' '}
              <Link
                to="/signup"
                state={location.state}
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
