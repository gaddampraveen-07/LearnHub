import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { Toast } from './components/common/Toast';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

import { HomePage } from './pages/HomePage';
import { CourseDetailsPage } from './pages/CourseDetailsPage';
import { MyLearningPage } from './pages/MyLearningPage';
import { LessonPage } from './pages/LessonPage';
import { QuizPage } from './pages/QuizPage';
import { BookmarksPage } from './pages/BookmarksPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotFoundPage } from './pages/NotFoundPage';

// Manage conditional chrome (hide footer on immersive lesson player; hide nav/footer on auth pages)
const AppLayout = ({ children }) => {
  const location = useLocation();
  const isLessonPlayer = location.pathname.startsWith('/learn/');
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {!isAuthPage && <Navbar />}
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      {!isLessonPlayer && !isAuthPage && <Footer />}
      <Toast />
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <Router>
          <AppLayout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/courses/:courseId" element={<CourseDetailsPage />} />
              <Route
                path="/my-learning"
                element={
                  <ProtectedRoute>
                    <MyLearningPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bookmarks"
                element={
                  <ProtectedRoute>
                    <BookmarksPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route path="/learn/:courseId/:lessonId" element={<LessonPage />} />
              <Route
                path="/courses/:courseId/quiz/:quizId"
                element={
                  <ProtectedRoute>
                    <QuizPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </AppLayout>
        </Router>
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
