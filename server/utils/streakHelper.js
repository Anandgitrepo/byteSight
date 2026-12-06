/**
 * Formats a Date as YYYY-MM-DD in local server time (or UTC-offset-safe ISO date).
 */
export const formatDateKey = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getTodayAndYesterday = () => {
  const now = new Date();
  const today = formatDateKey(now);
  const yestDate = new Date(now);
  yestDate.setDate(now.getDate() - 1);
  const yesterday = formatDateKey(yestDate);
  return { today, yesterday };
};

/**
 * Records one unit of DSA learning activity for a given date (defaults to today)
 * and updates current/longest streak.
 */
export const recordUserActivity = (user, dateStr = null) => {
  const { today, yesterday } = getTodayAndYesterday();
  const targetDate = dateStr || today;

  if (!Array.isArray(user.activityLog)) {
    user.activityLog = [];
  }

  const existingDay = user.activityLog.find((entry) => entry.date === targetDate);
  if (existingDay) {
    existingDay.count += 1;
  } else {
    user.activityLog.push({ date: targetDate, count: 1 });
    user.activityLog.sort((a, b) => a.date.localeCompare(b.date));
  }

  // Keep only most recent 180 active days to keep user document compact
  if (user.activityLog.length > 180) {
    user.activityLog = user.activityLog.slice(-180);
  }

  if (!user.streak) {
    user.streak = { current: 0, longest: 0, lastActiveDate: null };
  }

  // Only advance current streak when recording today's or newer activity
  if (!dateStr || targetDate === today) {
    const last = user.streak.lastActiveDate;
    if (last === today) {
      // Already active today; streak count stays unchanged
    } else if (last === yesterday) {
      user.streak.current = (user.streak.current || 0) + 1;
    } else {
      user.streak.current = 1;
    }

    user.streak.longest = Math.max(user.streak.longest || 0, user.streak.current);
    user.streak.lastActiveDate = today;
  } else if (targetDate === yesterday && !user.streak.lastActiveDate) {
    user.streak.current = 1;
    user.streak.longest = Math.max(user.streak.longest || 0, 1);
    user.streak.lastActiveDate = yesterday;
  }
};

/**
 * Computes effective streak state without mutating the database.
 */
export const getStreakSnapshot = (user) => {
  const { today, yesterday } = getTodayAndYesterday();
  const raw = user?.streak || { current: 0, longest: 0, lastActiveDate: null };
  const last = raw.lastActiveDate;
  const isAlive = last === today || last === yesterday;

  return {
    current: isAlive ? raw.current || 0 : 0,
    longest: raw.longest || 0,
    lastActiveDate: last || null,
    completedToday: last === today,
    totalActiveDays: Array.isArray(user?.activityLog) ? user.activityLog.length : 0,
    activityLog: Array.isArray(user?.activityLog) ? user.activityLog : [],
  };
};
