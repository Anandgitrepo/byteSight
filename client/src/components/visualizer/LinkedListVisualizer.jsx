import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { SPEED_DELAY_MS, wait } from './dsMetadata';
import styles from './Visualizer.module.css';

let uidCounter = 100;
const makeNode = (val) => ({ id: ++uidCounter, val });
const INITIAL_NODES = () => [makeNode(10), makeNode(20), makeNode(30), makeNode(40)];

export default function LinkedListVisualizer({ speed, onLog, onResetLogs }) {
  const [nodes, setNodes] = useState(INITIAL_NODES);
  const [valInput, setValInput] = useState('25');
  const [posInput, setPosInput] = useState('2');
  const [activeId, setActiveId] = useState(null);
  const [successId, setSuccessId] = useState(null);
  const [pointers, setPointers] = useState({}); // { [nodeId]: 'CURR' | 'PREV' | 'NEXT' }
  const [reversedArrowsUntil, setReversedArrowsUntil] = useState(-1);
  const [busy, setBusy] = useState(false);
  const runRef = useRef(0);

  const delay = () => wait(SPEED_DELAY_MS[speed] || 480);

  const clearHighlights = () => {
    setActiveId(null);
    setSuccessId(null);
    setPointers({});
    setReversedArrowsUntil(-1);
  };

  const handleInsertHead = async () => {
    const val = Number(valInput);
    if (Number.isNaN(val)) return onLog('Enter a valid numeric value.', 'error');
    const runId = ++runRef.current;
    setBusy(true);
    clearHighlights();

    const newNode = makeNode(val);
    onLog(`Creating node(${val}) and pointing node.next -> old HEAD...`, 'info');
    await delay();
    if (runRef.current !== runId) return;

    setNodes((prev) => [newNode, ...prev]);
    setSuccessId(newNode.id);
    onLog(`Inserted ${val} at HEAD in O(1) time.`, 'success');
    await delay();
    if (runRef.current === runId) {
      setSuccessId(null);
      setBusy(false);
    }
  };

  const handleInsertTail = async () => {
    const val = Number(valInput);
    if (Number.isNaN(val)) return onLog('Enter a valid numeric value.', 'error');
    const runId = ++runRef.current;
    setBusy(true);
    clearHighlights();

    for (let i = 0; i < nodes.length; i++) {
      setActiveId(nodes[i].id);
      setPointers({ [nodes[i].id]: 'CURR' });
      onLog(`Traversing to tail: visiting node(${nodes[i].val})...`, 'info');
      await delay();
      if (runRef.current !== runId) return;
    }

    const newNode = makeNode(val);
    setNodes((prev) => [...prev, newNode]);
    setActiveId(null);
    setPointers({});
    setSuccessId(newNode.id);
    onLog(`Attached node(${val}) at tail (next -> NULL).`, 'success');
    await delay();
    if (runRef.current === runId) {
      setSuccessId(null);
      setBusy(false);
    }
  };

  const handleInsertPosition = async () => {
    const val = Number(valInput);
    const pos = Number(posInput);
    if (Number.isNaN(val) || Number.isNaN(pos) || pos < 0 || pos > nodes.length) {
      return onLog(`Invalid position ${posInput}. Must be between 0 and ${nodes.length}.`, 'error');
    }
    if (pos === 0) return handleInsertHead();

    const runId = ++runRef.current;
    setBusy(true);
    clearHighlights();

    for (let i = 0; i < pos; i++) {
      setActiveId(nodes[i].id);
      setPointers({ [nodes[i].id]: 'CURR' });
      onLog(`Stepping to position ${pos - 1}: currently at index ${i} (${nodes[i].val}).`, 'info');
      await delay();
      if (runRef.current !== runId) return;
    }

    const newNode = makeNode(val);
    const nextList = [...nodes];
    nextList.splice(pos, 0, newNode);
    setNodes(nextList);
    setActiveId(null);
    setPointers({});
    setSuccessId(newNode.id);
    onLog(`Inserted node(${val}) at position ${pos}.`, 'success');
    await delay();
    if (runRef.current === runId) {
      setSuccessId(null);
      setBusy(false);
    }
  };

  const handleDeleteNode = async () => {
    const target = Number(valInput);
    if (Number.isNaN(target)) return onLog('Enter a valid value to delete.', 'error');
    if (nodes.length === 0) return onLog('Linked list is empty.', 'error');

    const runId = ++runRef.current;
    setBusy(true);
    clearHighlights();

    let foundIdx = -1;
    for (let i = 0; i < nodes.length; i++) {
      setActiveId(nodes[i].id);
      setPointers({
        ...(i > 0 ? { [nodes[i - 1].id]: 'PREV' } : {}),
        [nodes[i].id]: 'CURR',
      });
      onLog(`Checking node(${nodes[i].val}) == ${target}...`, 'info');
      await delay();
      if (runRef.current !== runId) return;

      if (nodes[i].val === target) {
        foundIdx = i;
        break;
      }
    }

    if (foundIdx === -1) {
      clearHighlights();
      onLog(`Value ${target} not found in linked list.`, 'error');
      setBusy(false);
      return;
    }

    onLog(`Unlinking node(${target}) by updating previous pointer...`, 'warn');
    await delay();
    if (runRef.current !== runId) return;

    setNodes((prev) => prev.filter((_, i) => i !== foundIdx));
    clearHighlights();
    onLog(`Deleted node(${target}) from linked list.`, 'success');
    setBusy(false);
  };

  const handleSearch = async () => {
    const target = Number(valInput);
    if (Number.isNaN(target)) return onLog('Enter a valid value to search.', 'error');
    if (nodes.length === 0) return onLog('Linked list is empty.', 'error');

    const runId = ++runRef.current;
    setBusy(true);
    clearHighlights();

    for (let i = 0; i < nodes.length; i++) {
      setActiveId(nodes[i].id);
      setPointers({ [nodes[i].id]: 'CURR' });
      onLog(`Visiting index ${i}: node(${nodes[i].val})`, 'info');
      await delay();
      if (runRef.current !== runId) return;

      if (nodes[i].val === target) {
        setActiveId(null);
        setSuccessId(nodes[i].id);
        setPointers({ [nodes[i].id]: 'FOUND' });
        onLog(`Found ${target} at node index ${i}!`, 'success');
        setBusy(false);
        return;
      }
    }

    clearHighlights();
    onLog(`Value ${target} not found in linked list.`, 'error');
    setBusy(false);
  };

  const handleReverse = async () => {
    if (nodes.length <= 1) {
      onLog('List has 0 or 1 node; reversal is trivial.', 'info');
      return;
    }

    const runId = ++runRef.current;
    setBusy(true);
    clearHighlights();
    onLog('Starting in-place reversal with PREV = NULL, CURR = HEAD...', 'info');

    for (let i = 0; i < nodes.length; i++) {
      const ptrMap = { [nodes[i].id]: 'CURR' };
      if (i > 0) ptrMap[nodes[i - 1].id] = 'PREV';
      if (i + 1 < nodes.length) ptrMap[nodes[i + 1].id] = 'NEXT';
      setPointers(ptrMap);
      setActiveId(nodes[i].id);
      setReversedArrowsUntil(i);
      onLog(
        `Step ${i + 1}: Flip node(${nodes[i].val}).next -> ${
          i > 0 ? `node(${nodes[i - 1].val})` : 'NULL'
        }`,
        'warn'
      );
      await delay();
      if (runRef.current !== runId) return;
    }

    setNodes((prev) => [...prev].reverse());
    setReversedArrowsUntil(-1);
    setActiveId(null);
    setPointers({});
    onLog('Reversed linked list! HEAD now points to the former tail.', 'success');
    setBusy(false);
  };

  const handleReset = () => {
    runRef.current++;
    setBusy(false);
    setNodes(INITIAL_NODES());
    clearHighlights();
    onResetLogs('Linked List reset to 10 -> 20 -> 30 -> 40 -> NULL.');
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
        <div className={styles.inputGroup}>
          <label>Position (0..{nodes.length})</label>
          <input
            type="number"
            className={`input-field ${styles.smallInput}`}
            value={posInput}
            onChange={(e) => setPosInput(e.target.value)}
            disabled={busy}
          />
        </div>
        <button type="button" className="btn btn-primary" onClick={handleInsertHead} disabled={busy}>
          Insert Head
        </button>
        <button type="button" className="btn btn-primary" onClick={handleInsertTail} disabled={busy}>
          Insert Tail
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleInsertPosition} disabled={busy}>
          Insert Pos
        </button>
        <button type="button" className="btn btn-danger" onClick={handleDeleteNode} disabled={busy}>
          Delete Value
        </button>
        <button type="button" className="btn btn-emerald" onClick={handleSearch} disabled={busy}>
          Search
        </button>
        <button type="button" className="btn btn-amber" onClick={handleReverse} disabled={busy}>
          Reverse List
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      <div className={`card ${styles.canvasCard}`}>
        <div className={styles.metaBanner}>
          <span className={`${styles.metaPill} ${styles.metaHighlight} mono`}>
            HEAD: {nodes.length ? nodes[0].val : 'NULL'}
          </span>
          <span className={`${styles.metaPill} mono`}>Length: {nodes.length}</span>
          <span>Each box stores [data | next pointer].</span>
        </div>

        {nodes.length === 0 ? (
          <div className="empty-state">HEAD → NULL (Empty Linked List)</div>
        ) : (
          <div className={styles.llRow}>
            {nodes.map((node, idx) => {
              const ptrLabel = pointers[node.id] || (idx === 0 ? 'HEAD' : '');
              const isFlipped = idx <= reversedArrowsUntil && idx > 0;
              return (
                <div key={node.id} className={styles.llItem}>
                  <div className={styles.llNodeWrap}>
                    <div className={styles.pointerTag} style={{ opacity: ptrLabel ? 1 : 0 }}>
                      {ptrLabel}
                    </div>
                    <div
                      className={`${styles.llNode} ${
                        activeId === node.id
                          ? styles.boxActive
                          : successId === node.id
                          ? styles.boxSuccess
                          : ''
                      }`}
                    >
                      <div className={`${styles.llData} mono`}>{node.val}</div>
                      <div className={`${styles.llNext} mono`}>next</div>
                    </div>
                    <span className={`${styles.indexLabel} mono`}>pos {idx}</span>
                  </div>

                  {idx < nodes.length - 1 ? (
                    <div className={styles.llArrow}>
                      {isFlipped ? (
                        <ArrowLeft size={20} color="var(--accent-amber)" />
                      ) : (
                        <ArrowRight size={20} />
                      )}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', marginLeft: '0.35rem' }}>
                      <ArrowRight size={18} color="var(--text-muted)" />
                      <span className={`${styles.llNull} mono`} style={{ marginLeft: '0.25rem' }}>
                        NULL
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
