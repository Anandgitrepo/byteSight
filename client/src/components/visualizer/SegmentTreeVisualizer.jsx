import { useMemo, useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { SPEED_DELAY_MS, wait } from './dsMetadata';
import styles from './Visualizer.module.css';

const INITIAL_ARR = [3, 1, 5, 2, 7, 4];

function buildSegTree(arr) {
  const nodes = [];
  const edges = [];

  function build(idx, l, r, depth) {
    const node = { id: idx, l, r, depth, val: 0, left: null, right: null };
    if (l === r) {
      node.val = arr[l];
    } else {
      const mid = Math.floor((l + r) / 2);
      node.left = build(2 * idx + 1, l, mid, depth + 1);
      node.right = build(2 * idx + 2, mid + 1, r, depth + 1);
      node.val = node.left.val + node.right.val;
    }
    return node;
  }

  const root = build(0, 0, arr.length - 1, 0);
  let leafOrder = 0;

  function assignPos(n) {
    if (!n.left && !n.right) {
      n.xIndex = leafOrder++;
    } else {
      assignPos(n.left);
      assignPos(n.right);
      n.xIndex = (n.left.xIndex + n.right.xIndex) / 2;
    }
    nodes.push(n);
    if (n.left) edges.push({ from: n, to: n.left });
    if (n.right) edges.push({ from: n, to: n.right });
  }

  assignPos(root);
  const width = Math.max(700, arr.length * 112);
  const maxDepth = nodes.reduce((m, n) => Math.max(m, n.depth), 0);
  const height = (maxDepth + 1) * 78 + 50;
  const padX = 56;
  const stepX = arr.length > 1 ? (width - padX * 2) / (arr.length - 1) : 0;

  for (const n of nodes) {
    n.cx = padX + n.xIndex * stepX;
    n.cy = 44 + n.depth * 76;
  }

  return { root, nodes, edges, width, height };
}

export default function SegmentTreeVisualizer({ speed, onLog, onResetLogs }) {
  const [arr, setArr] = useState(INITIAL_ARR);
  const [qLeft, setQLeft] = useState('1');
  const [qRight, setQRight] = useState('4');
  const [updIdx, setUpdIdx] = useState('2');
  const [updVal, setUpdVal] = useState('9');
  const [activeId, setActiveId] = useState(null);
  const [includedIds, setIncludedIds] = useState([]);
  const [partialIds, setPartialIds] = useState([]);
  const [fxBanner, setFxBanner] = useState('');
  const [busy, setBusy] = useState(false);
  const runRef = useRef(0);

  const tree = useMemo(() => buildSegTree(arr), [arr]);
  const delay = () => wait(SPEED_DELAY_MS[speed] || 480);

  const clearStates = () => {
    setActiveId(null);
    setIncludedIds([]);
    setPartialIds([]);
    setFxBanner('');
  };

  const handleRangeQuery = async () => {
    const L = Number(qLeft);
    const R = Number(qRight);
    if (Number.isNaN(L) || Number.isNaN(R) || L < 0 || R >= arr.length || L > R) {
      return onLog(`Invalid range [${qLeft}, ${qRight}]. Must satisfy 0 <= L <= R <= ${arr.length - 1}.`, 'error');
    }

    const runId = ++runRef.current;
    setBusy(true);
    clearStates();
    onLog(`Running Range Sum Query [${L}, ${R}]...`, 'info');

    async function query(node) {
      if (runRef.current !== runId) return 0;
      setActiveId(node.id);
      await delay();
      if (runRef.current !== runId) return 0;

      // No overlap
      if (node.r < L || node.l > R) {
        onLog(`Node [${node.l}..${node.r}] outside [${L}..${R}] -> return 0`, 'info');
        return 0;
      }
      // Complete overlap
      if (L <= node.l && node.r <= R) {
        setIncludedIds((prev) => [...prev, node.id]);
        onLog(`Total overlap at [${node.l}..${node.r}] -> take sum = ${node.val}`, 'success');
        return node.val;
      }
      // Partial overlap
      setPartialIds((prev) => [...prev, node.id]);
      onLog(`Partial overlap at [${node.l}..${node.r}] -> split left & right`, 'warn');
      const leftSum = await query(node.left);
      const rightSum = await query(node.right);
      return leftSum + rightSum;
    }

    const total = await query(tree.root);
    if (runRef.current !== runId) return;
    setActiveId(null);
    setFxBanner(`Sum([${L}..${R}]) = ${total}`);
    onLog(`Range Sum [${L}, ${R}] = ${total}`, 'success');
    setBusy(false);
  };

  const handlePointUpdate = async () => {
    const idx = Number(updIdx);
    const val = Number(updVal);
    if (Number.isNaN(idx) || Number.isNaN(val) || idx < 0 || idx >= arr.length) {
      return onLog(`Invalid index ${updIdx}. Must be 0..${arr.length - 1}.`, 'error');
    }

    const runId = ++runRef.current;
    setBusy(true);
    clearStates();

    let curr = tree.root;
    const pathIds = [];
    while (curr) {
      pathIds.push(curr.id);
      setActiveId(curr.id);
      onLog(`Propagating update to leaf [${idx}]: visiting [${curr.l}..${curr.r}]`, 'info');
      await delay();
      if (runRef.current !== runId) return;
      if (curr.l === curr.r) break;
      const mid = Math.floor((curr.l + curr.r) / 2);
      curr = idx <= mid ? curr.left : curr.right;
    }

    const nextArr = [...arr];
    nextArr[idx] = val;
    setArr(nextArr);
    setActiveId(null);
    setIncludedIds(pathIds);
    setFxBanner(`Updated arr[${idx}] = ${val} & refreshed ${pathIds.length} ancestor sums!`);
    onLog(`Point update complete: arr[${idx}] = ${val}.`, 'success');
    setBusy(false);
  };

  const handleReset = () => {
    runRef.current++;
    setBusy(false);
    setArr(INITIAL_ARR);
    clearStates();
    onResetLogs(`Segment Tree reset to [${INITIAL_ARR.join(', ')}].`);
  };

  return (
    <>
      <div className={`card ${styles.controlsCard}`}>
        <div className={styles.inputGroup}>
          <label>Query L</label>
          <input type="number" className={`input-field ${styles.smallInput}`} value={qLeft} onChange={(e) => setQLeft(e.target.value)} disabled={busy} />
        </div>
        <div className={styles.inputGroup}>
          <label>Query R</label>
          <input type="number" className={`input-field ${styles.smallInput}`} value={qRight} onChange={(e) => setQRight(e.target.value)} disabled={busy} />
        </div>
        <button type="button" className="btn btn-emerald" onClick={handleRangeQuery} disabled={busy}>
          Query Sum [L, R]
        </button>

        <div className={styles.inputGroup}>
          <label>Idx</label>
          <input type="number" className={`input-field ${styles.smallInput}`} value={updIdx} onChange={(e) => setUpdIdx(e.target.value)} disabled={busy} />
        </div>
        <div className={styles.inputGroup}>
          <label>New Val</label>
          <input type="number" className={`input-field ${styles.smallInput}`} value={updVal} onChange={(e) => setUpdVal(e.target.value)} disabled={busy} />
        </div>
        <button type="button" className="btn btn-primary" onClick={handlePointUpdate} disabled={busy}>
          Point Update
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      <div className={`card ${styles.canvasCard}`}>
        <div className={styles.metaBanner}>
          <span className={`${styles.metaPill} ${styles.metaHighlight} mono`}>
            Array: [{arr.join(', ')}]
          </span>
          <span>Emerald = Complete Overlap, Amber = Partial Split</span>
        </div>

        {fxBanner && (
          <div className={styles.fxBanner}>
            <Sparkles size={16} color="#10B981" />
            <span>{fxBanner}</span>
          </div>
        )}

        <div className={styles.svgWrap}>
          <svg width={tree.width} height={tree.height} viewBox={`0 0 ${tree.width} ${tree.height}`}>
            {tree.edges.map((e) => (
              <line
                key={`${e.from.id}-${e.to.id}`}
                x1={e.from.cx}
                y1={e.from.cy}
                x2={e.to.cx}
                y2={e.to.cy}
                stroke="rgba(56, 189, 248, 0.35)"
                strokeWidth="2.2"
              />
            ))}

            {tree.nodes.map((node) => {
              const isActive = activeId === node.id;
              const isIncluded = includedIds.includes(node.id);
              const isPartial = partialIds.includes(node.id);
              const stroke = isActive ? '#EC4899' : isIncluded ? '#10B981' : isPartial ? '#F59E0B' : '#38BDF8';
              const fill = isActive
                ? 'rgba(236, 72, 153, 0.28)'
                : isIncluded
                ? 'rgba(16, 185, 129, 0.25)'
                : isPartial
                ? 'rgba(245, 158, 11, 0.2)'
                : '#0F172A';

              return (
                <g key={node.id}>
                  {isActive && (
                    <circle cx={node.cx} cy={node.cy} r={24} fill="none" stroke="#EC4899" className={styles.svgHalo} />
                  )}
                  <rect
                    x={node.cx - 32}
                    y={node.cy - 22}
                    width="64"
                    height="44"
                    rx="10"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isActive || isIncluded || isPartial ? 3 : 2}
                  />
                  <text
                    x={node.cx}
                    y={node.cy - 1}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="13"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.val}
                  </text>
                  <text
                    x={node.cx}
                    y={node.cy + 14}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    [{node.l}..{node.r}]
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </>
  );
}
