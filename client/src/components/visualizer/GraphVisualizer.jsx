import { useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { SPEED_DELAY_MS, wait } from './dsMetadata';
import styles from './Visualizer.module.css';

const GRAPH_NODES = [
  { id: 0, cx: 110, cy: 140 },
  { id: 1, cx: 245, cy: 58 },
  { id: 2, cx: 245, cy: 222 },
  { id: 3, cx: 405, cy: 58 },
  { id: 4, cx: 405, cy: 222 },
  { id: 5, cx: 555, cy: 140 },
];

const GRAPH_EDGES = [
  { u: 0, v: 1, w: 4 },
  { u: 0, v: 2, w: 2 },
  { u: 1, v: 2, w: 1 },
  { u: 1, v: 3, w: 5 },
  { u: 2, v: 4, w: 8 },
  { u: 2, v: 3, w: 3 },
  { u: 3, v: 4, w: 2 },
  { u: 3, v: 5, w: 6 },
  { u: 4, v: 5, w: 3 },
];

const buildAdj = () => {
  const adj = Array.from({ length: GRAPH_NODES.length }, () => []);
  for (const { u, v, w } of GRAPH_EDGES) {
    adj[u].push({ to: v, w });
    adj[v].push({ to: u, w });
  }
  return adj;
};

const edgeKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);

export default function GraphVisualizer({ speed, onLog, onResetLogs }) {
  const [startNode, setStartNode] = useState(0);
  const [activeNode, setActiveNode] = useState(null);
  const [visitedNodes, setVisitedNodes] = useState([]);
  const [activeEdge, setActiveEdge] = useState(null);
  const [traversedEdges, setTraversedEdges] = useState([]);
  const [distances, setDistances] = useState(null);
  const [fxBanner, setFxBanner] = useState('');
  const [busy, setBusy] = useState(false);
  const runRef = useRef(0);

  const delay = () => wait(SPEED_DELAY_MS[speed] || 480);

  const clearStates = () => {
    setActiveNode(null);
    setVisitedNodes([]);
    setActiveEdge(null);
    setTraversedEdges([]);
    setDistances(null);
    setFxBanner('');
  };

  const runBfs = async () => {
    const runId = ++runRef.current;
    setBusy(true);
    clearStates();

    const adj = buildAdj();
    const visited = new Set([startNode]);
    const queue = [startNode];
    const order = [];
    onLog(`Starting BFS from node ${startNode}...`, 'info');

    while (queue.length > 0) {
      const u = queue.shift();
      setActiveNode(u);
      order.push(u);
      setVisitedNodes([...order]);
      onLog(`BFS popped ${u} from Queue. Exploring neighbors...`, 'info');
      await delay();
      if (runRef.current !== runId) return;

      for (const { to } of adj[u]) {
        if (!visited.has(to)) {
          visited.add(to);
          queue.push(to);
          const ek = edgeKey(u, to);
          setActiveEdge(ek);
          setTraversedEdges((prev) => [...prev, ek]);
          onLog(`Discovered ${to} via edge ${u}—${to}`, 'success');
          await delay();
          if (runRef.current !== runId) return;
        }
      }
    }

    setActiveNode(null);
    setActiveEdge(null);
    setFxBanner(`BFS Complete: [${order.join(' → ')}]`);
    setBusy(false);
  };

  const runDfs = async () => {
    const runId = ++runRef.current;
    setBusy(true);
    clearStates();

    const adj = buildAdj();
    const visited = new Set();
    const order = [];
    onLog(`Starting DFS from node ${startNode}...`, 'info');

    async function dfs(u, parent = null) {
      if (runRef.current !== runId) return;
      visited.add(u);
      order.push(u);
      setActiveNode(u);
      setVisitedNodes([...order]);
      if (parent !== null) {
        const ek = edgeKey(parent, u);
        setActiveEdge(ek);
        setTraversedEdges((prev) => [...prev, ek]);
      }
      onLog(`DFS visiting node ${u}`, 'info');
      await delay();
      if (runRef.current !== runId) return;

      for (const { to } of adj[u]) {
        if (!visited.has(to)) {
          await dfs(to, u);
        }
      }
    }

    await dfs(startNode);
    if (runRef.current !== runId) return;
    setActiveNode(null);
    setActiveEdge(null);
    setFxBanner(`DFS Complete: [${order.join(' → ')}]`);
    setBusy(false);
  };

  const runDijkstra = async () => {
    const runId = ++runRef.current;
    setBusy(true);
    clearStates();

    const adj = buildAdj();
    const dist = Array(GRAPH_NODES.length).fill(Infinity);
    dist[startNode] = 0;
    setDistances([...dist]);
    const finalized = [];
    const pq = [[0, startNode]];

    onLog(`Running Dijkstra Shortest Path from source ${startNode}...`, 'info');

    while (pq.length > 0) {
      pq.sort((a, b) => a[0] - b[0]);
      const [d, u] = pq.shift();
      if (d > dist[u]) continue;

      setActiveNode(u);
      finalized.push(u);
      setVisitedNodes([...finalized]);
      onLog(`Finalized node ${u} with shortest distance ${d}`, 'success');
      await delay();
      if (runRef.current !== runId) return;

      for (const { to, w } of adj[u]) {
        if (dist[u] + w < dist[to]) {
          dist[to] = dist[u] + w;
          setDistances([...dist]);
          const ek = edgeKey(u, to);
          setActiveEdge(ek);
          setTraversedEdges((prev) => [...prev, ek]);
          pq.push([dist[to], to]);
          onLog(`Relaxed edge ${u}→${to} (w=${w}): dist[${to}] = ${dist[to]}`, 'warn');
          await delay();
          if (runRef.current !== runId) return;
        }
      }
    }

    setActiveNode(null);
    setActiveEdge(null);
    setFxBanner(`Dijkstra Shortest Distances from ${startNode}: [${dist.join(', ')}]`);
    setBusy(false);
  };

  const handleReset = () => {
    runRef.current++;
    setBusy(false);
    clearStates();
    onResetLogs('Graph sandbox reset.');
  };

  return (
    <>
      <div className={`card ${styles.controlsCard}`}>
        <div className={styles.inputGroup}>
          <label>Start Node</label>
          <select
            className="select-field"
            value={startNode}
            onChange={(e) => setStartNode(Number(e.target.value))}
            disabled={busy}
          >
            {GRAPH_NODES.map((n) => (
              <option key={n.id} value={n.id}>
                Node {n.id}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn btn-primary" onClick={runBfs} disabled={busy}>
          Run BFS
        </button>
        <button type="button" className="btn btn-amber" onClick={runDfs} disabled={busy}>
          Run DFS
        </button>
        <button type="button" className="btn btn-emerald" onClick={runDijkstra} disabled={busy}>
          Run Dijkstra
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      <div className={`card ${styles.canvasCard}`}>
        <div className={styles.metaBanner}>
          <span className={`${styles.metaPill} ${styles.metaHighlight} mono`}>
            Vertices: {GRAPH_NODES.length} | Edges: {GRAPH_EDGES.length}
          </span>
          <span>Weighted undirected graph</span>
        </div>

        {fxBanner && (
          <div className={styles.fxBanner}>
            <Sparkles size={16} color="#EC4899" />
            <span>{fxBanner}</span>
          </div>
        )}

        <div className={styles.svgWrap}>
          <svg width="670" height="280" viewBox="0 0 670 280">
            {GRAPH_EDGES.map(({ u, v, w }) => {
              const n1 = GRAPH_NODES[u];
              const n2 = GRAPH_NODES[v];
              const ek = edgeKey(u, v);
              const isAct = activeEdge === ek;
              const isTrav = traversedEdges.includes(ek);
              const mx = (n1.cx + n2.cx) / 2;
              const my = (n1.cy + n2.cy) / 2;

              return (
                <g key={ek}>
                  <line
                    x1={n1.cx}
                    y1={n1.cy}
                    x2={n2.cx}
                    y2={n2.cy}
                    className={isAct ? styles.svgActiveEdge : ''}
                    stroke={isAct ? '#EC4899' : isTrav ? '#10B981' : 'rgba(148, 163, 184, 0.35)'}
                    strokeWidth={isAct ? 4 : isTrav ? 3 : 2}
                  />
                  <rect x={mx - 11} y={my - 10} width="22" height="19" rx="5" fill="#0F172A" stroke="rgba(148,163,184,0.3)" />
                  <text
                    x={mx}
                    y={my + 4}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {w}
                  </text>
                </g>
              );
            })}

            {GRAPH_NODES.map((node) => {
              const isAct = activeNode === node.id;
              const isVis = visitedNodes.includes(node.id);
              const stroke = isAct ? '#F59E0B' : isVis ? '#10B981' : '#38BDF8';
              const fill = isAct ? 'rgba(245,158,11,0.28)' : isVis ? 'rgba(16,185,129,0.24)' : '#0F172A';

              return (
                <g key={node.id}>
                  {isAct && (
                    <circle cx={node.cx} cy={node.cy} r={24} fill="none" stroke="#F59E0B" className={styles.svgHalo} />
                  )}
                  <circle cx={node.cx} cy={node.cy} r={22} fill={fill} stroke={stroke} strokeWidth={isAct || isVis ? 3.5 : 2.5} />
                  <text
                    x={node.cx}
                    y={node.cy + 5}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="14"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.id}
                  </text>
                  {distances && (
                    <text
                      x={node.cx}
                      y={node.cy + 38}
                      textAnchor="middle"
                      fill="#38BDF8"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      d={distances[node.id] === Infinity ? '∞' : distances[node.id]}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {visitedNodes.length > 0 && (
          <div className={styles.traversalTrail}>
            <strong>Visited Sequence:</strong>
            {visitedNodes.map((v, i) => (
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
