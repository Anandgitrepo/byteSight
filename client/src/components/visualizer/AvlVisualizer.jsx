import { useMemo, useRef, useState } from 'react';
import { RotateCcw, Sparkles, Zap } from 'lucide-react';
import { SPEED_DELAY_MS, wait } from './dsMetadata';
import styles from './Visualizer.module.css';

const DEPTH_PALETTE = ['#38BDF8', '#A855F7', '#EC4899', '#6366F1'];

const getHeight = (n) => (n ? n.height : 0);
const getBf = (n) => (n ? getHeight(n.left) - getHeight(n.right) : 0);
const updateHeight = (n) => ({
  ...n,
  height: 1 + Math.max(getHeight(n.left), getHeight(n.right)),
});

function rotateRight(y) {
  const x = y.left;
  const t2 = x.right;
  const newY = updateHeight({ ...y, left: t2 });
  return updateHeight({ ...x, right: newY });
}

function rotateLeft(x) {
  const y = x.right;
  const t2 = y.left;
  const newX = updateHeight({ ...x, right: t2 });
  return updateHeight({ ...y, left: newX });
}

function avlInsert(node, val, events = []) {
  if (!node) return { val, height: 1, left: null, right: null };
  if (val < node.val) {
    node = { ...node, left: avlInsert(node.left, val, events) };
  } else if (val > node.val) {
    node = { ...node, right: avlInsert(node.right, val, events) };
  } else {
    return node;
  }

  node = updateHeight(node);
  const bf = getBf(node);

  // LL
  if (bf > 1 && val < node.left.val) {
    events.push(`LL Imbalance at ${node.val} (BF=${bf}) -> Right Rotation`);
    return rotateRight(node);
  }
  // RR
  if (bf < -1 && val > node.right.val) {
    events.push(`RR Imbalance at ${node.val} (BF=${bf}) -> Left Rotation`);
    return rotateLeft(node);
  }
  // LR
  if (bf > 1 && val > node.left.val) {
    events.push(`LR Imbalance at ${node.val} (BF=${bf}) -> Left-Right Double Rotation`);
    node = { ...node, left: rotateLeft(node.left) };
    return rotateRight(node);
  }
  // RL
  if (bf < -1 && val < node.right.val) {
    events.push(`RL Imbalance at ${node.val} (BF=${bf}) -> Right-Left Double Rotation`);
    node = { ...node, right: rotateRight(node.right) };
    return rotateLeft(node);
  }

  return node;
}

function avlDelete(node, val, events = []) {
  if (!node) return null;
  if (val < node.val) {
    node = { ...node, left: avlDelete(node.left, val, events) };
  } else if (val > node.val) {
    node = { ...node, right: avlDelete(node.right, val, events) };
  } else {
    if (!node.left || !node.right) {
      return node.left || node.right;
    }
    let succ = node.right;
    while (succ.left) succ = succ.left;
    node = { ...node, val: succ.val, right: avlDelete(node.right, succ.val, events) };
  }

  node = updateHeight(node);
  const bf = getBf(node);

  if (bf > 1 && getBf(node.left) >= 0) {
    events.push(`LL Rebalance at ${node.val} -> Right Rotation`);
    return rotateRight(node);
  }
  if (bf > 1 && getBf(node.left) < 0) {
    events.push(`LR Rebalance at ${node.val} -> Left-Right Rotation`);
    node = { ...node, left: rotateLeft(node.left) };
    return rotateRight(node);
  }
  if (bf < -1 && getBf(node.right) <= 0) {
    events.push(`RR Rebalance at ${node.val} -> Left Rotation`);
    return rotateLeft(node);
  }
  if (bf < -1 && getBf(node.right) > 0) {
    events.push(`RL Rebalance at ${node.val} -> Right-Left Rotation`);
    node = { ...node, right: rotateRight(node.right) };
    return rotateLeft(node);
  }
  return node;
}

const createInitialAvl = () => {
  let root = null;
  for (const v of [30, 20, 40, 10, 25, 50]) {
    root = avlInsert(root, v, []);
  }
  return root;
};

function layoutAvl(root) {
  const nodes = [];
  const edges = [];
  let order = 0;

  function assign(node, depth) {
    if (!node) return null;
    const leftPos = assign(node.left, depth + 1);
    const xIndex = order++;
    const current = {
      val: node.val,
      bf: getBf(node),
      height: node.height,
      depth,
      xIndex,
    };
    nodes.push(current);
    const rightPos = assign(node.right, depth + 1);
    if (leftPos) edges.push({ from: current, to: leftPos });
    if (rightPos) edges.push({ from: current, to: rightPos });
    return current;
  }

  assign(root, 0);
  const count = Math.max(nodes.length, 1);
  const width = Math.max(680, count * 84);
  const maxDepth = nodes.reduce((m, n) => Math.max(m, n.depth), 0);
  const height = Math.max(290, (maxDepth + 1) * 82 + 64);

  const padX = 54;
  const stepX = count > 1 ? (width - padX * 2) / (count - 1) : 0;
  for (const n of nodes) {
    n.cx = count === 1 ? width / 2 : padX + n.xIndex * stepX;
    n.cy = 54 + n.depth * 80;
  }
  return { nodes, edges, width, height };
}

export default function AvlVisualizer({ speed, onLog, onResetLogs }) {
  const [root, setRoot] = useState(createInitialAvl);
  const [valInput, setValInput] = useState('5');
  const [activeVal, setActiveVal] = useState(null);
  const [highlightVal, setHighlightVal] = useState(null);
  const [fxBanner, setFxBanner] = useState('');
  const [busy, setBusy] = useState(false);
  const runRef = useRef(0);

  const delay = () => wait(SPEED_DELAY_MS[speed] || 480);
  const layout = useMemo(() => layoutAvl(root), [root]);

  const handleInsert = async (overrideVal) => {
    const val = overrideVal !== undefined ? overrideVal : Number(valInput);
    if (Number.isNaN(val)) return onLog('Enter a valid number.', 'error');

    const runId = ++runRef.current;
    setBusy(true);
    setFxBanner('');
    setHighlightVal(null);

    let curr = root;
    while (curr) {
      setActiveVal(curr.val);
      if (val === curr.val) {
        onLog(`Value ${val} already exists in AVL tree.`, 'warn');
        await delay();
        if (runRef.current === runId) {
          setActiveVal(null);
          setBusy(false);
        }
        return;
      }
      onLog(`Traversing: ${val} ${val < curr.val ? '<' : '>'} ${curr.val}`, 'info');
      await delay();
      if (runRef.current !== runId) return;
      curr = val < curr.val ? curr.left : curr.right;
    }

    const events = [];
    const nextRoot = avlInsert(root, val, events);
    setRoot(nextRoot);
    setActiveVal(null);
    setHighlightVal(val);

    if (events.length > 0) {
      const msg = events.join(' | ');
      setFxBanner(`Self-Balancing Rotation Fired: ${msg}`);
      onLog(`Inserted ${val}. ${msg}`, 'warn');
    } else {
      setFxBanner(`Inserted ${val} — Tree remains balanced (|BF| <= 1)`);
      onLog(`Inserted ${val}. All balance factors valid.`, 'success');
    }

    await delay();
    if (runRef.current === runId) setBusy(false);
  };

  const handleDelete = async () => {
    const val = Number(valInput);
    if (Number.isNaN(val)) return onLog('Enter a valid number to delete.', 'error');
    if (!root) return onLog('AVL tree is empty.', 'error');

    const runId = ++runRef.current;
    setBusy(true);
    setFxBanner('');
    setHighlightVal(null);

    let curr = root;
    let found = false;
    while (curr) {
      setActiveVal(curr.val);
      await delay();
      if (runRef.current !== runId) return;
      if (curr.val === val) {
        found = true;
        break;
      }
      curr = val < curr.val ? curr.left : curr.right;
    }

    if (!found) {
      setActiveVal(null);
      onLog(`Node ${val} not found in AVL tree.`, 'error');
      setBusy(false);
      return;
    }

    const events = [];
    setRoot(avlDelete(root, val, events));
    setActiveVal(null);
    if (events.length > 0) {
      const msg = events.join(' | ');
      setFxBanner(`Post-Delete Rotation: ${msg}`);
      onLog(`Deleted ${val}. ${msg}`, 'warn');
    } else {
      setFxBanner(`Deleted ${val} — Tree remains balanced`);
      onLog(`Deleted ${val}.`, 'success');
    }
    setBusy(false);
  };

  const handleTriggerRotationDemo = async () => {
    const runId = ++runRef.current;
    setBusy(true);
    setFxBanner('Setting up LR Rotation Demo: [30, 10] then inserting 20...');
    let demoRoot = avlInsert(null, 30, []);
    demoRoot = avlInsert(demoRoot, 10, []);
    setRoot(demoRoot);
    onLog('Demo setup: root=30, left=10. Next inserting 20 to trigger LR Double Rotation!', 'info');
    await delay();
    if (runRef.current !== runId) return;

    const events = [];
    demoRoot = avlInsert(demoRoot, 20, events);
    setRoot(demoRoot);
    setHighlightVal(20);
    setFxBanner(`Rotation Demo: ${events[0]}`);
    onLog(events[0], 'success');
    setBusy(false);
  };

  const handleReset = () => {
    runRef.current++;
    setBusy(false);
    setRoot(createInitialAvl());
    setActiveVal(null);
    setHighlightVal(null);
    setFxBanner('');
    onResetLogs('AVL Tree reset to [30, 20, 40, 10, 25, 50].');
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
        <button type="button" className="btn btn-primary" onClick={() => handleInsert()} disabled={busy}>
          Insert &amp; Rebalance
        </button>
        <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={busy}>
          Delete Node
        </button>
        <button type="button" className="btn btn-amber" onClick={handleTriggerRotationDemo} disabled={busy}>
          <Zap size={15} />
          Demo LR Rotation
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      <div className={`card ${styles.canvasCard}`}>
        <div className={styles.metaBanner}>
          <span className={`${styles.metaPill} ${styles.metaHighlight} mono`}>
            Height: {getHeight(root)}
          </span>
          <span className={`${styles.metaPill} mono`}>
            Nodes: {layout.nodes.length}
          </span>
          <span>Each node displays its Balance Factor (BF = h(L) - h(R)).</span>
        </div>

        {fxBanner && (
          <div className={styles.fxBanner}>
            <Sparkles size={16} color="#EC4899" />
            <span>{fxBanner}</span>
          </div>
        )}

        {layout.nodes.length === 0 ? (
          <div className="empty-state">AVL Tree is empty</div>
        ) : (
          <div className={styles.svgWrap}>
            <svg width={layout.width} height={layout.height} viewBox={`0 0 ${layout.width} ${layout.height}`}>
              <defs>
                <filter id="avlGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {layout.edges.map((e) => (
                <line
                  key={`${e.from.val}-${e.to.val}`}
                  x1={e.from.cx}
                  y1={e.from.cy}
                  x2={e.to.cx}
                  y2={e.to.cy}
                  stroke="rgba(168, 85, 247, 0.5)"
                  strokeWidth="2.6"
                />
              ))}

              {layout.nodes.map((node) => {
                const isActive = activeVal === node.val;
                const isNew = highlightVal === node.val;
                const stroke = isActive ? '#F59E0B' : isNew ? '#10B981' : DEPTH_PALETTE[node.depth % DEPTH_PALETTE.length];
                const fill = isActive ? 'rgba(245, 158, 11, 0.25)' : isNew ? 'rgba(16, 185, 129, 0.25)' : '#0F172A';

                return (
                  <g key={node.val}>
                    {isActive && (
                      <circle cx={node.cx} cy={node.cy} r={24} fill="none" stroke="#F59E0B" className={styles.svgHalo} />
                    )}
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={22}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isActive || isNew ? 3.5 : 2.5}
                      filter={isActive || isNew ? 'url(#avlGlow)' : undefined}
                    />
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
                    {/* Balance Factor Pill */}
                    <rect
                      x={node.cx + 12}
                      y={node.cy - 28}
                      width="34"
                      height="17"
                      rx="6"
                      fill="#1E293B"
                      stroke={node.bf === 0 ? '#10B981' : '#38BDF8'}
                      strokeWidth="1.2"
                    />
                    <text
                      x={node.cx + 29}
                      y={node.cy - 16}
                      textAnchor="middle"
                      fill={node.bf === 0 ? '#10B981' : '#38BDF8'}
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      BF:{node.bf}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </div>
    </>
  );
}
