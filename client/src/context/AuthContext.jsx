import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [progressSummary, setProgressSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [streakModalOpen, setStreakModalOpen] = useState(false);
  const [streakToast, setStreakToast] = useState(null);
  const [pendingProblem, setPendingProblem] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, subtext = '') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setStreakToast({ id: Date.now(), message, subtext });
    toastTimerRef.current = setTimeout(() => {
      setStreakToast(null);
    }, 4800);
  }, []);

  const loadProgress = useCallback(async () => {
    try {
      const summary = await api.getProgress();
      setProgressSummary(summary);
      return summary;
    } catch {
      return null;
    }
  }, []);

  const restoreSession = useCallback(async () => {
    const token = localStorage.getItem('bytesight_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { user: me } = await api.getMe();
      setUser(me);
      await loadProgress();
    } catch {
      localStorage.removeItem('bytesight_token');
      setUser(null);
      setProgressSummary(null);
    } finally {
      setLoading(false);
    }
  }, [loadProgress]);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    localStorage.setItem('bytesight_token', data.token);
    setUser(data.user);
    await loadProgress();
    setAuthModalOpen(false);
    return data.user;
  };

  const register = async (name, email, password) => {
    const data = await api.register({ name, email, password });
    localStorage.setItem('bytesight_token', data.token);
    setUser(data.user);
    await loadProgress();
    setAuthModalOpen(false);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('bytesight_token');
    localStorage.removeItem('bytesight_local_session');
    setUser(null);
    setProgressSummary(null);
    setPendingProblem(null);
  };

  const updateProblemProgress = useCallback(
    async (problemId, payload) => {
      if (!user) {
        setAuthModalOpen(true);
        return null;
      }
      const prevCompleted = progressSummary?.streak?.completedToday;
      const prevStreakCount = progressSummary?.streak?.current || 0;
      const updatedSummary = await api.updateProblemProgress(problemId, payload);
      setProgressSummary(updatedSummary);
      setUser((prev) =>
        prev
          ? {
              ...prev,
              problemProgress: updatedSummary.problemProgress,
              streak: updatedSummary.streak,
            }
          : prev
      );

      if (payload.status === 'Solved') {
        const nextStreak = updatedSummary.streak?.current || 1;
        if (!prevCompleted || nextStreak > prevStreakCount) {
          showToast(
            `Daily Streak Updated: ${nextStreak} Day${nextStreak === 1 ? '' : 's'}!`,
            'Today’s coding activity is locked in.'
          );
        } else {
          showToast('Problem marked Solved!', `Streak active today (${nextStreak}d)`);
        }
        setPendingProblem((curr) => (curr && curr.id === problemId ? null : curr));
      }

      return updatedSummary;
    },
    [progressSummary?.streak?.completedToday, progressSummary?.streak?.current, showToast, user]
  );

  const syncLeetCode = useCallback(
    async (usernameInput, silent = false) => {
      if (!user) {
        if (!silent) setAuthModalOpen(true);
        return null;
      }
      const res = await api.syncLeetCode(usernameInput);
      setProgressSummary(res);
      setUser((prev) =>
        prev
          ? {
              ...prev,
              leetcodeUsername: res.leetcodeUsername,
              problemProgress: res.problemProgress,
              streak: res.streak,
            }
          : prev
      );

      const { newlySolvedCount, solvedTodayOnLeetCode } = res.syncReport || {};
      if (newlySolvedCount > 0 || solvedTodayOnLeetCode) {
        showToast(
          `Synced from LeetCode (${res.streak?.current || 0}d Streak!)`,
          newlySolvedCount > 0
            ? `Auto-marked ${newlySolvedCount} newly solved problem(s).`
            : 'Today’s LeetCode submission verified!'
        );
      } else if (!silent) {
        showToast('LeetCode Sync Complete', 'All recent submissions are up to date.');
      }
      return res;
    },
    [showToast, user]
  );

  const toggleVideoWatched = async (videoId) => {
    if (!user) {
      setAuthModalOpen(true);
      return null;
    }
    const prevCompleted = progressSummary?.streak?.completedToday;
    const res = await api.toggleVideoWatched(videoId);
    setUser((prev) =>
      prev
        ? {
            ...prev,
            watchedVideos: res.watchedVideos,
            streak: res.streak || prev.streak,
          }
        : prev
    );
    setProgressSummary((prev) =>
      prev
        ? {
            ...prev,
            watchedVideos: res.watchedVideos,
            streak: res.streak || prev.streak,
          }
        : prev
    );

    if (res.watched && !prevCompleted && res.streak?.completedToday) {
      showToast(
        `Daily Streak Updated: ${res.streak.current} Day${res.streak.current === 1 ? '' : 's'}!`,
        'Lecture completed today.'
      );
    }
    return res;
  };

  const trackLeetCodeLaunch = useCallback(
    (problem) => {
      if (!user) return;
      setPendingProblem({
        id: problem._id || problem.id,
        title: problem.title,
        launchedAt: Date.now(),
      });
    },
    [user]
  );

  // Auto-sync when returning to the ByteSight tab after launching a LeetCode problem
  useEffect(() => {
    if (!user || !pendingProblem) return;

    const handleReturn = async () => {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      if (user.leetcodeUsername) {
        try {
          const res = await syncLeetCode(user.leetcodeUsername, true);
          const isNowSolved = res?.problemProgress?.some(
            (p) => String(p.problemId) === String(pendingProblem.id) && p.status === 'Solved'
          );
          if (isNowSolved) {
            setPendingProblem(null);
          }
        } catch {
          // Keep manual quick-confirm banner visible if auto-sync fails
        }
      }
    };

    window.addEventListener('focus', handleReturn);
    document.addEventListener('visibilitychange', handleReturn);
    return () => {
      window.removeEventListener('focus', handleReturn);
      document.removeEventListener('visibilitychange', handleReturn);
    };
  }, [pendingProblem, syncLeetCode, user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        progressSummary,
        loading,
        authModalOpen,
        setAuthModalOpen,
        streakModalOpen,
        setStreakModalOpen,
        streakToast,
        setStreakToast,
        pendingProblem,
        setPendingProblem,
        trackLeetCodeLaunch,
        login,
        register,
        logout,
        loadProgress,
        updateProblemProgress,
        syncLeetCode,
        toggleVideoWatched,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
