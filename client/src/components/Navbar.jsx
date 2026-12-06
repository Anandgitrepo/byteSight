import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Code2,
  Flame,
  ListChecks,
  LogIn,
  LogOut,
  Menu,
  Moon,
  PlaySquare,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import styles from './Navbar.module.css';

const navItems = [
  { to: '/visualizer', label: 'Visualizer', icon: Activity },
  { to: '/encyclopedia', label: 'Encyclopedia', icon: BookOpen },
  { to: '/practice', label: 'Practice Sheet', icon: ListChecks },
  { to: '/videos', label: 'Video Hub', icon: PlaySquare },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout, setAuthModalOpen, setStreakModalOpen, progressSummary } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const solvedCount = progressSummary?.solvedCount ?? 0;
  const totalProblems = progressSummary?.totalProblems ?? 0;
  const streak = progressSummary?.streak || user?.streak || { current: 0, completedToday: false };

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <NavLink to="/" className={styles.brand} onClick={() => setMobileOpen(false)}>
          <div className={styles.logoMark}>
            <Code2 size={20} />
          </div>
          <div>
            <span className={styles.brandName}>ByteSight</span>
            <span className={styles.tagline}>See the Logic. Master the Code.</span>
          </div>
        </NavLink>

        <nav className={`${styles.navLinks} ${mobileOpen ? styles.navOpen : ''}`}>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.activeLink : ''}`
              }
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            onClick={() => setStreakModalOpen(true)}
            className={`${styles.streakPill} ${
              user && streak.completedToday ? styles.streakLit : ''
            }`}
            title={
              user
                ? streak.completedToday
                  ? `Daily streak active: ${streak.current} day(s)!`
                  : `Current streak: ${streak.current} day(s). Solve 1 problem or watch 1 lecture today!`
                : 'Daily Streak & Challenge'
            }
          >
            <Flame size={15} />
            <span className="mono">{user ? streak.current : 0}</span>
          </button>

          {user && totalProblems > 0 && (
            <div className={styles.progressPill} title="Solved problems">
              <span className={styles.progressDot} />
              <span className="mono">
                {solvedCount}/{totalProblems}
              </span>
            </div>
          )}

          <button
            type="button"
            className={styles.iconBtn}
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <div className={styles.userMenu}>
              <div className={styles.userBadge}>
                <UserIcon size={15} />
                <span>{user.name.split(' ')[0]}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={logout}
                title="Sign out"
              >
                <LogOut size={15} />
                <span className={styles.hideMobile}>Logout</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setAuthModalOpen(true)}
            >
              <LogIn size={15} />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            className={`${styles.iconBtn} ${styles.menuToggle}`}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
