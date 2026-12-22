import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { sampleCourses } from '../data/courses';
import { sampleQuizzes } from '../data/quizzes';
import { calculateCourseProgress, getAllLessons } from '../utils/progress';
import { useAuth, DEMO_ACCOUNT } from './AuthContext';

const AppContext = createContext();

const LEGACY_KEYS = {
  ENROLLED: 'learnhub_enrolled_courses_v1',
  BOOKMARKS: 'learnhub_bookmarks_v1',
  COMPLETED_LESSONS: 'learnhub_completed_lessons_v1',
  LAST_ACCESSED: 'learnhub_last_accessed_v1',
  QUIZ_RESULTS: 'learnhub_quiz_results_v1',
};

const USER_DATA_PREFIX = 'learnhub_user_data_v1_';

const EMPTY_USER_DATA = {
  enrolledCourseIds: [],
  bookmarkedCourseIds: [],
  completedLessons: {},
  lastAccessedLessons: {},
  quizResults: {},
};

const DEMO_DEFAULT_DATA = {
  enrolledCourseIds: ['course-react-fullstack'],
  bookmarkedCourseIds: ['course-uiux-pro', 'course-system-design'],
  completedLessons: {
    'course-react-fullstack': ['les-react-101'],
  },
  lastAccessedLessons: {
    'course-react-fullstack': 'les-react-102',
  },
  quizResults: {},
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function loadUserData(userId) {
  if (!userId) return EMPTY_USER_DATA;

  const key = `${USER_DATA_PREFIX}${userId}`;
  const stored = readJson(key, null);
  if (stored) {
    return {
      enrolledCourseIds: stored.enrolledCourseIds || [],
      bookmarkedCourseIds: stored.bookmarkedCourseIds || [],
      completedLessons: stored.completedLessons || {},
      lastAccessedLessons: stored.lastAccessedLessons || {},
      quizResults: stored.quizResults || {},
    };
  }

  // Migrate legacy single-user storage onto the demo account on first load
  if (userId === DEMO_ACCOUNT.id) {
    const migrated = {
      enrolledCourseIds: readJson(LEGACY_KEYS.ENROLLED, DEMO_DEFAULT_DATA.enrolledCourseIds),
      bookmarkedCourseIds: readJson(LEGACY_KEYS.BOOKMARKS, DEMO_DEFAULT_DATA.bookmarkedCourseIds),
      completedLessons: readJson(LEGACY_KEYS.COMPLETED_LESSONS, DEMO_DEFAULT_DATA.completedLessons),
      lastAccessedLessons: readJson(LEGACY_KEYS.LAST_ACCESSED, DEMO_DEFAULT_DATA.lastAccessedLessons),
      quizResults: readJson(LEGACY_KEYS.QUIZ_RESULTS, DEMO_DEFAULT_DATA.quizResults),
    };
    try {
      localStorage.setItem(key, JSON.stringify(migrated));
    } catch (e) {
      console.warn('Storage migration failed:', e);
    }
    return migrated;
  }

  return EMPTY_USER_DATA;
}

function saveUserData(userId, data) {
  if (!userId) return;
  try {
    localStorage.setItem(`${USER_DATA_PREFIX}${userId}`, JSON.stringify(data));
  } catch (e) {
    console.warn('Storage sync failed:', e);
  }
}

export const AppProvider = ({ children }) => {
  const { user } = useAuth();
  const activeUserId = user?.id || null;

  const [userData, setUserData] = useState(EMPTY_USER_DATA);
  const [loadedForUserId, setLoadedForUserId] = useState(null);

  // Load scoped state whenever active user changes
  useEffect(() => {
    const nextData = loadUserData(activeUserId);
    setUserData(nextData);
    setLoadedForUserId(activeUserId);
  }, [activeUserId]);

  // Persist scoped state changes for the currently loaded user
  useEffect(() => {
    if (activeUserId && loadedForUserId === activeUserId) {
      saveUserData(activeUserId, userData);
    }
  }, [activeUserId, loadedForUserId, userData]);

  const {
    enrolledCourseIds,
    bookmarkedCourseIds,
    completedLessons,
    lastAccessedLessons,
    quizResults,
  } = userData;

  // Toast / notification system
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }, []);

  const closeToast = useCallback(() => setToast(null), []);

  // Actions
  const enrollCourse = useCallback(
    (courseId) => {
      if (!activeUserId) {
        showToast('Please sign in to enroll in this course.', 'info');
        return false;
      }

      if (enrolledCourseIds.includes(courseId)) {
        showToast('You are already enrolled in this course!', 'info');
        return false;
      }

      const course = sampleCourses.find((c) => c.id === courseId);
      const firstLessonId = course ? getAllLessons(course)[0]?.id : null;

      setUserData((prev) => {
        if (prev.enrolledCourseIds.includes(courseId)) return prev;
        return {
          ...prev,
          enrolledCourseIds: [...prev.enrolledCourseIds, courseId],
          lastAccessedLessons: firstLessonId
            ? { ...prev.lastAccessedLessons, [courseId]: firstLessonId }
            : prev.lastAccessedLessons,
        };
      });

      showToast('Successfully enrolled! Happy learning.', 'success');
      return true;
    },
    [activeUserId, enrolledCourseIds, showToast]
  );

  const isEnrolled = useCallback(
    (courseId) => {
      return enrolledCourseIds.includes(courseId);
    },
    [enrolledCourseIds]
  );

  const toggleBookmark = useCallback(
    (courseId) => {
      if (!activeUserId) {
        showToast('Please sign in to bookmark courses.', 'info');
        return false;
      }

      const alreadyBookmarked = bookmarkedCourseIds.includes(courseId);
      setUserData((prev) => ({
        ...prev,
        bookmarkedCourseIds: prev.bookmarkedCourseIds.includes(courseId)
          ? prev.bookmarkedCourseIds.filter((id) => id !== courseId)
          : [...prev.bookmarkedCourseIds, courseId],
      }));

      if (alreadyBookmarked) {
        showToast('Removed course from bookmarks.', 'info');
      } else {
        showToast('Course bookmarked!', 'success');
      }
      return true;
    },
    [activeUserId, bookmarkedCourseIds, showToast]
  );

  const isBookmarked = useCallback(
    (courseId) => {
      return bookmarkedCourseIds.includes(courseId);
    },
    [bookmarkedCourseIds]
  );

  const markLessonComplete = useCallback(
    (courseId, lessonId) => {
      if (!activeUserId) return;
      setUserData((prev) => {
        const existing = prev.completedLessons[courseId] || [];
        if (existing.includes(lessonId)) return prev;
        return {
          ...prev,
          completedLessons: {
            ...prev.completedLessons,
            [courseId]: [...existing, lessonId],
          },
        };
      });
    },
    [activeUserId]
  );

  const markLessonIncomplete = useCallback(
    (courseId, lessonId) => {
      if (!activeUserId) return;
      setUserData((prev) => {
        const existing = prev.completedLessons[courseId] || [];
        return {
          ...prev,
          completedLessons: {
            ...prev.completedLessons,
            [courseId]: existing.filter((id) => id !== lessonId),
          },
        };
      });
    },
    [activeUserId]
  );

  const toggleLessonCompletion = useCallback(
    (courseId, lessonId) => {
      if (!activeUserId) {
        showToast('Sign in to track your lesson progress.', 'info');
        return false;
      }
      const isCompleted = (completedLessons[courseId] || []).includes(lessonId);
      if (isCompleted) {
        markLessonIncomplete(courseId, lessonId);
      } else {
        markLessonComplete(courseId, lessonId);
      }
      return true;
    },
    [activeUserId, completedLessons, markLessonComplete, markLessonIncomplete, showToast]
  );

  const isLessonCompleted = useCallback(
    (courseId, lessonId) => {
      return Boolean(completedLessons[courseId]?.includes(lessonId));
    },
    [completedLessons]
  );

  const recordLessonAccess = useCallback(
    (courseId, lessonId) => {
      if (!activeUserId) return;
      setUserData((prev) => {
        if (prev.lastAccessedLessons[courseId] === lessonId) return prev;
        return {
          ...prev,
          lastAccessedLessons: {
            ...prev.lastAccessedLessons,
            [courseId]: lessonId,
          },
        };
      });
    },
    [activeUserId]
  );

  const saveQuizResult = useCallback(
    (quizId, result) => {
      if (!activeUserId) return;
      setUserData((prev) => ({
        ...prev,
        quizResults: {
          ...prev.quizResults,
          [quizId]: {
            ...result,
            completedAt: new Date().toISOString(),
          },
        },
      }));
    },
    [activeUserId]
  );

  const getQuizResult = useCallback(
    (quizId) => {
      return quizResults[quizId] || null;
    },
    [quizResults]
  );

  const resetCourseProgress = useCallback(
    (courseId) => {
      if (!activeUserId) return;
      setUserData((prev) => {
        const updated = { ...prev.completedLessons };
        delete updated[courseId];
        return { ...prev, completedLessons: updated };
      });
      showToast('Course progress reset.', 'info');
    },
    [activeUserId, showToast]
  );

  const getCourseById = useCallback((courseId) => {
    return sampleCourses.find((c) => c.id === courseId) || null;
  }, []);

  const getQuizById = useCallback((quizId) => {
    return sampleQuizzes[quizId] || null;
  }, []);

  const value = {
    courses: sampleCourses,
    quizzes: sampleQuizzes,
    enrolledCourseIds,
    bookmarkedCourseIds,
    completedLessons,
    lastAccessedLessons,
    quizResults,
    toast,
    showToast,
    closeToast,
    enrollCourse,
    isEnrolled,
    toggleBookmark,
    isBookmarked,
    markLessonComplete,
    markLessonIncomplete,
    toggleLessonCompletion,
    isLessonCompleted,
    recordLessonAccess,
    saveQuizResult,
    getQuizResult,
    resetCourseProgress,
    getCourseById,
    getQuizById,
    calculateCourseProgress: (course) => calculateCourseProgress(course, completedLessons),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
