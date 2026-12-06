import { useMemo, useRef, useState } from 'react';
import { ArrowUpDown, RotateCcw, Sparkles } from 'lucide-react';
import { SPEED_DELAY_MS, wait } from './dsMetadata';
import styles from './Visualizer.module.css';

const INITIAL_ITEMS = [10, 18, 25, 32, 40, 29, 45];

function heapifyArray(arr, isMin) {
  const res = [...arr];
  const cmp = (a, b) => (isMin ? a < b : a > b);
  for (let i = Math.floor(res.length / 2) - 1; i >= 0; i--) {
    let idx = i;
    while (true) {
      let best = idx;
      const l = 2 * idx + 1;
      const r = 2 * idx + 2;
      if (l < res.length && cmp(res[l], res[best])) best = l;
      if (r < res.length && cmp(res[r], res[best])) best = r;
      if (best === idx) break;
      [res[idx], res[best]] = [res[best], res[idx]];
      idx = best;
    }
  }
  return res;
}

function layoutHeapTree(arr) {
  const n = arr.length;
  if (n === 0) return { nodes: [], edges: [], width: 660, height: 220 };
  const maxLevel = Math.floor(Math.log2(n));
  const width = Math.max(680, Math.pow(2, maxLevel) * 76 + 80);
  const height = Math.max(250, (maxLevel + 1) * 78 + 46);

  const nodes = [];
  const edges = [];

  for (let i = 0; i < n; i++) {
    const level = Math.floor(Math.log2(i + 1));
    const levelStart = Math.pow(2, level) - 1;
    const posInLevel = i - levelStart;
    const slotsInLevel = Math.pow(2, level);
    const segment = width / slotsInLevel;
    const cx = segment * posInLevel + segment / 2;
    const cy = 44 + level * 76;
    nodes.push({ idx: i, val: arr[i], cx, cy, level });

    if (i > 0) {
      const parentIdx = Math.floor((i - 1) / 2);
      edges.push({ from: nodes[parentIdx], to: nodes[i] });
    }
  }

  return { nodes, edges, width, height };
}

export default function HeapVisualizer({ speed, onLog, onResetLogs }) {
  const [isMin, setIsMin] = useState(true);
  const [heap, setHeap] = useState(() => heapifyArray(INITIAL_ITEMS, true));
  const [valInput, setValInput] = useState('7');
  const [swapPair, setSwapPair] = useState([]);
  const [successIdx, setSuccessIdx] = useState(null);
  const [fxBanner, setFxBanner] = useState('');
  const [busy, setBusy] = useState(false);
  const runRef = useRef(0);

  const delay = () => wait(SPEED_DELAY_MS[speed] || 480);
  const layout = useMemo(() => layoutHeapTree(heap), [heap]);
  const cmp = (a, b) => (isMin ? a < b : a > b);

  const handleToggleMode = () => {
    runRef.current++;
    const nextMin = !isMin;
    setIsMin(nextMin);
    setHeap((prev) => heapifyArray(prev, nextMin));
    setSwapPair([]);
    setSuccessIdx(null);
    setFxBanner(`Switched to ${nextMin ? 'Min-Heap' : 'Max-Heap'} and re-heapified!`);
    onLog(`Re-heapified as ${nextMin ? 'Min-Heap' : 'Max-Heap'}.`, 'info');
  };

  const handleInsert = async () => {
    const val = Number(valInput);
    if (Number.isNaN(val)) return onLog('Enter a valid number.', 'error');
    if (heap.length >= 15) return onLog('Visual limit of 15 heap nodes reached.', 'error');

    const runId = ++runRef.current;
    setBusy(true);
    setFxBanner('');
    setSuccessIdx(null);

    const arr = [...heap, val];
    let idx = arr.length - 1;
    setHeap([...arr]);
    setSwapPair([idx]);
    onLog(`Inserted ${val} at index ${idx}. Running Heapify-Up...`, 'info');
    await delay();
    if (runRef.current !== runId) return;

    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      setSwapPair([idx, parent]);
      if (cmp(arr[idx], arr[parent])) {
        onLog(`Swapping child ${arr[idx]} (idx ${idx}) with parent ${arr[parent]} (idx ${parent})`, 'warn');
        await delay();
        if (runRef.current !== runId) return;
        [arr[idx], arr[parent]] = [arr[parent], arr[idx]];
        setHeap([...arr]);
        idx = parent;
      } else {
        break;
      }
    }

    setSwapPair([]);
    setSuccessIdx(idx);
    setFxBanner(`Heapify-Up Complete! ${val} settled at index ${idx}`);
    onLog(`${val} settled at index ${idx}.`, 'success');
    setBusy(false);
  };

  const handleExtractTop = async () => {
    if (heap.length === 0) return onLog('Heap is empty.', 'error');

    const runId = ++runRef.current;
    setBusy(true);
    setFxBanner('');
    setSuccessIdx(null);

    const arr = [...heap];
    const extracted = arr[0];
    setSwapPair([0]);
    onLog(`Extracting root ${extracted}...`, 'warn');
    await delay();
    if (runRef.current !== runId) return;

    if (arr.length === 1) {
      setHeap([]);
      setSwapPair([]);
      setFxBanner(`Extracted ${extracted} (Heap is now empty)`);
      onLog(`Extracted ${extracted}.`, 'success');
      setBusy(false);
      return;
    }

    arr[0] = arr.pop();
    setHeap([...arr]);
    let idx = 0;

    while (true) {
      let best = idx;
      const l = 2 * idx + 1;
      const r = 2 * idx + 2;
      if (l < arr.length && cmp(arr[l], arr[best])) best = l;
      if (r < arr.length && cmp(arr[r], arr[best])) best = r;
      if (best === idx) break;

      setSwapPair([idx, best]);
      onLog(`Heapify-Down: swapping ${arr[idx]} (idx ${idx}) with ${arr[best]} (idx ${best})`, 'info');
      await delay();
      if (runRef.current !== runId) return;

      [arr[idx], arr[best]] = [arr[best], arr[idx]];
      setHeap([...arr]);
      idx = best;
    }

    setSwapPair([]);
    setSuccessIdx(0);
    setFxBanner(`Extracted ${extracted}! New root is ${arr[0]}`);
    onLog(`Extracted ${extracted}. Heap property restored.`, 'success');
    setBusy(false);
  };

  const handleReset = () => {
    runRef.current++;
    setBusy(false);
    setHeap(heapifyArray(INITIAL_ITEMS, isMin));
    setSwapPair([]);
    setSuccessIdx(null);
    setFxBanner('');
    onResetLogs(`${isMin ? 'Min-Heap' : 'Max-Heap'} reset.`);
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
        <button type="button" className="btn btn-primary" onClick={handleInsert} disabled={busy}>
          Insert (Heapify Up)
        </button>
        <button type="button" className="btn btn-danger" onClick={handleExtractTop} disabled={busy}>
          Extract {isMin ? 'Min' : 'Max'}
        </button>
        <button type="button" className="btn btn-amber" onClick={handleToggleMode} disabled={busy}>
          <ArrowUpDown size={15} />
          Mode: {isMin ? 'Min-Heap' : 'Max-Heap'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      <div className={`card ${styles.canvasCard}`}>
        <div className={styles.metaBanner}>
          <span className={`${styles.metaPill} ${styles.metaHighlight} mono`}>
            {isMin ? 'MIN' : 'MAX'} Root: {heap.length ? heap[0] : 'NULL'}
          </span>
          <span className={`${styles.metaPill} mono`}>Size: {heap.length} / 15</span>
          <span>Synced Tree + Array View (parent = ⌊(i-1)/2⌋)</span>
        </div>

        {fxBanner && (
          <div className={styles.fxBanner}>
            <Sparkles size={16} color="#10B981" />
            <span>{fxBanner}</span>
          </div>
        )}

        {heap.length === 0 ? (
          <div className="empty-state">Heap is empty</div>
        ) : (
          <>
            <div className={styles.svgWrap}>
              <svg width={layout.width} height={layout.height} viewBox={`0 0 ${layout.width} ${layout.height}`}>
                {layout.edges.map((e) => {
                  const active = swapPair.includes(e.from.idx) && swapPair.includes(e.to.idx);
                  return (
                    <line
                      key={`${e.from.idx}-${e.to.idx}`}
                      x1={e.from.cx}
                      y1={e.from.cy}
                      x2={e.to.cx}
                      y2={e.to.cy}
                      className={active ? styles.svgActiveEdge : ''}
                      stroke={active ? '#F59E0B' : 'rgba(56, 189, 248, 0.4)'}
                      strokeWidth={active ? 3.5 : 2.3}
                    />
                  );
                })}

                {layout.nodes.map((node) => {
                  const isSwapping = swapPair.includes(node.idx);
                  const isDone = successIdx === node.idx;
                  const stroke = isSwapping ? '#F59E0B' : isDone ? '#10B981' : isMin ? '#38BDF8' : '#EC4899';
                  const fill = isSwapping
                    ? 'rgba(245, 158, 11, 0.25)'
                    : isDone
                    ? 'rgba(16, 185, 129, 0.25)'
                    : '#0F172A';

                  return (
                    <g key={node.idx}>
                      {isSwapping && (
                        <circle cx={node.cx} cy={node.cy} r={22} fill="none" stroke="#F59E0B" className={styles.svgHalo} />
                      )}
                      <circle cx={node.cx} cy={node.cy} r={21} fill={fill} stroke={stroke} strokeWidth={isSwapping || isDone ? 3.5 : 2.4} />
                      <text
                        x={node.cx}
                        y={node.cy + 5}
                        textAnchor="middle"
                        fill="#F8FAFC"
                        fontSize="13"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {node.val}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className={styles.heapArrayStrip}>
              <div className={styles.heapArrayLabel}>Underlying Array Representation:</div>
              <div className={styles.arrayRow} style={{ padding: '0.35rem 0' }}>
                {heap.map((val, idx) => (
                  <div key={`${idx}-${val}`} className={styles.arraySlot} style={{ width: '56px' }}>
                    <div
                      className={`${styles.arrayBox} mono ${
                        swapPair.includes(idx) ? styles.boxActive : successIdx === idx ? styles.boxSuccess : ''
                      }`}
                      style={{ width: '52px', height: '44px', fontSize: '0.92rem' }}
                    >
                      {val}
                    </div>
                    <span className={`${styles.indexLabel} mono`}>[{idx}]</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
