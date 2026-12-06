import { useCallback, useState } from 'react';
import { Activity, Cpu, Gauge, Terminal } from 'lucide-react';
import { DS_CONFIG } from '../components/visualizer/dsMetadata';
import ArrayVisualizer from '../components/visualizer/ArrayVisualizer';
import StackVisualizer from '../components/visualizer/StackVisualizer';
import QueueVisualizer from '../components/visualizer/QueueVisualizer';
import LinkedListVisualizer from '../components/visualizer/LinkedListVisualizer';
import BstVisualizer from '../components/visualizer/BstVisualizer';
import AvlVisualizer from '../components/visualizer/AvlVisualizer';
import HeapVisualizer from '../components/visualizer/HeapVisualizer';
import TrieVisualizer from '../components/visualizer/TrieVisualizer';
import SegmentTreeVisualizer from '../components/visualizer/SegmentTreeVisualizer';
import GraphVisualizer from '../components/visualizer/GraphVisualizer';
import styles from '../components/visualizer/Visualizer.module.css';

const DS_KEYS = [
  'array',
  'stack',
  'queue',
  'linkedlist',
  'bst',
  'avl',
  'heap',
  'trie',
  'segtree',
  'graph',
];
const SPEEDS = [0.5, 1, 2];

export default function VisualizerPage() {
  const [selectedDs, setSelectedDs] = useState('bst');
  const [speed, setSpeed] = useState(1);
  const [logs, setLogs] = useState([
    {
      id: 1,
      text: 'Initialized Binary Search Tree (BST) sandbox. Pick an operation or switch trees on the left!',
      type: 'info',
      time: new Date().toLocaleTimeString(),
    },
  ]);

  const addLog = useCallback((text, type = 'info') => {
    setLogs((prev) => [
      {
        id: Date.now() + Math.random(),
        text,
        type,
        time: new Date().toLocaleTimeString(),
      },
      ...prev.slice(0, 29),
    ]);
  }, []);

  const resetLogs = useCallback((message) => {
    setLogs([
      {
        id: Date.now(),
        text: message,
        type: 'info',
        time: new Date().toLocaleTimeString(),
      },
    ]);
  }, []);

  const handleSelectDs = (key) => {
    setSelectedDs(key);
    resetLogs(`Switched sandbox to ${DS_CONFIG[key].label}.`);
  };

  const activeConfig = DS_CONFIG[selectedDs];

  return (
    <div className="app-container">
      <div className="section-header">
        <h1 className="section-title">
          <Activity size={28} color="var(--accent-cyan)" />
          <span>Interactive Data Structure Visualizer</span>
        </h1>
        <p className="section-subtitle">
          Explore linear structures, every major Tree (BST, AVL, Heap, Trie, Segment Tree), and Graphs with neon step animations.
        </p>
      </div>

      <div className={styles.sandboxLayout}>
        <aside className={styles.sidebar}>
          <div className={`card ${styles.selectorCard}`}>
            <div className={styles.cardHeading}>Data Structures (10)</div>
            <div className={styles.dsList}>
              {DS_KEYS.map((key) => {
                const cfg = DS_CONFIG[key];
                return (
                  <button
                    key={key}
                    type="button"
                    className={`${styles.dsBtn} ${selectedDs === key ? styles.dsBtnActive : ''}`}
                    onClick={() => handleSelectDs(key)}
                  >
                    <span>{cfg.label}</span>
                    <span className={`${styles.dsBadge} ${styles[`dsBadge_${cfg.badge}`]}`}>
                      {cfg.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`card ${styles.complexityCard}`}>
            <div className={styles.cardHeading} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Cpu size={14} />
              <span>Big-O Complexity</span>
            </div>
            <p className={styles.complexityDesc}>{activeConfig.shortDesc}</p>
            <div className={styles.complexityTable}>
              {activeConfig.complexities.map((row) => (
                <div key={row.op} className={styles.complexityRow}>
                  <span>{row.op}</span>
                  <code className="mono">{row.time}</code>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <section className={styles.mainArea}>
          <div className={`card ${styles.toolbar}`}>
            <div className={styles.speedGroup}>
              <Gauge size={16} color="var(--accent-cyan)" />
              <span className={styles.speedLabel}>Animation Speed:</span>
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`${styles.speedBtn} mono ${speed === s ? styles.speedBtnActive : ''}`}
                  onClick={() => setSpeed(s)}
                >
                  {s}x
                </button>
              ))}
            </div>

            <div className={styles.legend}>
              <span className={styles.legendItem}>
                <span className={`${styles.dot} ${styles.dotDefault}`} /> Node
              </span>
              <span className={styles.legendItem}>
                <span className={`${styles.dot} ${styles.dotActive}`} /> Active Pointer
              </span>
              <span className={styles.legendItem}>
                <span className={`${styles.dot} ${styles.dotSuccess}`} /> Visited / Matched
              </span>
              <span className={styles.legendItem}>
                <span className={`${styles.dot} ${styles.dotMagic}`} /> Rotation / FX
              </span>
            </div>
          </div>

          {selectedDs === 'array' && (
            <ArrayVisualizer speed={speed} onLog={addLog} onResetLogs={resetLogs} />
          )}
          {selectedDs === 'stack' && (
            <StackVisualizer speed={speed} onLog={addLog} onResetLogs={resetLogs} />
          )}
          {selectedDs === 'queue' && (
            <QueueVisualizer speed={speed} onLog={addLog} onResetLogs={resetLogs} />
          )}
          {selectedDs === 'linkedlist' && (
            <LinkedListVisualizer speed={speed} onLog={addLog} onResetLogs={resetLogs} />
          )}
          {selectedDs === 'bst' && (
            <BstVisualizer speed={speed} onLog={addLog} onResetLogs={resetLogs} />
          )}
          {selectedDs === 'avl' && (
            <AvlVisualizer speed={speed} onLog={addLog} onResetLogs={resetLogs} />
          )}
          {selectedDs === 'heap' && (
            <HeapVisualizer speed={speed} onLog={addLog} onResetLogs={resetLogs} />
          )}
          {selectedDs === 'trie' && (
            <TrieVisualizer speed={speed} onLog={addLog} onResetLogs={resetLogs} />
          )}
          {selectedDs === 'segtree' && (
            <SegmentTreeVisualizer speed={speed} onLog={addLog} onResetLogs={resetLogs} />
          )}
          {selectedDs === 'graph' && (
            <GraphVisualizer speed={speed} onLog={addLog} onResetLogs={resetLogs} />
          )}

          <div className={`card ${styles.logsCard}`}>
            <div className={styles.logsHeader}>
              <span className={styles.cardHeading} style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Terminal size={14} />
                <span>Step-by-Step Execution Log</span>
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '0.25rem 0.65rem', fontSize: '0.75rem' }}
                onClick={() => setLogs([])}
              >
                Clear Log
              </button>
            </div>
            <div className={styles.logsList}>
              {logs.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  No log entries yet. Trigger an operation above.
                </div>
              ) : (
                logs.map((entry) => (
                  <div
                    key={entry.id}
                    className={`${styles.logLine} mono ${
                      entry.type === 'success'
                        ? styles.logSuccess
                        : entry.type === 'warn'
                        ? styles.logWarn
                        : entry.type === 'error'
                        ? styles.logError
                        : ''
                    }`}
                  >
                    <span>{entry.text}</span>
                    <span className={styles.logTime}>{entry.time}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
