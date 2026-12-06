import catalog from './fallbackData.json';

const USERS_KEY = 'bytesight_local_users';
const SESSION_KEY = 'bytesight_local_session';

const formatDateKey = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getTodayAndYesterday = () => {
  const now = new Date();
  const today = formatDateKey(now);
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  return { today, yesterday: formatDateKey(y) };
};

const loadUsers = () => {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const { yesterday } = getTodayAndYesterday();
  const demo = [
    {
      id: 'demo-user-1',
      name: 'Alex Rivera',
      email: 'demo@bytesight.dev',
      password: 'bytesight123',
      leetcodeUsername: '',
      problemProgress: [
        {
          problemId: catalog.problems[0]?._id,
          status: 'Solved',
          notes: 'Store num -> index in a hash map; check complement (target - num) in O(1).',
          updatedAt: new Date().toISOString(),
        },
      ].filter((p) => p.problemId),
      watchedVideos: [catalog.videos[0]?._id].filter(Boolean),
      streak: { current: 6, longest: 9, lastActiveDate: yesterday },
      activityLog: [6, 5, 4, 3, 2, 1].map((ago, idx) => {
        const d = new Date();
        d.setDate(d.getDate() - ago);
        return { date: formatDateKey(d), count: (idx % 2) + 1 };
      }),
    },
  ];
  localStorage.setItem(USERS_KEY, JSON.stringify(demo));
  return demo;
};

const saveUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));

const getCurrentUser = () => {
  const email = localStorage.getItem(SESSION_KEY);
  if (!email) return null;
  const users = loadUsers();
  return users.find((u) => u.email === email) || null;
};

const computeStreakSnapshot = (user) => {
  const { today, yesterday } = getTodayAndYesterday();
  const raw = user?.streak || { current: 0, longest: 0, lastActiveDate: null };
  const isAlive = raw.lastActiveDate === today || raw.lastActiveDate === yesterday;
  return {
    current: isAlive ? raw.current || 0 : 0,
    longest: raw.longest || 0,
    lastActiveDate: raw.lastActiveDate || null,
    completedToday: raw.lastActiveDate === today,
    totalActiveDays: (user?.activityLog || []).length,
    activityLog: user?.activityLog || [],
  };
};

const recordActivity = (user) => {
  const { today, yesterday } = getTodayAndYesterday();
  user.activityLog = user.activityLog || [];
  const existing = user.activityLog.find((e) => e.date === today);
  if (existing) existing.count += 1;
  else user.activityLog.push({ date: today, count: 1 });

  user.streak = user.streak || { current: 0, longest: 0, lastActiveDate: null };
  if (user.streak.lastActiveDate === today) {
    // already counted today
  } else if (user.streak.lastActiveDate === yesterday) {
    user.streak.current = (user.streak.current || 0) + 1;
  } else {
    user.streak.current = 1;
  }
  user.streak.longest = Math.max(user.streak.longest || 0, user.streak.current);
  user.streak.lastActiveDate = today;
};

const getDailyChallenge = () => {
  const problems = catalog.problems;
  if (!problems.length) return null;
  const todayKey = formatDateKey(new Date());
  let hash = 0;
  for (let i = 0; i < todayKey.length; i++) {
    hash = (hash * 31 + todayKey.charCodeAt(i)) >>> 0;
  }
  return { date: todayKey, problem: problems[hash % problems.length] };
};

const buildProgressSummary = (user) => {
  const statusMap = new Map();
  for (const p of user.problemProgress || []) statusMap.set(String(p.problemId), p);

  let solvedCount = 0;
  let revisitCount = 0;
  const topicMap = new Map();

  for (const t of catalog.topics) {
    topicMap.set(t._id, {
      topicId: t._id,
      name: t.name,
      slug: t.slug,
      total: 0,
      solved: 0,
      revisit: 0,
      percentage: 0,
    });
  }

  for (const prob of catalog.problems) {
    const tid = prob.topicId?._id || prob.topicId;
    const stat = topicMap.get(tid);
    const status = statusMap.get(prob._id)?.status || 'Unsolved';
    if (stat) {
      stat.total += 1;
      if (status === 'Solved') stat.solved += 1;
      if (status === 'Revisit') stat.revisit += 1;
    }
    if (status === 'Solved') solvedCount += 1;
    if (status === 'Revisit') revisitCount += 1;
  }

  const topicBreakdown = Array.from(topicMap.values())
    .filter((t) => t.total > 0)
    .map((t) => ({ ...t, percentage: Math.round((t.solved / t.total) * 100) }));

  const totalProblems = catalog.problems.length;
  return {
    totalProblems,
    solvedCount,
    revisitCount,
    completionPercentage: totalProblems ? Math.round((solvedCount / totalProblems) * 100) : 0,
    topicBreakdown,
    problemProgress: user.problemProgress || [],
    watchedVideos: user.watchedVideos || [],
    leetcodeUsername: user.leetcodeUsername || '',
    streak: computeStreakSnapshot(user),
    dailyChallenge: getDailyChallenge(),
  };
};

export const fallbackStore = {
  getTopics: () => catalog.topics,
  getAlgorithms: ({ category, search } = {}) => {
    return catalog.algorithms.filter((a) => {
      if (category && category !== 'All' && a.category !== category) return false;
      if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          a.title.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.explanation.toLowerCase().includes(q) ||
          (a.analogy || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  },
  getAlgorithmById: (id) => catalog.algorithms.find((a) => a._id === id) || null,
  getProblems: ({ topic, difficulty, search } = {}) => {
    return catalog.problems.filter((p) => {
      if (topic && topic !== 'all' && p.topicId?.slug !== topic && p.topicId?._id !== topic) return false;
      if (difficulty && difficulty !== 'All' && p.difficulty !== difficulty) return false;
      if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        return p.title.toLowerCase().includes(q) || p.patternTag.toLowerCase().includes(q);
      }
      return true;
    });
  },
  getVideos: ({ topic } = {}) => {
    return catalog.videos.filter((v) => {
      if (topic && topic !== 'all' && v.topicId?.slug !== topic && v.topicId?._id !== topic) return false;
      return true;
    });
  },
  getDailyChallenge,
  register: ({ name, email, password }) => {
    const users = loadUsers();
    const norm = email.trim().toLowerCase();
    if (users.some((u) => u.email === norm)) throw new Error('An account with this email already exists.');
    const newUser = {
      id: `local-${Date.now()}`,
      name: name.trim(),
      email: norm,
      password,
      leetcodeUsername: '',
      problemProgress: [],
      watchedVideos: [],
      streak: { current: 0, longest: 0, lastActiveDate: null },
      activityLog: [],
    };
    users.push(newUser);
    saveUsers(users);
    localStorage.setItem(SESSION_KEY, norm);
    return {
      token: `local-token-${norm}`,
      user: { ...newUser, streak: computeStreakSnapshot(newUser) },
    };
  },
  login: ({ email, password }) => {
    const users = loadUsers();
    const norm = email.trim().toLowerCase();
    const user = users.find((u) => u.email === norm && u.password === password);
    if (!user) throw new Error('Invalid email or password.');
    localStorage.setItem(SESSION_KEY, norm);
    return {
      token: `local-token-${norm}`,
      user: { ...user, streak: computeStreakSnapshot(user) },
    };
  },
  getMe: () => {
    const user = getCurrentUser();
    if (!user) throw new Error('Session expired.');
    return { user: { ...user, streak: computeStreakSnapshot(user) } };
  },
  getProgress: () => {
    const user = getCurrentUser();
    if (!user) throw new Error('Not authorized.');
    return buildProgressSummary(user);
  },
  updateProblemProgress: (problemId, { status, notes }) => {
    const users = loadUsers();
    const email = localStorage.getItem(SESSION_KEY);
    const user = users.find((u) => u.email === email);
    if (!user) throw new Error('Please sign in first.');

    const idx = (user.problemProgress || []).findIndex((p) => String(p.problemId) === String(problemId));
    const prevStatus = idx > -1 ? user.problemProgress[idx].status : 'Unsolved';

    if (idx > -1) {
      if (status !== undefined) user.problemProgress[idx].status = status;
      if (notes !== undefined) user.problemProgress[idx].notes = notes;
      user.problemProgress[idx].updatedAt = new Date().toISOString();
    } else {
      user.problemProgress.push({
        problemId,
        status: status || 'Unsolved',
        notes: notes || '',
        updatedAt: new Date().toISOString(),
      });
    }

    const { today } = getTodayAndYesterday();
    if (status === 'Solved' && (prevStatus !== 'Solved' || user.streak?.lastActiveDate !== today)) {
      recordActivity(user);
    }
    saveUsers(users);
    return buildProgressSummary(user);
  },
  toggleVideoWatched: (videoId) => {
    const users = loadUsers();
    const email = localStorage.getItem(SESSION_KEY);
    const user = users.find((u) => u.email === email);
    if (!user) throw new Error('Please sign in first.');

    user.watchedVideos = user.watchedVideos || [];
    const idx = user.watchedVideos.indexOf(videoId);
    let watched = false;
    if (idx > -1) {
      user.watchedVideos.splice(idx, 1);
    } else {
      user.watchedVideos.push(videoId);
      watched = true;
      recordActivity(user);
    }
    saveUsers(users);
    return {
      videoId,
      watched,
      watchedVideos: user.watchedVideos,
      streak: computeStreakSnapshot(user),
    };
  },
  syncLeetCode: () => {
    throw new Error('LeetCode username auto-sync requires the Node.js backend server.');
  },
};
