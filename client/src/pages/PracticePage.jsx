import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  ListChecks,
  Lock,
  NotebookPen,
  Search,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StreakWidget } from '../components/StreakWidget';
import styles from './PracticePage.module.css';

const DIFFICULTIES = ['All', 'Basic', 'Easy', 'Medium', 'Hard'];

const PRACTICE_TOPIC_SLUGS = [
  'arrays',
  'strings',
  'linked-lists',
  'stacks-queues',
  'trees',
  'graphs',
  'dynamic-programming',
];

export default function PracticePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTopic = searchParams.get('topic') || 'all';

  const {
    user,
    progressSummary,
    setAuthModalOpen,
    updateProblemProgress,
    trackLeetCodeLaunch,
  } = useAuth();
  const [topics, setTopics] = useState([]);
  const [problems, setProblems] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(initialTopic);
  const [difficulty, setDifficulty] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Notes modal state
  const [noteModalProblem, setNoteModalProblem] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    const paramTopic = searchParams.get('topic');
    if (paramTopic) {
      setSelectedTopic(paramTopic);
    }
  }, [searchParams]);

  useEffect(() => {
    api
      .getTopics()
      .then((data) => {
        setTopics(data.filter((t) => PRACTICE_TOPIC_SLUGS.includes(t.slug)));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const loadProblems = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (selectedTopic !== 'all') params.topic = selectedTopic;
        if (difficulty !== 'All') params.difficulty = difficulty;
        if (search.trim()) params.search = search.trim();
        const data = await api.getProblems(params);
        if (active) setProblems(data);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load problems.');
      } finally {
        if (active) setLoading(false);
      }
    };

    const timer = setTimeout(loadProblems, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [selectedTopic, difficulty, search]);

  const progressMap = useMemo(() => {
    const map = new Map();
    const list = progressSummary?.problemProgress || user?.problemProgress || [];
    for (const entry of list) {
      map.set(String(entry.problemId), entry);
    }
    return map;
  }, [progressSummary, user]);

  const handleTopicChange = (slug) => {
    setSelectedTopic(slug);
    if (slug === 'all') {
      searchParams.delete('topic');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ topic: slug });
    }
  };

  const handleStatusChange = async (problemId, newStatus) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    try {
      await updateProblemProgress(problemId, { status: newStatus });
    } catch (err) {
      setError(err.message);
    }
  };

  const openNotesModal = (problem) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const existing = progressMap.get(problem._id);
    setNoteModalProblem(problem);
    setNoteText(existing?.notes || '');
  };

  const handleSaveNotes = async () => {
    if (!noteModalProblem) return;
    setSavingNote(true);
    try {
      await updateProblemProgress(noteModalProblem._id, { notes: noteText });
      setNoteModalProblem(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingNote(false);
    }
  };

  const totalProblems = progressSummary?.totalProblems ?? 37;
  const solvedCount = progressSummary?.solvedCount ?? 0;
  const revisitCount = progressSummary?.revisitCount ?? 0;
  const overallPct = progressSummary?.completionPercentage ?? 0;
  const topicBreakdown = progressSummary?.topicBreakdown ?? [];

  return (
    <div className="app-container">
      <div className="section-header">
        <h1 className="section-title">
          <ListChecks size={28} color="var(--accent-cyan)" />
          <span>LeetCode Practice Sheet &amp; Progress Tracker</span>
        </h1>
        <p className="section-subtitle">
          Master essential DSA patterns topic-by-topic, record personal intuition notes, and track completion in MongoDB.
        </p>
      </div>

      {/* Daily Streak & Challenge */}
      <StreakWidget />

      {/* Progress Dashboard Bar */}
      <section className={`card ${styles.progressDashboard}`}>
        <div className={styles.dashboardTop}>
          <div>
            <h2 className={styles.dashboardHeading}>Your Practice Progress</h2>
            {!user ? (
              <p className={styles.dashboardNote}>
                <Lock size={14} /> Sign in to sync problem statuses, personal notes, and completion stats across sessions.
              </p>
            ) : (
              <p className={styles.dashboardNote}>
                <CheckCircle2 size={14} color="var(--accent-emerald)" /> Synced as <strong>{user.name}</strong> —{' '}
                <span className="mono">{solvedCount}</span> solved,{' '}
                <span className="mono" style={{ color: 'var(--accent-amber)' }}>
                  {revisitCount}
                </span>{' '}
                marked for revisit.
              </p>
            )}
          </div>

          <div className={styles.overallStats}>
            {!user ? (
              <button type="button" className="btn btn-primary" onClick={() => setAuthModalOpen(true)}>
                Sign In to Track
              </button>
            ) : (
              <div className={styles.bigPercent}>
                <span className="mono">{overallPct}%</span>
                <small className="mono">
                  {solvedCount} / {totalProblems} Solved
                </small>
              </div>
            )}
          </div>
        </div>

        <div className={styles.mainBarTrack}>
          <div className={styles.mainBarFill} style={{ width: `${user ? overallPct : 0}%` }} />
        </div>

        {user && topicBreakdown.length > 0 && (
          <div className={styles.topicMeters}>
            {topicBreakdown.map((t) => (
              <button
                key={t.slug}
                type="button"
                className={`${styles.topicMeterCard} ${
                  selectedTopic === t.slug ? styles.topicMeterActive : ''
                }`}
                onClick={() => handleTopicChange(t.slug)}
              >
                <div className={styles.meterHead}>
                  <span>{t.name}</span>
                  <span className="mono">
                    {t.solved}/{t.total} ({t.percentage}%)
                  </span>
                </div>
                <div className={styles.miniBarTrack}>
                  <div className={styles.miniBarFill} style={{ width: `${t.percentage}%` }} />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Filters */}
      <section className={`card ${styles.filterPanel}`}>
        <div className={styles.topicTabs}>
          <button
            type="button"
            className={`${styles.filterPill} ${selectedTopic === 'all' ? styles.filterPillActive : ''}`}
            onClick={() => handleTopicChange('all')}
          >
            All Topics
          </button>
          {topics.map((t) => (
            <button
              key={t._id}
              type="button"
              className={`${styles.filterPill} ${
                selectedTopic === t.slug ? styles.filterPillActive : ''
              }`}
              onClick={() => handleTopicChange(t.slug)}
            >
              {t.name}
            </button>
          ))}
        </div>

        <div className={styles.secondFilterRow}>
          <div className={styles.difficultyGroup}>
            {DIFFICULTIES.map((diff) => (
              <button
                key={diff}
                type="button"
                className={`${styles.diffBtn} ${difficulty === diff ? styles.diffBtnActive : ''}`}
                onClick={() => setDifficulty(diff)}
              >
                {diff}
              </button>
            ))}
          </div>

          <div className={styles.searchWrap}>
            <Search size={15} className={styles.searchIcon} />
            <input
              type="text"
              className={`input-field ${styles.searchInput}`}
              placeholder="Filter by title or pattern (e.g., Sliding Window)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </section>

      {error && <div className={`card ${styles.errorBox}`}>{error}</div>}

      {/* Problems Table */}
      <section className={`card ${styles.tableCard}`}>
        {loading ? (
          <div className="empty-state">Loading LeetCode problems...</div>
        ) : problems.length === 0 ? (
          <div className="empty-state">No problems match the current filters.</div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.problemTable}>
              <thead>
                <tr>
                  <th>Problem</th>
                  <th>Topic</th>
                  <th>Difficulty</th>
                  <th>Pattern Tag</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th>LeetCode</th>
                </tr>
              </thead>
              <tbody>
                {problems.map((prob) => {
                  const prog = progressMap.get(prob._id);
                  const status = prog?.status || 'Unsolved';
                  const hasNotes = Boolean(prog?.notes?.trim());

                  return (
                    <tr key={prob._id}>
                      <td className={styles.problemTitleCell}>
                        <span>{prob.title}</span>
                      </td>
                      <td>
                        <span className={styles.topicLabel}>{prob.topicId?.name}</span>
                      </td>
                      <td>
                        <span className={`${styles.diffBadge} ${styles[`diff_${prob.difficulty}`]}`}>
                          {prob.difficulty}
                        </span>
                      </td>
                      <td>
                        <span className={styles.patternTag}>{prob.patternTag}</span>
                      </td>
                      <td>
                        <select
                          className={`select-field ${styles.statusSelect} ${styles[`status_${status}`]}`}
                          value={status}
                          onChange={(e) => handleStatusChange(prob._id, e.target.value)}
                          aria-label={`Status for ${prob.title}`}
                        >
                          <option value="Unsolved">Unsolved</option>
                          <option value="Solved">Solved</option>
                          <option value="Revisit">Revisit</option>
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn ${hasNotes ? 'btn-amber' : 'btn-secondary'}`}
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
                          onClick={() => openNotesModal(prob)}
                        >
                          <NotebookPen size={14} />
                          <span>{hasNotes ? 'View Note' : 'Add Note'}</span>
                        </button>
                      </td>
                      <td>
                        <a
                          href={prob.leetcodeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary"
                          style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
                          onClick={() => trackLeetCodeLaunch(prob)}
                        >
                          <span>Solve</span>
                          <ExternalLink size={13} />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Notes Modal */}
      {noteModalProblem && (
        <div className={styles.modalBackdrop} onClick={() => setNoteModalProblem(null)}>
          <div className={`card ${styles.notesModal}`} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalEyebrow}>Personal Intuition &amp; Notes</span>
                <h3>{noteModalProblem.title}</h3>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setNoteModalProblem(null)}
                aria-label="Close notes modal"
              >
                <X size={18} />
              </button>
            </div>

            <textarea
              className={`textarea-field ${styles.noteTextarea}`}
              rows={7}
              placeholder="Write your approach, edge cases, invariant, or time/space trade-off here..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />

            <div className={styles.modalFooter}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setNoteModalProblem(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSaveNotes}
                disabled={savingNote}
              >
                {savingNote ? 'Saving...' : 'Save Notes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
