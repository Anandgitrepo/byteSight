import { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Globe2,
  Layers,
  Lightbulb,
  Search,
  Sparkles,
} from 'lucide-react';
import { api } from '../services/api';
import AlgorithmDiagram from '../components/AlgorithmDiagram';
import styles from './EncyclopediaPage.module.css';

const CATEGORIES = [
  'All',
  'Sorting',
  'Searching',
  'Recursion',
  'Dynamic Programming',
  'Greedy',
  'Graph Algorithms',
];

const LANGUAGES = [
  { key: 'cpp', label: 'C++' },
  { key: 'java', label: 'Java' },
  { key: 'js', label: 'JavaScript' },
];

export default function EncyclopediaPage() {
  const [algorithms, setAlgorithms] = useState([]);
  const [selectedAlgo, setSelectedAlgo] = useState(null);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [lang, setLang] = useState('cpp');
  const [dryStep, setDryStep] = useState(0);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchAlgorithms = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (category !== 'All') params.category = category;
        if (search.trim()) params.search = search.trim();
        const data = await api.getAlgorithms(params);
        if (!active) return;
        setAlgorithms(data);
        setSelectedAlgo((prev) => {
          if (prev && data.some((a) => a._id === prev._id)) {
            return data.find((a) => a._id === prev._id);
          }
          return data[0] || null;
        });
        setDryStep(0);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load algorithms.');
      } finally {
        if (active) setLoading(false);
      }
    };

    const timer = setTimeout(fetchAlgorithms, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [category, search]);

  const handleSelectAlgo = (algo) => {
    setSelectedAlgo(algo);
    setDryStep(0);
    setCopied(false);
  };

  const handleCopyCode = async () => {
    if (!selectedAlgo?.codeSnippets?.[lang]) return;
    try {
      await navigator.clipboard.writeText(selectedAlgo.codeSnippets[lang]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="app-container">
      <div className="section-header">
        <h1 className="section-title">
          <BookOpen size={28} color="var(--accent-cyan)" />
          <span>DSA Algorithms Encyclopedia</span>
        </h1>
        <p className="section-subtitle">
          Plain-English analogies, visual dry-run breakdowns, complexity analysis, and multi-language code.
        </p>
      </div>

      <div className={`card ${styles.filterBar}`}>
        <div className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            className={`input-field ${styles.searchInput}`}
            placeholder="Search algorithms (e.g., Dijkstra, Quick Sort, Knapsack)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className={styles.categoryPills}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`${styles.catBtn} ${category === cat ? styles.catBtnActive : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && <div className={`card ${styles.errorBanner}`}>{error}</div>}

      <div className={styles.layout}>
        <aside className={`card ${styles.algoSidebar}`}>
          <div className={styles.sidebarTitle}>
            Algorithms ({algorithms.length})
          </div>
          {loading ? (
            <div className={styles.loadingState}>Loading encyclopedia...</div>
          ) : algorithms.length === 0 ? (
            <div className={styles.loadingState}>No algorithms match your filter.</div>
          ) : (
            <div className={styles.algoList}>
              {algorithms.map((algo) => (
                <button
                  key={algo._id}
                  type="button"
                  onClick={() => handleSelectAlgo(algo)}
                  className={`${styles.algoItem} ${
                    selectedAlgo?._id === algo._id ? styles.algoItemActive : ''
                  }`}
                >
                  <span className={styles.algoItemTitle}>{algo.title}</span>
                  <span className={styles.algoItemCat}>{algo.category}</span>
                </button>
              ))}
            </div>
          )}
        </aside>

        <main className={styles.detailCol}>
          {!selectedAlgo ? (
            <div className="card empty-state">
              Select an algorithm from the list to inspect its explanation, dry run, and code.
            </div>
          ) : (
            <div className={styles.detailStack}>
              {/* Header & Plain-English Explanation */}
              <article className={`card ${styles.detailCard}`}>
                <div className={styles.algoHeader}>
                  <div>
                    <span className={styles.categoryBadge}>{selectedAlgo.category}</span>
                    <h2 className={styles.algoTitle}>{selectedAlgo.title}</h2>
                  </div>
                  {selectedAlgo.topicId?.name && (
                    <span className={styles.topicChip}>{selectedAlgo.topicId.name}</span>
                  )}
                </div>

                <div className={styles.examplesGrid}>
                  {selectedAlgo.analogy && (
                    <div className={styles.analogyBox}>
                      <div className={styles.analogyHead}>
                        <Lightbulb size={16} color="var(--accent-amber)" />
                        <span>Simple Analogy</span>
                      </div>
                      <p>{selectedAlgo.analogy}</p>
                    </div>
                  )}

                  {selectedAlgo.realLifeExample && (
                    <div className={styles.realLifeBox}>
                      <div className={styles.realLifeHead}>
                        <Globe2 size={16} color="var(--accent-emerald)" />
                        <span>Real-Life Example</span>
                      </div>
                      <p>{selectedAlgo.realLifeExample}</p>
                    </div>
                  )}
                </div>

                <div className={styles.logicBlock}>
                  <h3>How It Works (Step-by-Step Logic)</h3>
                  <p>{selectedAlgo.explanation}</p>
                </div>
              </article>

              {/* Easy-to-Understand Visual Diagram */}
              <article className={`card ${styles.detailCard}`}>
                <h3 className={styles.subHeading} style={{ marginBottom: '0.85rem' }}>
                  <Layers size={17} color="var(--accent-cyan)" />
                  <span>Easy-to-Understand Visual Diagram</span>
                </h3>
                <AlgorithmDiagram title={selectedAlgo.title} category={selectedAlgo.category} />
              </article>

              {/* Interactive Dry Run Breakdown */}
              <article className={`card ${styles.detailCard}`}>
                <div className={styles.dryHeader}>
                  <div>
                    <h3 className={styles.subHeading}>
                      <Sparkles size={17} color="var(--accent-emerald)" />
                      <span>Visual Dry-Run Example</span>
                    </h3>
                    <p className={styles.dryHint}>
                      Step through the execution trace or inspect every state transition below.
                    </p>
                  </div>
                  <div className={styles.dryControls}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={dryStep <= 0}
                      onClick={() => setDryStep((s) => Math.max(0, s - 1))}
                    >
                      <ChevronLeft size={15} /> Prev
                    </button>
                    <span className={`${styles.stepCounter} mono`}>
                      {dryStep + 1} / {selectedAlgo.dryRun.length}
                    </span>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={dryStep >= selectedAlgo.dryRun.length - 1}
                      onClick={() =>
                        setDryStep((s) => Math.min(selectedAlgo.dryRun.length - 1, s + 1))
                      }
                    >
                      Next <ChevronRight size={15} />
                    </button>
                  </div>
                </div>

                <div className={styles.drySteps}>
                  {selectedAlgo.dryRun.map((stepText, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setDryStep(idx)}
                      className={`${styles.dryStepCard} ${
                        idx === dryStep
                          ? styles.dryStepActive
                          : idx < dryStep
                          ? styles.dryStepDone
                          : ''
                      }`}
                    >
                      <span className={`${styles.stepNum} mono`}>Step {idx + 1}</span>
                      <span className={`${styles.stepText} mono`}>{stepText}</span>
                    </button>
                  ))}
                </div>
              </article>

              {/* Time & Space Complexity Table */}
              <article className={`card ${styles.detailCard}`}>
                <h3 className={styles.subHeading} style={{ marginBottom: '0.9rem' }}>
                  Time &amp; Space Complexity
                </h3>
                <div className={styles.tableWrap}>
                  <table className={styles.complexityTable}>
                    <thead>
                      <tr>
                        <th>Best Time</th>
                        <th>Average Time</th>
                        <th>Worst Time</th>
                        <th>Auxiliary Space</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="mono">{selectedAlgo.complexity.timeBest}</td>
                        <td className="mono">{selectedAlgo.complexity.timeAvg}</td>
                        <td className="mono">{selectedAlgo.complexity.timeWorst}</td>
                        <td className="mono">{selectedAlgo.complexity.space}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </article>

              {/* Code Snippets (C++, Java, JS) */}
              <article className={`card ${styles.detailCard}`}>
                <div className={styles.codeHeader}>
                  <div className={styles.langTabs}>
                    {LANGUAGES.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        className={`${styles.langTab} ${
                          lang === item.key ? styles.langTabActive : ''
                        }`}
                        onClick={() => setLang(item.key)}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className={`btn ${copied ? 'btn-emerald' : 'btn-secondary'}`}
                    onClick={handleCopyCode}
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                    <span>{copied ? 'Copied!' : 'Copy Code'}</span>
                  </button>
                </div>

                <pre className={styles.codeBlock}>
                  <code className="mono">{selectedAlgo.codeSnippets?.[lang] || ''}</code>
                </pre>
              </article>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
