import { useMemo, useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { SPEED_DELAY_MS, wait } from './dsMetadata';
import styles from './Visualizer.module.css';

const DEPTH_COLORS = ['#38BDF8', '#A855F7', '#EC4899', '#F59E0B', '#6366F1'];
const INITIAL_WORDS = ['code', 'coder', 'cat', 'data', 'dart'];

function buildTrieFromWords(words) {
  const root = { id: 'root', char: 'ROOT', isEnd: false, children: {} };
  for (const raw of words) {
    const word = raw.trim().toLowerCase();
    if (!word) continue;
    let curr = root;
    let path = '';
    for (const ch of word) {
      path += ch;
      if (!curr.children[ch]) {
        curr.children[ch] = { id: path, char: ch, isEnd: false, children: {} };
      }
      curr = curr.children[ch];
    }
    curr.isEnd = true;
  }
  return root;
}

function layoutTrie(root) {
  const nodes = [];
  const edges = [];
  let leafX = 0;

  function assign(node, depth) {
    const keys = Object.keys(node.children).sort();
    let cx;
    if (keys.length === 0) {
      cx = leafX++;
    } else {
      const childPositions = keys.map((k) => assign(node.children[k], depth + 1));
      cx = childPositions.reduce((sum, c) => sum + c.xIndex, 0) / childPositions.length;
    }

    const current = {
      id: node.id,
      char: node.char,
      isEnd: node.isEnd,
      depth,
      xIndex: cx,
    };
    nodes.push(current);

    for (const k of keys) {
      const childNode = nodes.find((n) => n.id === node.children[k].id);
      if (childNode) edges.push({ from: current, to: childNode });
    }
    return current;
  }

  assign(root, 0);
  const leafCount = Math.max(leafX, 1);
  const width = Math.max(660, leafCount * 95);
  const maxDepth = nodes.reduce((m, n) => Math.max(m, n.depth), 0);
  const height = Math.max(260, (maxDepth + 1) * 74 + 54);
  const padX = 54;
  const stepX = leafCount > 1 ? (width - padX * 2) / (leafCount - 1) : 0;

  for (const n of nodes) {
    n.cx = leafCount === 1 ? width / 2 : padX + n.xIndex * stepX;
    n.cy = 44 + n.depth * 72;
  }
  return { nodes, edges, width, height };
}

export default function TrieVisualizer({ speed, onLog, onResetLogs }) {
  const [words, setWords] = useState(INITIAL_WORDS);
  const [wordInput, setWordInput] = useState('core');
  const [activeId, setActiveId] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [fxBanner, setFxBanner] = useState('');
  const [busy, setBusy] = useState(false);
  const runRef = useRef(0);

  const trieRoot = useMemo(() => buildTrieFromWords(words), [words]);
  const layout = useMemo(() => layoutTrie(trieRoot), [trieRoot]);
  const delay = () => wait(SPEED_DELAY_MS[speed] || 480);

  const cleanWord = () => wordInput.trim().toLowerCase().replace(/[^a-z]/g, '');

  const handleInsert = async () => {
    const word = cleanWord();
    if (!word) return onLog('Enter alphabetic characters (a-z) to insert.', 'error');
    if (word.length > 8) return onLog('Keep word length <= 8 for clear visualization.', 'warn');

    const runId = ++runRef.current;
    setBusy(true);
    setFxBanner('');
    setMatchedIds([]);

    const nextWords = words.includes(word) ? words : [...words, word];
    setWords(nextWords);

    let prefix = '';
    const trail = ['root'];
    setActiveId('root');
    onLog(`Inserting "${word}" into Trie...`, 'info');
    await delay();
    if (runRef.current !== runId) return;

    for (const ch of word) {
      prefix += ch;
      setActiveId(prefix);
      trail.push(prefix);
      onLog(`Step '${ch}' -> node "${prefix}"`, 'info');
      await delay();
      if (runRef.current !== runId) return;
    }

    setActiveId(null);
    setMatchedIds(trail);
    setFxBanner(`Inserted "${word}"! End-of-Word ★ marked at "${prefix}"`);
    onLog(`Word "${word}" stored in Trie.`, 'success');
    setBusy(false);
  };

  const runSearch = async (prefixOnly) => {
    const word = cleanWord();
    if (!word) return onLog('Enter alphabetic characters (a-z) to search.', 'error');

    const runId = ++runRef.current;
    setBusy(true);
    setFxBanner('');
    setMatchedIds([]);

    let curr = trieRoot;
    let prefix = '';
    const trail = ['root'];
    setActiveId('root');
    await delay();
    if (runRef.current !== runId) return;

    for (const ch of word) {
      if (!curr.children[ch]) {
        setActiveId(null);
        setFxBanner(`"${word}" does NOT exist (${ch} branch missing)`);
        onLog(`Character '${ch}' not found after "${prefix || 'ROOT'}".`, 'error');
        setBusy(false);
        return;
      }
      curr = curr.children[ch];
      prefix += ch;
      trail.push(prefix);
      setActiveId(prefix);
      onLog(`Matched '${ch}' -> "${prefix}"`, 'info');
      await delay();
      if (runRef.current !== runId) return;
    }

    setActiveId(null);
    if (prefixOnly || curr.isEnd) {
      setMatchedIds(trail);
      const label = prefixOnly ? `Prefix "${word}" EXISTS!` : `Word "${word}" FOUND (★ EOW)!`;
      setFxBanner(label);
      onLog(label, 'success');
    } else {
      setFxBanner(`"${word}" is only a prefix, not a complete End-of-Word!`);
      onLog(`Path "${word}" exists, but isEnd = false.`, 'warn');
    }
    setBusy(false);
  };

  const handleDelete = async () => {
    const word = cleanWord();
    if (!word) return onLog('Enter a word to delete.', 'error');
    if (!words.includes(word)) {
      setFxBanner(`"${word}" is not in the Trie.`);
      return onLog(`Word "${word}" not found in Trie.`, 'error');
    }
    setWords((prev) => prev.filter((w) => w !== word));
    setMatchedIds([]);
    setActiveId(null);
    setFxBanner(`Removed "${word}" from Trie`);
    onLog(`Deleted "${word}" from Trie.`, 'success');
  };

  const handleReset = () => {
    runRef.current++;
    setBusy(false);
    setWords(INITIAL_WORDS);
    setActiveId(null);
    setMatchedIds([]);
    setFxBanner('');
    onResetLogs(`Trie reset with words: [${INITIAL_WORDS.join(', ')}].`);
  };

  return (
    <>
      <div className={`card ${styles.controlsCard}`}>
        <div className={styles.inputGroup}>
          <label>Word (a–z)</label>
          <input
            type="text"
            className={`input-field ${styles.textInput}`}
            value={wordInput}
            onChange={(e) => setWordInput(e.target.value)}
            disabled={busy}
          />
        </div>
        <button type="button" className="btn btn-primary" onClick={handleInsert} disabled={busy}>
          Insert Word
        </button>
        <button type="button" className="btn btn-emerald" onClick={() => runSearch(false)} disabled={busy}>
          Search Word
        </button>
        <button type="button" className="btn btn-amber" onClick={() => runSearch(true)} disabled={busy}>
          StartsWith Prefix
        </button>
        <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={busy}>
          Delete Word
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      <div className={`card ${styles.canvasCard}`}>
        <div className={styles.metaBanner}>
          <span className={`${styles.metaPill} ${styles.metaHighlight} mono`}>
            Words ({words.length}): {words.join(', ')}
          </span>
          <span>★ indicates End-of-Word node</span>
        </div>

        {fxBanner && (
          <div className={styles.fxBanner}>
            <Sparkles size={16} color="#38BDF8" />
            <span>{fxBanner}</span>
          </div>
        )}

        <div className={styles.svgWrap}>
          <svg width={layout.width} height={layout.height} viewBox={`0 0 ${layout.width} ${layout.height}`}>
            {layout.edges.map((e) => {
              const isEdgeMatched = matchedIds.includes(e.from.id) && matchedIds.includes(e.to.id);
              const isEdgeActive = activeId === e.to.id;
              return (
                <line
                  key={`${e.from.id}-${e.to.id}`}
                  x1={e.from.cx}
                  y1={e.from.cy}
                  x2={e.to.cx}
                  y2={e.to.cy}
                  className={isEdgeActive ? styles.svgActiveEdge : ''}
                  stroke={isEdgeActive ? '#F59E0B' : isEdgeMatched ? '#10B981' : 'rgba(148, 163, 184, 0.4)'}
                  strokeWidth={isEdgeActive || isEdgeMatched ? 3.5 : 2.2}
                />
              );
            })}

            {layout.nodes.map((node) => {
              const isActive = activeId === node.id;
              const isMatched = matchedIds.includes(node.id);
              const color = isActive
                ? '#F59E0B'
                : isMatched
                ? '#10B981'
                : DEPTH_COLORS[node.depth % DEPTH_COLORS.length];

              return (
                <g key={node.id}>
                  {isActive && (
                    <circle cx={node.cx} cy={node.cy} r={22} fill="none" stroke="#F59E0B" className={styles.svgHalo} />
                  )}
                  <circle
                    cx={node.cx}
                    cy={node.cy}
                    r={node.id === 'root' ? 22 : 19}
                    fill={isActive ? 'rgba(245,158,11,0.25)' : isMatched ? 'rgba(16,185,129,0.24)' : '#0F172A'}
                    stroke={node.isEnd && !isActive ? '#10B981' : color}
                    strokeWidth={node.isEnd || isActive || isMatched ? 3.2 : 2.2}
                  />
                  <text
                    x={node.cx}
                    y={node.cy + 5}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize={node.id === 'root' ? '10' : '14'}
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.char.toUpperCase()}
                  </text>
                  {node.isEnd && (
                    <text x={node.cx + 16} y={node.cy - 12} fontSize="13" fill="#10B981">
                      ★
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </>
  );
}
