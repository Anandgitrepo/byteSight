import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Code2,
  ListChecks,
  PlaySquare,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { StreakWidget } from '../components/StreakWidget';
import styles from './HomePage.module.css';

const MODULES = [
  {
    to: '/visualizer',
    icon: Activity,
    title: 'Data Structure Visualizer',
    badge: 'Interactive Sandbox',
    desc: 'Step through Arrays, Stacks, Queues, Linked Lists, and SVG Binary Search Trees with adjustable 0.5x–2x animation speed.',
    accent: 'cyan',
  },
  {
    to: '/encyclopedia',
    icon: BookOpen,
    title: 'Algorithms Encyclopedia',
    badge: '12+ Core Algorithms',
    desc: 'Plain-English analogies, interactive dry-run walkthroughs, Big-O complexity tables, and C++ / Java / JS snippets.',
    accent: 'indigo',
  },
  {
    to: '/practice',
    icon: ListChecks,
    title: 'LeetCode Practice Sheet',
    badge: 'Topic Progress Tracker',
    desc: 'Filter 37+ curated problems by topic and difficulty, save intuition notes, and track topic-wise completion.',
    accent: 'emerald',
  },
  {
    to: '/videos',
    icon: PlaySquare,
    title: 'YouTube Video Hub',
    badge: 'Curated Lectures',
    desc: 'Watch embedded DSA lectures organized by module, mark videos watched, and jump straight into related problems.',
    accent: 'amber',
  },
];

export default function HomePage() {
  const { user, progressSummary, setAuthModalOpen } = useAuth();

  return (
    <div className="app-container">
      <section className={`card ${styles.hero}`}>
        <div className={styles.heroGlow} />
        <div className={styles.heroContent}>
          <div className={styles.pill}>
            <Sparkles size={14} />
            <span>ByteSight • Full-Stack DSA Learning &amp; Visualization Platform</span>
          </div>

          <h1 className={styles.title}>
            See the Logic. <span className={styles.gradientText}>Master the Code.</span>
          </h1>

          <p className={styles.subtitle}>
            Bridge the gap between abstract textbook definitions and LeetCode mastery. Watch pointers move in real time,
            trace dry runs step-by-step, and persist your problem-solving progress.
          </p>

          <div className={styles.heroActions}>
            <Link to="/visualizer" className="btn btn-primary">
              <Activity size={17} />
              <span>Launch Visualizer Sandbox</span>
              <ArrowRight size={16} />
            </Link>

            <Link to="/practice" className="btn btn-secondary">
              <ListChecks size={17} />
              <span>Open Practice Sheet</span>
            </Link>

            {!user && (
              <button
                type="button"
                className="btn btn-emerald"
                onClick={() => setAuthModalOpen(true)}
              >
                <Code2 size={17} />
                <span>Sign In to Sync Progress</span>
              </button>
            )}
          </div>

          {user && progressSummary && (
            <div className={styles.userStrip}>
              <span>
                Signed in as <strong>{user.name}</strong>
              </span>
              <span className="mono">
                Solved: <strong>{progressSummary.solvedCount}/{progressSummary.totalProblems}</strong> ({progressSummary.completionPercentage}%)
              </span>
              <span className="mono">
                Lectures Watched: <strong>{progressSummary.watchedVideos?.length ?? 0}</strong>
              </span>
            </div>
          )}
        </div>
      </section>

      <StreakWidget />

      <section className={styles.modulesGrid}>
        {MODULES.map(({ to, icon: Icon, title, badge, desc, accent }) => (
          <Link key={to} to={to} className={`card ${styles.moduleCard}`}>
            <div className={styles.cardTop}>
              <div className={`${styles.iconBox} ${styles[`icon_${accent}`]}`}>
                <Icon size={22} />
              </div>
              <span className={styles.cardBadge}>{badge}</span>
            </div>
            <h2 className={styles.cardTitle}>{title}</h2>
            <p className={styles.cardDesc}>{desc}</p>
            <div className={styles.cardLink}>
              <span>Explore Module</span>
              <ArrowRight size={15} />
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
