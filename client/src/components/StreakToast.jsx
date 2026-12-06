import { CheckCircle2, Flame, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import styles from './StreakToast.module.css';

export default function StreakToast() {
  const {
    streakToast,
    setStreakToast,
    pendingProblem,
    setPendingProblem,
    updateProblemProgress,
  } = useAuth();

  const handleQuickSolve = async () => {
    if (!pendingProblem) return;
    await updateProblemProgress(pendingProblem.id, { status: 'Solved' });
    setPendingProblem(null);
  };

  if (!streakToast && !pendingProblem) return null;

  return (
    <div className={styles.stack}>
      {pendingProblem && (
        <div className={`card ${styles.promptCard}`}>
          <div className={styles.promptBody}>
            <span className={styles.promptTitle}>
              Finished <strong>{pendingProblem.title}</strong> on LeetCode?
            </span>
            <div className={styles.promptActions}>
              <button type="button" className="btn btn-emerald" onClick={handleQuickSolve}>
                <CheckCircle2 size={15} />
                <span>Mark Solved &amp; Update Streak</span>
              </button>
              <button
                type="button"
                className={styles.dismissBtn}
                onClick={() => setPendingProblem(null)}
                aria-label="Dismiss"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {streakToast && (
        <div className={`card ${styles.toastCard}`}>
          <div className={styles.flameIcon}>
            <Flame size={20} />
          </div>
          <div className={styles.toastText}>
            <strong>{streakToast.message}</strong>
            {streakToast.subtext && <span>{streakToast.subtext}</span>}
          </div>
          <button
            type="button"
            className={styles.dismissBtn}
            onClick={() => setStreakToast(null)}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
