import { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { SPEED_DELAY_MS, wait } from './dsMetadata';
import styles from './Visualizer.module.css';

const INITIAL_STACK = [12, 24, 36];

export default function StackVisualizer({ speed, onLog, onResetLogs }) {
  const [stack, setStack] = useState(INITIAL_STACK);
  const [valInput, setValInput] = useState('48');
  const [highlightTop, setHighlightTop] = useState(null); // 'active' | 'success' | null
  const [busy, setBusy] = useState(false);
  const runRef = useRef(0);

  const delay = () => wait(SPEED_DELAY_MS[speed] || 480);

  const handlePush = async () => {
    const val = Number(valInput);
    if (Number.isNaN(val)) {
      onLog('Please enter a valid number to push.', 'error');
      return;
    }
    if (stack.length >= 8) {
      onLog('Stack overflow (visual limit of 8 frames reached). Pop an item first.', 'error');
      return;
    }

    const runId = ++runRef.current;
    setBusy(true);
    const next = [...stack, val];
    setStack(next);
    setHighlightTop('success');
    onLog(`PUSH(${val}): Incremented TOP to index ${next.length - 1}.`, 'success');
    await delay();
    if (runRef.current === runId) {
      setHighlightTop(null);
      setBusy(false);
    }
  };

  const handlePop = async () => {
    if (stack.length === 0) {
      onLog('Stack underflow! Cannot POP from an empty stack.', 'error');
      return;
    }

    const runId = ++runRef.current;
    setBusy(true);
    const topVal = stack[stack.length - 1];
    setHighlightTop('active');
    onLog(`POP(): Reading TOP element (${topVal}) before removing...`, 'warn');
    await delay();
    if (runRef.current !== runId) return;

    const next = stack.slice(0, -1);
    setStack(next);
    setHighlightTop(null);
    onLog(`Popped ${topVal}. TOP is now at index ${next.length - 1}.`, 'success');
    setBusy(false);
  };

  const handlePeek = async () => {
    if (stack.length === 0) {
      onLog('PEEK(): Stack is empty (TOP = -1).', 'warn');
      return;
    }

    const runId = ++runRef.current;
    setBusy(true);
    setHighlightTop('success');
    onLog(`PEEK(): Top element is ${stack[stack.length - 1]} at index ${stack.length - 1}.`, 'success');
    await delay();
    if (runRef.current === runId) {
      setHighlightTop(null);
      setBusy(false);
    }
  };

  const handleIsEmpty = () => {
    const empty = stack.length === 0;
    onLog(`IsEmpty(): ${empty ? 'TRUE — stack has 0 elements' : `FALSE — stack holds ${stack.length} element(s)`}.`, empty ? 'warn' : 'info');
  };

  const handleReset = () => {
    runRef.current++;
    setBusy(false);
    setStack(INITIAL_STACK);
    setHighlightTop(null);
    onResetLogs('Stack reset to [12, 24, 36] (TOP = 36).');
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
        <button type="button" className="btn btn-primary" onClick={handlePush} disabled={busy}>
          Push
        </button>
        <button type="button" className="btn btn-danger" onClick={handlePop} disabled={busy}>
          Pop
        </button>
        <button type="button" className="btn btn-emerald" onClick={handlePeek} disabled={busy}>
          Peek
        </button>
        <button type="button" className="btn btn-amber" onClick={handleIsEmpty} disabled={busy}>
          IsEmpty
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      <div className={`card ${styles.canvasCard}`}>
        <div className={styles.metaBanner}>
          <span className={`${styles.metaPill} ${styles.metaHighlight} mono`}>
            TOP index: {stack.length - 1}
          </span>
          <span className={`${styles.metaPill} mono`}>
            Size: {stack.length} / 8
          </span>
          <span className={`${styles.metaPill} mono`}>
            isEmpty: {String(stack.length === 0)}
          </span>
        </div>

        <div className={styles.stackStage}>
          <div className={styles.stackColumn}>
            {stack.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem 0.5rem', fontSize: '0.85rem' }}>
                Stack Empty (TOP = -1)
              </div>
            ) : (
              stack.map((val, idx) => {
                const isTop = idx === stack.length - 1;
                return (
                  <div
                    key={`${idx}-${val}`}
                    className={`${styles.stackItem} mono ${
                      isTop && highlightTop === 'active'
                        ? styles.boxActive
                        : isTop && highlightTop === 'success'
                        ? styles.boxSuccess
                        : ''
                    }`}
                  >
                    <span>{val}</span>
                    {isTop && <span className={styles.topBadge}>← TOP</span>}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
}
