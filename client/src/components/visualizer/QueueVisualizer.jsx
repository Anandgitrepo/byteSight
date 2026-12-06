import { useRef, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { SPEED_DELAY_MS, wait } from './dsMetadata';
import styles from './Visualizer.module.css';

const INITIAL_QUEUE = [10, 20, 30, 40];

export default function QueueVisualizer({ speed, onLog, onResetLogs }) {
  const [queue, setQueue] = useState(INITIAL_QUEUE);
  const [valInput, setValInput] = useState('50');
  const [highlightMode, setHighlightMode] = useState(null); // 'front' | 'rear' | null
  const [busy, setBusy] = useState(false);
  const runRef = useRef(0);

  const delay = () => wait(SPEED_DELAY_MS[speed] || 480);

  const handleEnqueue = async () => {
    const val = Number(valInput);
    if (Number.isNaN(val)) {
      onLog('Please enter a valid number to enqueue.', 'error');
      return;
    }
    if (queue.length >= 9) {
      onLog('Queue visual capacity (9) reached. Dequeue an element first.', 'error');
      return;
    }

    const runId = ++runRef.current;
    setBusy(true);
    const next = [...queue, val];
    setQueue(next);
    setHighlightMode('rear');
    onLog(`ENQUEUE(${val}): Added ${val} at REAR (index ${next.length - 1}).`, 'success');
    await delay();
    if (runRef.current === runId) {
      setHighlightMode(null);
      setBusy(false);
    }
  };

  const handleDequeue = async () => {
    if (queue.length === 0) {
      onLog('Queue underflow! Cannot DEQUEUE from an empty queue.', 'error');
      return;
    }

    const runId = ++runRef.current;
    setBusy(true);
    const frontVal = queue[0];
    setHighlightMode('front');
    onLog(`DEQUEUE(): Selecting FRONT element (${frontVal}) for removal...`, 'warn');
    await delay();
    if (runRef.current !== runId) return;

    const next = queue.slice(1);
    setQueue(next);
    setHighlightMode(null);
    onLog(
      `Removed ${frontVal} from FRONT. ${
        next.length ? `New FRONT is ${next[0]}.` : 'Queue is now empty.'
      }`,
      'success'
    );
    setBusy(false);
  };

  const handleReset = () => {
    runRef.current++;
    setBusy(false);
    setQueue(INITIAL_QUEUE);
    setHighlightMode(null);
    onResetLogs('Queue reset to [10, 20, 30, 40].');
  };

  return (
    <>
      <div className={`card ${styles.controlsCard}`}>
        <div className={styles.inputGroup}>
          <label>Value</label>
          <input
            type="number"
            className={`input-field ${styles.smallInput}`}
            value={valInput}
            onChange={(e) => setValInput(e.target.value)}
            disabled={busy}
          />
        </div>
        <button type="button" className="btn btn-primary" onClick={handleEnqueue} disabled={busy}>
          Enqueue (Rear)
        </button>
        <button type="button" className="btn btn-danger" onClick={handleDequeue} disabled={busy}>
          Dequeue (Front)
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      <div className={`card ${styles.canvasCard}`}>
        <div className={styles.metaBanner}>
          <span className={`${styles.metaPill} ${styles.metaHighlight} mono`}>
            FRONT: {queue.length ? queue[0] : 'NULL'}
          </span>
          <span className={`${styles.metaPill} mono`}>
            REAR: {queue.length ? queue[queue.length - 1] : 'NULL'}
          </span>
          <span className={`${styles.metaPill} mono`}>Length: {queue.length}</span>
        </div>

        {queue.length === 0 ? (
          <div className="empty-state">Queue is empty (FRONT = REAR = -1)</div>
        ) : (
          <div className={styles.queueTrack}>
            {queue.map((val, idx) => {
              const isFront = idx === 0;
              const isRear = idx === queue.length - 1;
              return (
                <div key={`${idx}-${val}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div className={styles.queueNodeWrap}>
                    <div className={styles.ptrRow}>
                      {isFront && <span className={styles.ptrFront}>FRONT</span>}
                      {isRear && <span className={styles.ptrRear}>REAR</span>}
                    </div>
                    <div
                      className={`${styles.queueBox} mono ${
                        isFront && highlightMode === 'front'
                          ? styles.boxActive
                          : isRear && highlightMode === 'rear'
                          ? styles.boxSuccess
                          : ''
                      }`}
                    >
                      {val}
                    </div>
                    <span className={`${styles.indexLabel} mono`}>[{idx}]</span>
                  </div>
                  {idx < queue.length - 1 && <ArrowRight size={18} color="var(--text-muted)" />}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
