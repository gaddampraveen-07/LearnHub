import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { PasswordInput } from '../components/auth/PasswordInput';
import { getInitials } from '../utils/auth';
import {
  User,
  Lock,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Loader2,
  BookOpen,
  Bookmark,
  Trophy,
} from 'lucide-react';

const ROLE_OPTIONS = [
  'Student',
  'Software Engineer',
  'Product Designer',
  'Data Analyst',
  'Career Switcher',
  'Other',
];

export const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, updateProfile, changePassword, logout } = useAuth();
  const {
    courses,
    enrolledCourseIds,
    bookmarkedCourseIds,
    quizResults,
    calculateCourseProgress,
    showToast,
  } = useApp();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    role: user?.role || 'Student',
    bio: user?.bio || '',
  });
  const [profileStatus, setProfileStatus] = useState({ type: '', message: '' });

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwStatus, setPwStatus] = useState({ type: '', message: '' });
  const [pwSubmitting, setPwSubmitting] = useState(false);

  const stats = useMemo(() => {
    const enrolled = courses.filter((c) => enrolledCourseIds.includes(c.id));
    const completedCourses = enrolled.filter((c) => calculateCourseProgress(c).isCompleted).length;
    const passedQuizzes = Object.values(quizResults).filter((r) => r?.passed).length;

    return {
      enrolled: enrolled.length,
      completedCourses,
      bookmarks: bookmarkedCourseIds.length,
      passedQuizzes,
    };
  }, [courses, enrolledCourseIds, bookmarkedCourseIds, quizResults, calculateCourseProgress]);

  const handleProfileSave = (e) => {
    e.preventDefault();
    setProfileStatus({ type: '', message: '' });

    const res = updateProfile(profileForm);
    if (!res.ok) {
      setProfileStatus({ type: 'error', message: res.error });
      return;
    }

    setProfileStatus({ type: 'success', message: 'Profile updated.' });
    showToast('Profile saved.', 'success');
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setPwStatus({ type: '', message: '' });

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwStatus({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    setPwSubmitting(true);
    const res = await changePassword({
      currentPassword: pwForm.currentPassword,
      newPassword: pwForm.newPassword,
    });
    setPwSubmitting(false);

    if (!res.ok) {
      setPwStatus({ type: 'error', message: res.error });
      return;
    }

    setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setPwStatus({ type: 'success', message: 'Password updated successfully.' });
    showToast('Password updated.', 'success');
  };

  const handleLogout = () => {
    logout();
    showToast('You have been signed out.', 'info');
    navigate('/');
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      })
    : '';

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-subtle">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-xl font-bold shrink-0">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
                    {user?.name}
                  </h1>
                  {user?.isDemo && (
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-600">
                      Demo account
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-500 truncate">{user?.email}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {user?.role}
                  {memberSince ? ` · Joined ${memberSince}` : ''}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 transition-colors self-start sm:self-center"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign out</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Enrolled</span>
              </div>
              <span className="text-xl font-bold text-slate-900">{stats.enrolled}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Completed</span>
              </div>
              <span className="text-xl font-bold text-slate-900">{stats.completedCourses}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                <Bookmark className="w-3.5 h-3.5" />
                <span>Bookmarks</span>
              </div>
              <span className="text-xl font-bold text-slate-900">{stats.bookmarks}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                <Trophy className="w-3.5 h-3.5" />
                <span>Quizzes passed</span>
              </div>
              <span className="text-xl font-bold text-slate-900">{stats.passedQuizzes}</span>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-subtle">
          <div className="flex items-center gap-2.5 mb-6">
            <User className="w-5 h-5 text-slate-500" />
            <h2 className="text-lg font-bold text-slate-900">Profile details</h2>
          </div>

          {profileStatus.message && (
            <div
              className={`mb-5 p-3 rounded-xl border text-sm flex items-center gap-2 ${
                profileStatus.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {profileStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{profileStatus.message}</span>
            </div>
          )}

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-role"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Role
                </label>
                <select
                  id="profile-role"
                  value={profileForm.role}
                  onChange={(e) => setProfileForm((p) => ({ ...p, role: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-500/20"
                >
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Email address
              </label>
              <input
                id="profile-email"
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label
                htmlFor="profile-bio"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Short bio
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                value={profileForm.bio}
                onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Tell us what you’re focusing on learning..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-500/20 resize-none"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
              >
                Save changes
              </button>
            </div>
          </form>
        </section>

        {/* Password Form */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-subtle">
          <div className="flex items-center gap-2.5 mb-6">
            <Lock className="w-5 h-5 text-slate-500" />
            <h2 className="text-lg font-bold text-slate-900">Change password</h2>
          </div>

          {pwStatus.message && (
            <div
              className={`mb-5 p-3 rounded-xl border text-sm flex items-center gap-2 ${
                pwStatus.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {pwStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{pwStatus.message}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSave} className="space-y-4 max-w-md">
            <div>
              <label
                htmlFor="pw-current"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Current password
              </label>
              <PasswordInput
                id="pw-current"
                name="currentPassword"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
                autoComplete="current-password"
              />
            </div>

            <div>
              <label
                htmlFor="pw-new"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                New password
              </label>
              <PasswordInput
                id="pw-new"
                name="newPassword"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                showStrength
              />
            </div>

            <div>
              <label
                htmlFor="pw-confirm"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Confirm new password
              </label>
              <PasswordInput
                id="pw-confirm"
                name="confirmPassword"
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                autoComplete="new-password"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={pwSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-sm font-semibold transition-colors"
              >
                {pwSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Update password</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};
