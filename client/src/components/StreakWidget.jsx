import { useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck2,
  CheckCircle2,
  ExternalLink,
  Flame,
  RefreshCw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import styles from './StreakWidget.module.css';

const toKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export function StreakWidget({ compact = false }) {
  const {
    user,
    progressSummary,
    setAuthModalOpen,
    updateProblemProgress,
    syncLeetCode,
    trackLeetCodeLaunch,
  } = useAuth();
  const [daily, setDaily] = useState(null);
  const [solvingDaily, setSolvingDaily] = useState(false);
  const [lcUsername, setLcUsername] = useState('');
  const [syncingLc, setSyncingLc] = useState(false);
  const [syncError, setSyncError] = useState('');

  useEffect(() => {
    const saved = progressSummary?.leetcodeUsername || user?.leetcodeUsername || '';
    if (saved) setLcUsername(saved);
  }, [progressSummary?.leetcodeUsername, user?.leetcodeUsername]);

  useEffect(() => {
    if (progressSummary?.dailyChallenge) {
      setDaily(progressSummary.dailyChallenge);
      return;
    }
    api
      .getDailyChallenge()
      .then(setDaily)
      .catch(() => {});
  }, [progressSummary]);

  const streak = progressSummary?.streak || user?.streak || {
    current: 0,
    longest: 0,
    completedToday: false,
    totalActiveDays: 0,
    activityLog: [],
  };

  // Build 14 weeks (98 days) heatmap aligned to weeks
  const weeks = useMemo(() => {
    const countMap = new Map();
    for (const entry of streak.activityLog || []) {
      countMap.set(entry.date, entry.count || 1);
    }

    const totalDays = 98; // 14 columns x 7 rows
    const today = new Date();
    const cells = [];
    for (let i = totalDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = toKey(d);
      const count = countMap.get(key) || 0;
      cells.push({
        date: key,
        count,
        isToday: i === 0,
        label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      });
    }

    const cols = [];
    for (let c = 0; c < cells.length; c += 7) {
      cols.push(cells.slice(c, c + 7));
    }
    return cols;
  }, [streak.activityLog]);

  const dailyProblem = daily?.problem;
  const isDailySolved = useMemo(() => {
    if (!dailyProblem || !user) return false;
    const list = progressSummary?.problemProgress || user?.problemProgress || [];
    const found = list.find((p) => String(p.problemId) === String(dailyProblem._id));
    return found?.status === 'Solved';
  }, [dailyProblem, progressSummary, user]);

  const handleMarkDailySolved = async () => {
    if (!dailyProblem) return;
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setSolvingDaily(true);
    try {
      await updateProblemProgress(dailyProblem._id, { status: 'Solved' });
    } finally {
      setSolvingDaily(false);
    }
  };

  const handleSyncLeetCode = async (e) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setSyncError('');
    setSyncingLc(true);
    try {
      await syncLeetCode(lcUsername);
    } catch (err) {
      setSyncError(err.message || 'Sync failed.');
    } finally {
      setSyncingLc(false);
    }
  };

  return (
    <section className={`card ${styles.wrapper} ${compact ? styles.compact : ''}`}>
      <div className={styles.leftCol}>
        <div className={styles.headerRow}>
          <div className={`${styles.flameBox} ${streak.completedToday ? styles.flameLit : ''}`}>
            <Flame size={24} />
          </div>
          <div>
            <div className={styles.titleLine}>
              <h3>Daily Coding Streak</h3>
              <span
                className={`${styles.statusBadge} ${
                  streak.completedToday ? styles.statusDone : styles.statusPending
                }`}
              >
                {streak.completedToday ? 'Active Today ✓' : 'Pending Today'}
              </span>
            </div>
            <p className={styles.subText}>
              {user
                ? streak.completedToday
                  ? 'Awesome! Today’s DSA activity is locked in.'
                  : 'Solve 1 LeetCode problem or complete 1 video lecture today to ignite your streak!'
                : 'Sign in to build your LeetCode-style daily streak and activity calendar.'}
            </p>
          </div>
        </div>

        <div className={styles.metricsRow}>
          <div className={styles.metricCard}>
            <Flame size={16} color="#F59E0B" />
            <div>
              <strong className="mono">{user ? streak.current : 0}d</strong>
              <span>Current Streak</span>
            </div>
          </div>
          <div className={styles.metricCard}>
            <Trophy size={16} color="#38BDF8" />
            <div>
              <strong className="mono">{user ? streak.longest : 0}d</strong>
              <span>Best Streak</span>
            </div>
          </div>
          <div className={styles.metricCard}>
            <CalendarCheck2 size={16} color="#10B981" />
            <div>
              <strong className="mono">{user ? streak.totalActiveDays : 0}</strong>
              <span>Active Days</span>
            </div>
          </div>
        </div>

        {/* 14-Week Heatmap */}
        <div className={styles.heatmapBox}>
          <div className={styles.heatmapTop}>
            <span>Last 14 Weeks Activity</span>
            <div className={styles.legendScale}>
              <span>Less</span>
              <span className={`${styles.cell} ${styles.lvl0}`} />
              <span className={`${styles.cell} ${styles.lvl1}`} />
              <span className={`${styles.cell} ${styles.lvl2}`} />
              <span className={`${styles.cell} ${styles.lvl3}`} />
              <span>More</span>
            </div>
          </div>

          <div className={styles.heatmapGrid}>
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className={styles.weekCol}>
                {week.map((day) => {
                  const lvl =
                    day.count >= 3 ? styles.lvl3 : day.count === 2 ? styles.lvl2 : day.count === 1 ? styles.lvl1 : styles.lvl0;
                  return (
                    <div
                      key={day.date}
                      title={`${day.label} (${day.date}): ${day.count} ${day.count === 1 ? 'activity' : 'activities'}`}
                      className={`${styles.cell} ${lvl} ${day.isToday ? styles.todayCell : ''}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Daily LeetCode Challenge */}
      {dailyProblem && (
        <div className={styles.dailyCard}>
          <div className={styles.dailyEyebrow}>
            <Sparkles size={14} color="#F59E0B" />
            <span>Daily LeetCode Challenge • {daily.date}</span>
          </div>

          <h4 className={styles.dailyTitle}>{dailyProblem.title}</h4>

          <div className={styles.dailyTags}>
            <span className={styles.topicChip}>{dailyProblem.topicId?.name || 'DSA'}</span>
            <span className={styles.diffChip}>{dailyProblem.difficulty}</span>
            <span className={styles.patternChip}>{dailyProblem.patternTag}</span>
          </div>

          <div className={styles.dailyActions}>
            <a
              href={dailyProblem.leetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              onClick={() => trackLeetCodeLaunch(dailyProblem)}
            >
              <span>Solve on LeetCode</span>
              <ExternalLink size={14} />
            </a>

            <button
              type="button"
              className={`btn ${isDailySolved ? 'btn-emerald' : 'btn-amber'}`}
              onClick={handleMarkDailySolved}
              disabled={solvingDaily || isDailySolved}
            >
              <CheckCircle2 size={15} />
              <span>
                {isDailySolved
                  ? 'Daily Challenge Solved'
                  : solvingDaily
                  ? 'Updating...'
                  : 'Mark Daily Solved'}
              </span>
            </button>
          </div>

          <form onSubmit={handleSyncLeetCode} className={styles.syncForm}>
            <label className={styles.syncLabel}>Auto-Sync with LeetCode Username</label>
            <div className={styles.syncRow}>
              <input
                type="text"
                className={`input-field ${styles.syncInput}`}
                placeholder="e.g., your_lc_handle"
                value={lcUsername}
                onChange={(e) => setLcUsername(e.target.value)}
              />
              <button
                type="submit"
                className="btn btn-secondary"
                disabled={syncingLc}
                title="Sync solved LeetCode submissions & update streak"
              >
                <RefreshCw size={14} />
                <span>{syncingLc ? 'Syncing...' : 'Sync'}</span>
              </button>
            </div>
            {syncError && <span className={styles.syncError}>{syncError}</span>}
          </form>
        </div>
      )}
    </section>
  );
}

export function StreakModal() {
  const { streakModalOpen, setStreakModalOpen } = useAuth();
  if (!streakModalOpen) return null;

  return (
    <div className={styles.modalBackdrop} onClick={() => setStreakModalOpen(false)}>
      <div className={styles.modalBox} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={styles.closeModalBtn}
          onClick={() => setStreakModalOpen(false)}
          aria-label="Close streak modal"
        >
          <X size={18} />
        </button>
        <StreakWidget />
      </div>
    </div>
  );
}
