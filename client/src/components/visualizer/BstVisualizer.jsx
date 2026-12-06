import { useMemo, useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { SPEED_DELAY_MS, wait } from './dsMetadata';
import styles from './Visualizer.module.css';

const DEPTH_PALETTE = ['#38BDF8', '#818CF8', '#EC4899', '#A855F7', '#06B6D4'];

const createInitialBst = () => {
  const values = [50, 30, 70, 20, 40, 60, 80];
  let root = null;
  for (const v of values) root = insertSync(root, v);
  return root;
};

function insertSync(node, val) {
  if (!node) return { val, left: null, right: null };
  if (val < node.val) return { ...node, left: insertSync(node.left, val) };
  if (val > node.val) return { ...node, right: insertSync(node.right, val) };
  return node;
}

function deleteSync(node, val) {
  if (!node) return null;
  if (val < node.val) return { ...node, left: deleteSync(node.left, val) };
  if (val > node.val) return { ...node, right: deleteSync(node.right, val) };
  if (!node.left) return node.right;
  if (!node.right) return node.left;

  let successor = node.right;
  while (successor.left) successor = successor.left;
  return {
    val: successor.val,
    left: node.left,
    right: deleteSync(node.right, successor.val),
  };
}

function layoutBst(root) {
  const nodes = [];
  const edges = [];
  let order = 0;

  function assign(node, depth) {
    if (!node) return null;
    const leftPos = assign(node.left, depth + 1);
    const xIndex = order++;
    const current = { val: node.val, depth, xIndex };
    nodes.push(current);
    const rightPos = assign(node.right, depth + 1);
    if (leftPos) edges.push({ from: current, to: leftPos });
    if (rightPos) edges.push({ from: current, to: rightPos });
    return current;
  }

  assign(root, 0);

  const count = Math.max(nodes.length, 1);
  const width = Math.max(680, count * 80);
  const maxDepth = nodes.reduce((m, n) => Math.max(m, n.depth), 0);
  const height = Math.max(270, (maxDepth + 1) * 78 + 56);

  const padX = 50;
  const stepX = count > 1 ? (width - padX * 2) / (count - 1) : 0;

  for (const n of nodes) {
    n.cx = count === 1 ? width / 2 : padX + n.xIndex * stepX;
    n.cy = 48 + n.depth * 76;
  }

  return { nodes, edges, width, height };
}

export default function BstVisualizer({ speed, onLog, onResetLogs }) {
  const [root, setRoot] = useState(createInitialBst);
  const [valInput, setValInput] = useState('45');
  const [activeVal, setActiveVal] = useState(null);
  const [visitedVals, setVisitedVals] = useState([]);
  const [activeEdgeKey, setActiveEdgeKey] = useState(null);
  const [fxBanner, setFxBanner] = useState('');
  const [traversalName, setTraversalName] = useState('');
  const [busy, setBusy] = useState(false);
  const runRef = useRef(0);

  const delay = () => wait(SPEED_DELAY_MS[speed] || 480);
  const layout = useMemo(() => layoutBst(root), [root]);

  const clearHighlights = () => {
    setActiveVal(null);
    setVisitedVals([]);
    setActiveEdgeKey(null);
    setFxBanner('');
    setTraversalName('');
  };

  const handleInsert = async () => {
    const val = Number(valInput);
    if (Number.isNaN(val)) return onLog('Enter a valid number to insert.', 'error');

    const runId = ++runRef.current;
    setBusy(true);
    clearHighlights();

    let curr = root;
    while (curr) {
      setActiveVal(curr.val);
      if (val === curr.val) {
        onLog(`Value ${val} already exists in BST.`, 'warn');
        await delay();
        if (runRef.current === runId) {
          setActiveVal(null);
          setBusy(false);
        }
        return;
      }
      const nextChild = val < curr.val ? curr.left : curr.right;
      if (nextChild) setActiveEdgeKey(`${curr.val}-${nextChild.val}`);
      onLog(`Comparing ${val} with ${curr.val} -> branching ${val < curr.val ? 'LEFT' : 'RIGHT'}.`, 'info');
      await delay();
      if (runRef.current !== runId) return;
      curr = nextChild;
    }

    setRoot((prev) => insertSync(prev, val));
    setActiveVal(null);
    setActiveEdgeKey(null);
    setVisitedVals([val]);
    setFxBanner(`Inserted ${val} into BST!`);
    onLog(`Inserted ${val} as a new BST leaf node.`, 'success');
    await delay();
    if (runRef.current === runId) setBusy(false);
  };

  const handleSearch = async () => {
    const target = Number(valInput);
    if (Number.isNaN(target)) return onLog('Enter a valid number to search.', 'error');
    if (!root) return onLog('BST is empty.', 'error');

    const runId = ++runRef.current;
    setBusy(true);
    clearHighlights();

    let curr = root;
    while (curr) {
      setActiveVal(curr.val);
      onLog(`Inspecting node ${curr.val}...`, 'info');
      await delay();
      if (runRef.current !== runId) return;

      if (curr.val === target) {
        setActiveVal(null);
        setActiveEdgeKey(null);
        setVisitedVals([curr.val]);
        setFxBanner(`Target ${target} Found!`);
        onLog(`Found ${target} in BST!`, 'success');
        setBusy(false);
        return;
      }
      const nextChild = target < curr.val ? curr.left : curr.right;
      if (nextChild) setActiveEdgeKey(`${curr.val}-${nextChild.val}`);
      onLog(`${target} ${target < curr.val ? '<' : '>'} ${curr.val} -> moving ${target < curr.val ? 'left' : 'right'}.`, 'info');
      curr = nextChild;
    }

    setActiveVal(null);
    setActiveEdgeKey(null);
    setFxBanner(`Value ${target} not found in BST.`);
    onLog(`Value ${target} not found in BST.`, 'error');
    setBusy(false);
  };

  const handleDelete = async () => {
    const target = Number(valInput);
    if (Number.isNaN(target)) return onLog('Enter a valid number to delete.', 'error');
    if (!root) return onLog('BST is empty.', 'error');

    const runId = ++runRef.current;
    setBusy(true);
    clearHighlights();

    let curr = root;
    let found = false;
    while (curr) {
      setActiveVal(curr.val);
      onLog(`Locating ${target}: checking node ${curr.val}...`, 'info');
      await delay();
      if (runRef.current !== runId) return;

      if (curr.val === target) {
        found = true;
        break;
      }
      const nextChild = target < curr.val ? curr.left : curr.right;
      if (nextChild) setActiveEdgeKey(`${curr.val}-${nextChild.val}`);
      curr = nextChild;
    }

    if (!found) {
      setActiveVal(null);
      setActiveEdgeKey(null);
      onLog(`Node ${target} does not exist in BST.`, 'error');
      setBusy(false);
      return;
    }

    onLog(`Deleting ${target} and restructuring child pointers...`, 'warn');
    await delay();
    if (runRef.current !== runId) return;

    setRoot((prev) => deleteSync(prev, target));
    setActiveVal(null);
    setActiveEdgeKey(null);
    setFxBanner(`Deleted node ${target} from BST`);
    onLog(`Deleted node ${target} from BST.`, 'success');
    setBusy(false);
  };

  const runTraversal = async (mode) => {
    if (!root) return onLog('BST is empty.', 'error');

    const runId = ++runRef.current;
    setBusy(true);
    clearHighlights();
    setTraversalName(mode);

    const sequence = [];
    const traverse = (node) => {
      if (!node) return;
      if (mode === 'Preorder') sequence.push(node.val);
      traverse(node.left);
      if (mode === 'Inorder') sequence.push(node.val);
      traverse(node.right);
      if (mode === 'Postorder') sequence.push(node.val);
    };
    traverse(root);

    onLog(`Starting ${mode} traversal across ${sequence.length} nodes...`, 'info');

    for (const val of sequence) {
      setActiveVal(val);
      await delay();
      if (runRef.current !== runId) return;
      setVisitedVals((prev) => [...prev, val]);
      onLog(`${mode} visited: ${val}`, 'success');
    }

    setActiveVal(null);
    setFxBanner(`${mode} Traversal Complete: [${sequence.join(' → ')}]`);
    onLog(`${mode} complete: [${sequence.join(', ')}]`, 'success');
    setBusy(false);
  };

  const handleReset = () => {
    runRef.current++;
    setBusy(false);
    setRoot(createInitialBst());
    clearHighlights();
    onResetLogs('BST reset to balanced sample [50, 30, 70, 20, 40, 60, 80].');
  };

  return (
    <>
      <div className={`card ${styles.controlsCard}`}>
        <div className={styles.inputGroup}>
          <label>Node Value</label>
          <input
            type="number"
            className={`input-field ${styles.smallInput}`}
            value={valInput}
            onChange={(e) => setValInput(e.target.value)}
            disabled={busy}
          />
        </div>
        <button type="button" className="btn btn-primary" onClick={handleInsert} disabled={busy}>
          Insert Node
        </button>
        <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={busy}>
          Delete Node
        </button>
        <button type="button" className="btn btn-amber" onClick={handleSearch} disabled={busy}>
          Search Node
        </button>
        <button type="button" className="btn btn-emerald" onClick={() => runTraversal('Inorder')} disabled={busy}>
          Inorder
        </button>
        <button type="button" className="btn btn-emerald" onClick={() => runTraversal('Preorder')} disabled={busy}>
          Preorder
        </button>
        <button type="button" className="btn btn-emerald" onClick={() => runTraversal('Postorder')} disabled={busy}>
          Postorder
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      <div className={`card ${styles.canvasCard}`}>
        <div className={styles.metaBanner}>
          <span className={`${styles.metaPill} ${styles.metaHighlight} mono`}>
            Nodes: {layout.nodes.length}
          </span>
          <span className={`${styles.metaPill} mono`}>
            Root: {root ? root.val : 'NULL'}
          </span>
          <span>Rainbow depth coloring + animated laser edges.</span>
        </div>

        {fxBanner && (
          <div className={styles.fxBanner}>
            <Sparkles size={16} color="#F59E0B" />
            <span>{fxBanner}</span>
          </div>
        )}

        {layout.nodes.length === 0 ? (
          <div className="empty-state">Tree is empty (Root = NULL)</div>
        ) : (
          <div className={styles.svgWrap}>
            <svg width={layout.width} height={layout.height} viewBox={`0 0 ${layout.width} ${layout.height}`}>
              <defs>
                <filter id="bstGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {layout.edges.map((edge) => {
                const edgeId = `${edge.from.val}-${edge.to.val}`;
                const isEdgeActive = activeEdgeKey === edgeId;
                return (
                  <line
                    key={edgeId}
                    x1={edge.from.cx}
                    y1={edge.from.cy}
                    x2={edge.to.cx}
                    y2={edge.to.cy}
                    className={isEdgeActive ? styles.svgActiveEdge : ''}
                    stroke={isEdgeActive ? '#F59E0B' : 'rgba(148, 163, 184, 0.45)'}
                    strokeWidth={isEdgeActive ? 3.5 : 2.5}
                    filter={isEdgeActive ? 'url(#bstGlow)' : undefined}
                  />
                );
              })}

              {layout.nodes.map((node) => {
                const isActive = activeVal === node.val;
                const isVisited = visitedVals.includes(node.val);
                const baseColor = DEPTH_PALETTE[node.depth % DEPTH_PALETTE.length];
                const stroke = isActive ? '#F59E0B' : isVisited ? '#10B981' : baseColor;
                const fill = isActive
                  ? 'rgba(245, 158, 11, 0.28)'
                  : isVisited
                  ? 'rgba(16, 185, 129, 0.26)'
                  : '#0F172A';

                return (
                  <g key={node.val} className={styles.svgNodeGroup}>
                    {isActive && (
                      <circle
                        cx={node.cx}
                        cy={node.cy}
                        r={24}
                        fill="none"
                        stroke="#F59E0B"
                        className={styles.svgHalo}
                      />
                    )}
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={22}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isActive || isVisited ? 3.5 : 2.5}
                      filter={isActive || isVisited ? 'url(#bstGlow)' : undefined}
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
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        {visitedVals.length > 0 && (
          <div className={styles.traversalTrail}>
            <strong>{traversalName ? `${traversalName} Order:` : 'Result:'}</strong>
            {visitedVals.map((v, i) => (
              <span key={`${v}-${i}`} className={`${styles.trailChip} mono`}>
                {v}
              </span>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
