import { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { SPEED_DELAY_MS, wait } from './dsMetadata';
import styles from './Visualizer.module.css';

const INITIAL_ARRAY = [14, 27, 8, 42, 19];

export default function ArrayVisualizer({ speed, onLog, onResetLogs }) {
  const [items, setItems] = useState(INITIAL_ARRAY);
  const [capacity, setCapacity] = useState(8);
  const [valInput, setValInput] = useState('35');
  const [idxInput, setIdxInput] = useState('2');
  const [activeIdx, setActiveIdx] = useState(null);
  const [successIdx, setSuccessIdx] = useState(null);
  const [busy, setBusy] = useState(false);
  const runRef = useRef(0);

  const delay = () => wait(SPEED_DELAY_MS[speed] || 480);

  const clearHighlights = () => {
    setActiveIdx(null);
    setSuccessIdx(null);
  };

  const handleInsert = async () => {
    const val = Number(valInput);
    const idx = Number(idxInput);
    if (Number.isNaN(val) || Number.isNaN(idx) || idx < 0 || idx > items.length) {
      onLog(`Invalid index ${idxInput}. Must be between 0 and ${items.length}.`, 'error');
      return;
    }

    const runId = ++runRef.current;
    setBusy(true);
    clearHighlights();

    let nextCap = capacity;
    if (items.length >= capacity) {
      nextCap = capacity * 2;
      setCapacity(nextCap);
      onLog(`Capacity full (${capacity}). Dynamically resizing buffer to capacity ${nextCap}!`, 'warn');
      await delay();
      if (runRef.current !== runId) return;
    }

    onLog(`Inserting ${val} at index ${idx}: shifting elements [${idx}..${items.length - 1}] right...`, 'info');
    for (let i = items.length - 1; i >= idx; i--) {
      setActiveIdx(i);
      await delay();
      if (runRef.current !== runId) return;
    }

    const next = [...items];
    next.splice(idx, 0, val);
    setItems(next);
    setActiveIdx(null);
    setSuccessIdx(idx);
    onLog(`Inserted ${val} at index ${idx}. Size is now ${next.length}/${nextCap}.`, 'success');
    await delay();
    if (runRef.current === runId) {
      setSuccessIdx(null);
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    const idx = Number(idxInput);
    if (items.length === 0) {
      onLog('Array is empty. Nothing to delete.', 'error');
      return;
    }
    if (Number.isNaN(idx) || idx < 0 || idx >= items.length) {
      onLog(`Invalid index ${idxInput}. Must be between 0 and ${items.length - 1}.`, 'error');
      return;
    }

    const runId = ++runRef.current;
    setBusy(true);
    clearHighlights();
    const removed = items[idx];

    setActiveIdx(idx);
    onLog(`Targeting index ${idx} (value ${removed}) for deletion...`, 'warn');
    await delay();
    if (runRef.current !== runId) return;

    for (let i = idx + 1; i < items.length; i++) {
      setActiveIdx(i);
      onLog(`Shifting element at index ${i} (${items[i]}) left to index ${i - 1}.`, 'info');
      await delay();
      if (runRef.current !== runId) return;
    }

    const next = items.filter((_, i) => i !== idx);
    setItems(next);
    setActiveIdx(null);
    onLog(`Deleted ${removed} from index ${idx}. Size is now ${next.length}/${capacity}.`, 'success');
    setBusy(false);
  };

  const handleSearch = async () => {
    const target = Number(valInput);
    if (Number.isNaN(target)) {
      onLog('Enter a valid number to search.', 'error');
      return;
    }

    const runId = ++runRef.current;
    setBusy(true);
    clearHighlights();
    onLog(`Starting linear search for value ${target}...`, 'info');

    for (let i = 0; i < items.length; i++) {
      setActiveIdx(i);
      onLog(`Checking index ${i}: ${items[i]} ${items[i] === target ? '==' : '!='} ${target}`, 'info');
      await delay();
      if (runRef.current !== runId) return;

      if (items[i] === target) {
        setActiveIdx(null);
        setSuccessIdx(i);
        onLog(`Found ${target} at index ${i}!`, 'success');
        setBusy(false);
        return;
      }
    }

    setActiveIdx(null);
    onLog(`Value ${target} not found in array.`, 'error');
    setBusy(false);
  };

  const handleUpdate = async () => {
    const val = Number(valInput);
    const idx = Number(idxInput);
    if (Number.isNaN(val) || Number.isNaN(idx) || idx < 0 || idx >= items.length) {
      onLog(`Invalid index ${idxInput}. Must be between 0 and ${items.length - 1}.`, 'error');
      return;
    }

    const runId = ++runRef.current;
    setBusy(true);
    clearHighlights();
    setActiveIdx(idx);
    onLog(`Accessing arr[${idx}] directly in O(1) time (old value: ${items[idx]})...`, 'info');
    await delay();
    if (runRef.current !== runId) return;

    const next = [...items];
    next[idx] = val;
    setItems(next);
    setActiveIdx(null);
    setSuccessIdx(idx);
    onLog(`Updated arr[${idx}] = ${val}.`, 'success');
    await delay();
    if (runRef.current === runId) {
      setSuccessIdx(null);
      setBusy(false);
    }
  };

  const handleReset = () => {
    runRef.current++;
    setBusy(false);
    setItems(INITIAL_ARRAY);
    setCapacity(8);
    clearHighlights();
    onResetLogs('Array reset to [14, 27, 8, 42, 19] (capacity 8).');
  };

  const emptySlots = Math.max(0, capacity - items.length);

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
        <div className={styles.inputGroup}>
          <label>Index (0..{items.length})</label>
          <input
            type="number"
            className={`input-field ${styles.smallInput}`}
            value={idxInput}
            onChange={(e) => setIdxInput(e.target.value)}
            disabled={busy}
          />
        </div>
        <button type="button" className="btn btn-primary" onClick={handleInsert} disabled={busy}>
          Insert at Index
        </button>
        <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={busy}>
          Delete at Index
        </button>
        <button type="button" className="btn btn-amber" onClick={handleSearch} disabled={busy}>
          Search
        </button>
        <button type="button" className="btn btn-emerald" onClick={handleUpdate} disabled={busy}>
          Update
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      <div className={`card ${styles.canvasCard}`}>
        <div className={styles.metaBanner}>
          <span className={`${styles.metaPill} ${styles.metaHighlight} mono`}>
            Size: {items.length}
          </span>
          <span className={`${styles.metaPill} mono`}>Capacity: {capacity}</span>
          <span>Dynamic array doubles capacity automatically when full.</span>
        </div>

        <div className={styles.arrayRow}>
          {items.map((val, idx) => (
            <div key={`${idx}-${val}`} className={styles.arraySlot}>
              <div className={styles.pointerTag} style={{ opacity: activeIdx === idx || successIdx === idx ? 1 : 0 }}>
                {activeIdx === idx ? 'PTR' : successIdx === idx ? 'HIT' : ''}
              </div>
              <div
                className={`${styles.arrayBox} mono ${
                  activeIdx === idx ? styles.boxActive : successIdx === idx ? styles.boxSuccess : ''
                }`}
              >
                {val}
              </div>
              <span className={`${styles.indexLabel} mono`}>[{idx}]</span>
            </div>
          ))}

          {Array.from({ length: emptySlots }).map((_, i) => (
            <div key={`empty-${i}`} className={styles.arraySlot}>
              <div className={styles.pointerTag} style={{ opacity: 0 }} />
              <div className={`${styles.arrayBox} ${styles.arrayBoxEmpty} mono`}>—</div>
              <span className={`${styles.indexLabel} mono`}>[{items.length + i}]</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
