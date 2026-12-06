import styles from './AlgorithmDiagram.module.css';

const Box = ({ x, y, w = 44, h = 34, text, sub, stroke = '#38BDF8', fill = '#0F172A', textColor = '#F8FAFC' }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="7" fill={fill} stroke={stroke} strokeWidth="2" />
    <text
      x={x + w / 2}
      y={y + (sub ? 15 : 21)}
      textAnchor="middle"
      fill={textColor}
      fontSize="12"
      fontWeight="700"
      fontFamily="JetBrains Mono, monospace"
    >
      {text}
    </text>
    {sub && (
      <text
        x={x + w / 2}
        y={y + 28}
        textAnchor="middle"
        fill="#94A3B8"
        fontSize="9"
        fontFamily="JetBrains Mono, monospace"
      >
        {sub}
      </text>
    )}
  </g>
);

const CircleNode = ({ cx, cy, r = 18, text, stroke = '#38BDF8', fill = '#0F172A', sub }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth="2.4" />
    <text
      x={cx}
      y={cy + 4}
      textAnchor="middle"
      fill="#F8FAFC"
      fontSize="12"
      fontWeight="700"
      fontFamily="JetBrains Mono, monospace"
    >
      {text}
    </text>
    {sub && (
      <text x={cx} y={cy + r + 13} textAnchor="middle" fill="#94A3B8" fontSize="10" fontWeight="600">
        {sub}
      </text>
    )}
  </g>
);

function renderDiagramSvg(title, category) {
  switch (title) {
    case 'Merge Sort':
      return (
        <svg viewBox="0 0 640 220" className={styles.svg}>
          <text x="24" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">1. DIVIDE (Split into halves)</text>
          <Box x={240} y={14} w={160} h={30} text="[38, 27, 43, 3]" />
          <line x1="290" y1="44" x2="180" y2="70" stroke="#38BDF8" strokeWidth="2" />
          <line x1="350" y1="44" x2="460" y2="70" stroke="#38BDF8" strokeWidth="2" />
          <Box x={115} y={70} w={130} h={30} text="[38, 27]" stroke="#818CF8" />
          <Box x={395} y={70} w={130} h={30} text="[43, 3]" stroke="#818CF8" />
          <line x1="180" y1="100" x2="140" y2="132" stroke="#10B981" strokeWidth="2" />
          <line x1="460" y1="100" x2="500" y2="132" stroke="#10B981" strokeWidth="2" />
          <Box x={90} y={128} w={130} h={30} text="[27, 38]" stroke="#10B981" fill="rgba(16,185,129,0.16)" />
          <Box x={420} y={128} w={130} h={30} text="[3, 43]" stroke="#10B981" fill="rgba(16,185,129,0.16)" />
          <line x1="180" y1="158" x2="290" y2="180" stroke="#10B981" strokeWidth="2.2" />
          <line x1="460" y1="158" x2="350" y2="180" stroke="#10B981" strokeWidth="2.2" />
          <Box x={225} y={176} w={190} h={32} text="[3, 27, 38, 43]" stroke="#10B981" fill="rgba(16,185,129,0.25)" />
          <text x="24" y="196" fill="#10B981" fontSize="11" fontWeight="700">2. MERGE (Compare heads)</text>
        </svg>
      );

    case 'Quick Sort':
      return (
        <svg viewBox="0 0 640 190" className={styles.svg}>
          <text x="24" y="24" fill="#94A3B8" fontSize="11" fontWeight="700">Original Array (Pivot = 5):</text>
          {[10, 7, 8, 9, 1, 5].map((v, i) => (
            <Box
              key={i}
              x={195 + i * 54}
              y={10}
              w={46}
              h={32}
              text={v}
              stroke={v === 5 ? '#F59E0B' : '#38BDF8'}
              fill={v === 5 ? 'rgba(245,158,11,0.22)' : '#0F172A'}
            />
          ))}
          <text x="320" y="72" textAnchor="middle" fill="#F59E0B" fontSize="12" fontWeight="700">
            ↓ Partition around Pivot (5) ↓
          </text>
          <Box x={80} y={92} w={120} h={36} text="[1]" sub="<= Pivot" stroke="#38BDF8" />
          <Box x={260} y={90} w={110} h={40} text="5" sub="FIXED SPOT" stroke="#10B981" fill="rgba(16,185,129,0.22)" />
          <Box x={425} y={92} w={155} h={36} text="[8, 9, 10, 7]" sub="> Pivot" stroke="#EC4899" />
          <text x="320" y="164" textAnchor="middle" fill="#94A3B8" fontSize="11">
            Left &amp; Right partitions recursively sort independently while 5 stays locked!
          </text>
        </svg>
      );

    case 'Heap Sort':
      return (
        <svg viewBox="0 0 640 195" className={styles.svg}>
          <text x="20" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">1. Max-Heap (Root = Max)</text>
          <line x1="150" y1="54" x2="95" y2="104" stroke="#64748B" strokeWidth="2" />
          <line x1="150" y1="54" x2="205" y2="104" stroke="#64748B" strokeWidth="2" />
          <CircleNode cx={150} cy={54} text="10" stroke="#F59E0B" fill="rgba(245,158,11,0.22)" />
          <CircleNode cx={95} cy={104} text="5" />
          <CircleNode cx={205} cy={104} text="3" />
          <text x="315" y="84" textAnchor="middle" fill="#F59E0B" fontSize="12" fontWeight="700">Swap Root ↔ End →</text>
          <text x="415" y="24" fill="#10B981" fontSize="11" fontWeight="700">2. Locked Sorted Tail</text>
          {[1, 3, 4, 5, 10].map((v, i) => (
            <Box
              key={i}
              x={385 + i * 48}
              y={66}
              w={42}
              h={34}
              text={v}
              stroke={i >= 3 ? '#10B981' : '#38BDF8'}
              fill={i >= 3 ? 'rgba(16,185,129,0.22)' : '#0F172A'}
            />
          ))}
          <text x="495" y="128" textAnchor="middle" fill="#10B981" fontSize="11" fontWeight="700">Sorted Suffix</text>
        </svg>
      );

    case 'Insertion Sort':
      return (
        <svg viewBox="0 0 640 170" className={styles.svg}>
          <text x="30" y="26" fill="#10B981" fontSize="11" fontWeight="700">Sorted Hand</text>
          <Box x={30} y={42} w={56} h={38} text="2" stroke="#10B981" fill="rgba(16,185,129,0.16)" />
          <Box x={96} y={42} w={56} h={38} text="4" stroke="#10B981" fill="rgba(16,185,129,0.16)" />
          <Box x={162} y={42} w={56} h={38} text="5" stroke="#10B981" fill="rgba(16,185,129,0.16)" />
          <Box x={250} y={42} w={56} h={38} text="1" sub="KEY" stroke="#F59E0B" fill="rgba(245,158,11,0.22)" />
          <Box x={340} y={42} w={56} h={38} text="6" stroke="#64748B" />
          <path d="M 278 86 Q 150 135 56 88" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5 4" />
          <text x="175" y="136" textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="700">
            Slide 1 leftward past 5, 4, 2 → [1, 2, 4, 5, 6]
          </text>
        </svg>
      );

    case 'Counting Sort':
      return (
        <svg viewBox="0 0 640 175" className={styles.svg}>
          <text x="24" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">Input: [4, 2, 2, 8]</text>
          <text x="230" y="24" fill="#F59E0B" fontSize="11" fontWeight="700">Frequency Tally Buckets</text>
          <Box x={230} y={40} w={54} h={40} text="x2" sub="val 2" stroke="#F59E0B" />
          <Box x={294} y={40} w={54} h={40} text="x1" sub="val 4" stroke="#F59E0B" />
          <Box x={358} y={40} w={54} h={40} text="x1" sub="val 8" stroke="#F59E0B" />
          <text x="455" y="65" fill="#10B981" fontSize="12" fontWeight="700">→ Output:</text>
          <Box x={455} y={84} w={155} h={36} text="[2, 2, 4, 8]" stroke="#10B981" fill="rgba(16,185,129,0.2)" />
        </svg>
      );

    case 'Binary Search':
      return (
        <svg viewBox="0 0 640 170" className={styles.svg}>
          <text x="30" y="24" fill="#38BDF8" fontSize="12" fontWeight="700">Target = 23 (Sorted Array)</text>
          {[2, 5, 8, 12, 16, 23, 38, 56].map((v, i) => (
            <Box
              key={v}
              x={30 + i * 72}
              y={52}
              w={60}
              h={38}
              text={v}
              sub={`idx ${i}`}
              stroke={i < 4 ? '#475569' : v === 23 ? '#10B981' : '#38BDF8'}
              fill={v === 23 ? 'rgba(16,185,129,0.24)' : i < 4 ? 'rgba(15,23,42,0.4)' : '#0F172A'}
              textColor={i < 4 ? '#64748B' : '#F8FAFC'}
            />
          ))}
          <text x="276" y="42" textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="700">MID (12 &lt; 23)</text>
          <text x="145" y="122" textAnchor="middle" fill="#F43F5E" fontSize="11" fontWeight="700">✕ Discard Left Half</text>
          <text x="425" y="122" textAnchor="middle" fill="#10B981" fontSize="11" fontWeight="700">✓ Search Right Half → Found 23!</text>
        </svg>
      );

    case 'Binary Search on Answer':
      return (
        <svg viewBox="0 0 640 165" className={styles.svg}>
          <text x="30" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">Monotonic Answer Space (feasible(cap))</text>
          {[
            { c: 5, ok: false },
            { c: 6, ok: false },
            { c: 7, ok: false },
            { c: 8, ok: false },
            { c: 9, ok: true },
            { c: 10, ok: true },
            { c: 11, ok: true },
          ].map((item, i) => (
            <Box
              key={item.c}
              x={40 + i * 80}
              y={54}
              w={68}
              h={42}
              text={item.ok ? 'TRUE' : 'FALSE'}
              sub={`cap=${item.c}`}
              stroke={item.c === 9 ? '#F59E0B' : item.ok ? '#10B981' : '#F43F5E'}
              fill={item.c === 9 ? 'rgba(245,158,11,0.25)' : item.ok ? 'rgba(16,185,129,0.16)' : 'rgba(244,63,94,0.14)'}
            />
          ))}
          <text x="394" y="126" textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="700">
            ↑ First TRUE = Minimum Valid Capacity (9)
          </text>
        </svg>
      );

    case 'Search in Rotated Sorted Array':
      return (
        <svg viewBox="0 0 640 175" className={styles.svg}>
          <text x="30" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">Two Sorted Segments Split at Pivot Drop</text>
          <polyline points="40,115 110,95 180,75 250,55" fill="none" stroke="#10B981" strokeWidth="3" />
          <line x1="250" y1="55" x2="340" y2="140" stroke="#F43F5E" strokeWidth="2" strokeDasharray="5 4" />
          <polyline points="340,140 420,120 500,100" fill="none" stroke="#38BDF8" strokeWidth="3" />
          <CircleNode cx={40} cy={115} r={14} text="4" stroke="#10B981" />
          <CircleNode cx={250} cy={55} r={14} text="7" stroke="#10B981" />
          <CircleNode cx={340} cy={140} r={14} text="0" stroke="#F59E0B" />
          <CircleNode cx={500} cy={100} r={14} text="2" />
          <text x="145" y="155" textAnchor="middle" fill="#10B981" fontSize="11">Sorted Left Half [4..7]</text>
          <text x="425" y="155" textAnchor="middle" fill="#38BDF8" fontSize="11">Sorted Right Half [0..2]</text>
        </svg>
      );

    case 'Tower of Hanoi':
      return (
        <svg viewBox="0 0 640 210" className={styles.svg}>
          <text x="320" y="22" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700">
            Move (n-1) disks A → B, Move largest disk A → C, Move (n-1) disks B → C
          </text>
          {/* Base & Pegs */}
          <rect x="60" y="168" width="520" height="8" rx="4" fill="#334155" />
          {[140, 320, 500].map((px, idx) => (
            <g key={px}>
              <rect x={px - 4} y="66" width="8" height="102" rx="4" fill="#64748B" />
              <text x={px} y="192" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="700">
                {idx === 0 ? 'Peg A (Source)' : idx === 1 ? 'Peg B (Aux)' : 'Peg C (Target)'}
              </text>
            </g>
          ))}
          {/* Disks on A */}
          <rect x="86" y="144" width="108" height="22" rx="6" fill="rgba(236,72,153,0.3)" stroke="#EC4899" strokeWidth="2" />
          <text x="140" y="159" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="700">Disk 3 (Largest)</text>
          <rect x="98" y="118" width="84" height="22" rx="6" fill="rgba(245,158,11,0.3)" stroke="#F59E0B" strokeWidth="2" />
          <text x="140" y="133" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="700">Disk 2</text>
          <rect x="112" y="92" width="56" height="22" rx="6" fill="rgba(56,189,248,0.3)" stroke="#38BDF8" strokeWidth="2" />
          <text x="140" y="107" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="700">Disk 1</text>

          {/* Curved step arrows */}
          <path d="M 168 86 Q 230 40 296 86" fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeDasharray="5 3" />
          <text x="232" y="54" textAnchor="middle" fill="#F59E0B" fontSize="10" fontWeight="700">1) Top n-1</text>
          <path d="M 196 150 Q 320 112 456 150" fill="none" stroke="#10B981" strokeWidth="2.4" />
          <text x="320" y="122" textAnchor="middle" fill="#10B981" fontSize="10" fontWeight="700">2) Largest Disk 3 →</text>
          <path d="M 345 86 Q 410 40 475 86" fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeDasharray="5 3" />
          <text x="412" y="54" textAnchor="middle" fill="#38BDF8" fontSize="10" fontWeight="700">3) Top n-1</text>
        </svg>
      );

    case 'N-Queens (Backtracking)':
      return (
        <svg viewBox="0 0 640 205" className={styles.svg}>
          <text x="320" y="22" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700">
            4×4 Board — Safe Queen Placement [1, 3, 0, 2]
          </text>
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const isQueen = (r === 0 && c === 1) || (r === 1 && c === 3) || (r === 2 && c === 0) || (r === 3 && c === 2);
              const dark = (r + c) % 2 === 1;
              return (
                <g key={`${r}-${c}`}>
                  <rect
                    x={220 + c * 46}
                    y={34 + r * 38}
                    width={46}
                    height={38}
                    fill={isQueen ? 'rgba(16,185,129,0.28)' : dark ? '#1E293B' : '#0F172A'}
                    stroke={isQueen ? '#10B981' : '#334155'}
                    strokeWidth={isQueen ? 2 : 1}
                  />
                  {isQueen && (
                    <text x={243 + c * 46} y={59 + r * 38} textAnchor="middle" fontSize="20" fill="#10B981">
                      ♛
                    </text>
                  )}
                </g>
              );
            })
          )}
          <text x="430" y="88" fill="#10B981" fontSize="11" fontWeight="700">✓ No shared Row</text>
          <text x="430" y="112" fill="#10B981" fontSize="11" fontWeight="700">✓ No shared Column</text>
          <text x="430" y="136" fill="#10B981" fontSize="11" fontWeight="700">✓ No shared Diagonal</text>
        </svg>
      );

    case 'Subsets (Power Set Backtracking)':
      return (
        <svg viewBox="0 0 640 195" className={styles.svg}>
          <line x1="320" y1="36" x2="180" y2="90" stroke="#10B981" strokeWidth="2.2" />
          <line x1="320" y1="36" x2="460" y2="90" stroke="#64748B" strokeWidth="2" />
          <line x1="180" y1="108" x2="110" y2="154" stroke="#10B981" strokeWidth="2.2" />
          <line x1="180" y1="108" x2="250" y2="154" stroke="#64748B" strokeWidth="2" />
          <line x1="460" y1="108" x2="390" y2="154" stroke="#10B981" strokeWidth="2.2" />
          <line x1="460" y1="108" x2="530" y2="154" stroke="#64748B" strokeWidth="2" />
          <Box x={285} y={14} w={70} h={30} text="[]" />
          <Box x={145} y={82} w={70} h={30} text="[1]" stroke="#10B981" />
          <Box x={425} y={82} w={70} h={30} text="[]" />
          <Box x={70} y={148} w={80} h={30} text="[1, 2]" stroke="#10B981" fill="rgba(16,185,129,0.22)" />
          <Box x={215} y={148} w={70} h={30} text="[1]" stroke="#38BDF8" />
          <Box x={355} y={148} w={70} h={30} text="[2]" stroke="#38BDF8" />
          <Box x={495} y={148} w={70} h={30} text="[]" stroke="#64748B" />
          <text x="225" y="64" fill="#10B981" fontSize="10" fontWeight="700">+1 (Include)</text>
          <text x="405" y="64" fill="#94A3B8" fontSize="10" fontWeight="700">Skip 1</text>
        </svg>
      );

    case 'Permutations Generation':
      return (
        <svg viewBox="0 0 640 190" className={styles.svg}>
          <Box x={265} y={14} w={110} h={30} text="[1, 2, 3]" />
          <line x1="320" y1="44" x2="120" y2="84" stroke="#38BDF8" strokeWidth="2" />
          <line x1="320" y1="44" x2="320" y2="84" stroke="#F59E0B" strokeWidth="2" />
          <line x1="320" y1="44" x2="520" y2="84" stroke="#EC4899" strokeWidth="2" />
          <Box x={55} y={84} w={130} h={32} text="Fix 1 → [1,_,_]" stroke="#38BDF8" />
          <Box x={255} y={84} w={130} h={32} text="Fix 2 → [2,_,_]" stroke="#F59E0B" />
          <Box x={455} y={84} w={130} h={32} text="Fix 3 → [3,_,_]" stroke="#EC4899" />
          <Box x={55} y={140} w={130} h={30} text="[1,2,3]  [1,3,2]" stroke="#10B981" />
          <Box x={255} y={140} w={130} h={30} text="[2,1,3]  [2,3,1]" stroke="#10B981" />
          <Box x={455} y={140} w={130} h={30} text="[3,2,1]  [3,1,2]" stroke="#10B981" />
        </svg>
      );

    case '0/1 Knapsack':
      return (
        <svg viewBox="0 0 640 175" className={styles.svg}>
          <text x="30" y="26" fill="#38BDF8" fontSize="11" fontWeight="700">DP State Table: dp[w] = max value for capacity w</text>
          {[0, 15, 15, 20, 35].map((val, w) => (
            <Box
              key={w}
              x={40 + w * 96}
              y={52}
              w={82}
              h={44}
              text={`dp[${w}]=${val}`}
              sub={`cap ${w}kg`}
              stroke={w === 4 ? '#10B981' : '#38BDF8'}
              fill={w === 4 ? 'rgba(16,185,129,0.22)' : '#0F172A'}
            />
          ))}
          <text x="320" y="132" textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="700">
            Item(w=3, v=20) + dp[4-3]=15 → dp[4] = 35 (Optimal!)
          </text>
        </svg>
      );

    case 'Longest Common Subsequence (LCS)':
      return (
        <svg viewBox="0 0 640 185" className={styles.svg}>
          <text x="30" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">Matching Subsequence Across Two Strings:</text>
          {['A', 'B', 'C', 'D', 'E'].map((ch, i) => {
            const match = ch === 'A' || ch === 'C' || ch === 'E';
            return (
              <Box
                key={i}
                x={120 + i * 74}
                y={42}
                w={54}
                h={34}
                text={ch}
                stroke={match ? '#10B981' : '#475569'}
                fill={match ? 'rgba(16,185,129,0.22)' : '#0F172A'}
              />
            );
          })}
          <Box x={120} y={120} w={54} h={34} text="A" stroke="#10B981" fill="rgba(16,185,129,0.22)" />
          <Box x={268} y={120} w={54} h={34} text="C" stroke="#10B981" fill="rgba(16,185,129,0.22)" />
          <Box x={416} y={120} w={54} h={34} text="E" stroke="#10B981" fill="rgba(16,185,129,0.22)" />
          <line x1="147" y1="76" x2="147" y2="120" stroke="#10B981" strokeWidth="2.4" strokeDasharray="4 3" />
          <line x1="295" y1="76" x2="295" y2="120" stroke="#10B981" strokeWidth="2.4" strokeDasharray="4 3" />
          <line x1="443" y1="76" x2="443" y2="120" stroke="#10B981" strokeWidth="2.4" strokeDasharray="4 3" />
          <text x="48" y="64" fill="#94A3B8" fontSize="11" fontWeight="700">text1:</text>
          <text x="48" y="142" fill="#94A3B8" fontSize="11" fontWeight="700">text2:</text>
        </svg>
      );

    case 'Longest Increasing Subsequence (LIS)':
      return (
        <svg viewBox="0 0 640 180" className={styles.svg}>
          <text x="30" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">Ascending Chain [2 → 3 → 7 → 18] (Length 4)</text>
          {[
            { v: 10, h: 75, ok: false },
            { v: 2, h: 28, ok: true },
            { v: 5, h: 48, ok: false },
            { v: 3, h: 36, ok: true },
            { v: 7, h: 64, ok: true },
            { v: 18, h: 105, ok: true },
          ].map((b, i) => (
            <g key={i}>
              <rect
                x={85 + i * 82}
                y={145 - b.h}
                width={46}
                height={b.h}
                rx="6"
                fill={b.ok ? 'rgba(16,185,129,0.28)' : 'rgba(100,116,139,0.25)'}
                stroke={b.ok ? '#10B981' : '#64748B'}
                strokeWidth="2"
              />
              <text x={108 + i * 82} y={138 - b.h} textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="700">
                {b.v}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'Coin Change (Minimum Coins)':
      return (
        <svg viewBox="0 0 640 165" className={styles.svg}>
          <text x="30" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">Coins [1, 3, 4] → Minimum Coins to Reach 6:</text>
          <CircleNode cx={100} cy={92} r={22} text="0" sub="0 coins" stroke="#38BDF8" />
          <CircleNode cx={310} cy={92} r={22} text="3" sub="1 coin" stroke="#F59E0B" />
          <CircleNode cx={520} cy={92} r={22} text="6" sub="2 coins!" stroke="#10B981" fill="rgba(16,185,129,0.24)" />
          <path d="M 126 84 Q 205 42 284 84" fill="none" stroke="#F59E0B" strokeWidth="2.4" />
          <text x="205" y="54" textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="700">+3 coin</text>
          <path d="M 336 84 Q 415 42 494 84" fill="none" stroke="#10B981" strokeWidth="2.4" />
          <text x="415" y="54" textAnchor="middle" fill="#10B981" fontSize="11" fontWeight="700">+3 coin</text>
        </svg>
      );

    case 'Edit Distance (Levenshtein)':
      return (
        <svg viewBox="0 0 640 165" className={styles.svg}>
          <text x="320" y="24" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700">
            Transform &quot;HORSE&quot; → &quot;ROS&quot; in 3 Edits
          </text>
          <Box x={45} y={62} w={110} h={40} text="HORSE" />
          <Box x={195} y={62} w={110} h={40} text="RORSE" sub="h→r (Replace)" stroke="#F59E0B" />
          <Box x={345} y={62} w={110} h={40} text="ROSE" sub="-r (Delete)" stroke="#EC4899" />
          <Box x={495} y={62} w={100} h={40} text="ROS" sub="-e (Delete)" stroke="#10B981" fill="rgba(16,185,129,0.22)" />
        </svg>
      );

    case 'Activity Selection (Interval Scheduling)':
      return (
        <svg viewBox="0 0 640 185" className={styles.svg}>
          <text x="30" y="22" fill="#38BDF8" fontSize="11" fontWeight="700">Sort by End Time &amp; Pick Non-Overlapping Intervals:</text>
          {[
            { label: '[1, 4] ✓', x: 60, w: 150, y: 40, ok: true },
            { label: '[3, 5] ✕', x: 160, w: 110, y: 74, ok: false },
            { label: '[0, 6] ✕', x: 40, w: 280, y: 108, ok: false },
            { label: '[5, 7] ✓', x: 270, w: 110, y: 40, ok: true },
            { label: '[8, 9] ✓', x: 430, w: 100, y: 40, ok: true },
          ].map((bar, i) => (
            <g key={i}>
              <rect
                x={bar.x}
                y={bar.y}
                width={bar.w}
                height={26}
                rx="6"
                fill={bar.ok ? 'rgba(16,185,129,0.25)' : 'rgba(100,116,139,0.22)'}
                stroke={bar.ok ? '#10B981' : '#64748B'}
                strokeWidth="2"
              />
              <text x={bar.x + bar.w / 2} y={bar.y + 17} textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700">
                {bar.label}
              </text>
            </g>
          ))}
          <text x="320" y="164" textAnchor="middle" fill="#10B981" fontSize="11" fontWeight="700">
            Selected 3 Maximum Meetings: [1,4], [5,7], [8,9]
          </text>
        </svg>
      );

    case "Kadane's Algorithm (Maximum Subarray)":
      return (
        <svg viewBox="0 0 640 170" className={styles.svg}>
          <text x="30" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">Reset Running Sum to 0 Whenever It Drops Below Zero:</text>
          {[-2, 1, -3, 4, -1, 2, 1].map((v, i) => {
            const win = i >= 3;
            return (
              <Box
                key={i}
                x={55 + i * 76}
                y={56}
                w={62}
                h={42}
                text={v}
                sub={win ? 'best window' : 'drop'}
                stroke={win ? '#10B981' : '#F43F5E'}
                fill={win ? 'rgba(16,185,129,0.22)' : 'rgba(244,63,94,0.14)'}
              />
            );
          })}
          <text x="415" y="132" textAnchor="middle" fill="#10B981" fontSize="12" fontWeight="700">
            Max Sum = 4 + (-1) + 2 + 1 = 6
          </text>
        </svg>
      );

    case 'Fractional Knapsack':
      return (
        <svg viewBox="0 0 640 165" className={styles.svg}>
          <text x="30" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">Greedy by Highest Value/Weight Ratio (Capacity = 50kg):</text>
          <Box x={45} y={54} w={160} h={46} text="10kg (Ratio 6)" sub="Take 100% -> +60" stroke="#10B981" fill="rgba(16,185,129,0.2)" />
          <Box x={225} y={54} w={175} h={46} text="20kg (Ratio 5)" sub="Take 100% -> +100" stroke="#10B981" fill="rgba(16,185,129,0.2)" />
          <Box x={420} y={54} w={175} h={46} text="20/30kg (Ratio 4)" sub="Take 2/3 -> +80" stroke="#F59E0B" fill="rgba(245,158,11,0.2)" />
          <text x="320" y="135" textAnchor="middle" fill="#10B981" fontSize="12" fontWeight="700">
            Total Maximum Value = 240
          </text>
        </svg>
      );

    case 'Breadth-First Search (BFS)':
      return (
        <svg viewBox="0 0 640 185" className={styles.svg}>
          <text x="30" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">Level-by-Level Ripple Expansion (FIFO Queue):</text>
          <line x1="120" y1="98" x2="280" y2="58" stroke="#10B981" strokeWidth="2.4" />
          <line x1="120" y1="98" x2="280" y2="138" stroke="#10B981" strokeWidth="2.4" />
          <line x1="280" y1="58" x2="460" y2="58" stroke="#F59E0B" strokeWidth="2.4" />
          <line x1="280" y1="138" x2="460" y2="138" stroke="#F59E0B" strokeWidth="2.4" />
          <CircleNode cx={120} cy={98} text="0" sub="Wave 0" stroke="#10B981" fill="rgba(16,185,129,0.22)" />
          <CircleNode cx={280} cy={58} text="1" sub="Wave 1" stroke="#38BDF8" />
          <CircleNode cx={280} cy={138} text="2" sub="Wave 1" stroke="#38BDF8" />
          <CircleNode cx={460} cy={58} text="3" sub="Wave 2" stroke="#F59E0B" />
          <CircleNode cx={460} cy={138} text="4" sub="Wave 2" stroke="#F59E0B" />
        </svg>
      );

    case 'Depth-First Search (DFS)':
      return (
        <svg viewBox="0 0 640 185" className={styles.svg}>
          <text x="30" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">Plunge Deepest Branch First, Then Backtrack:</text>
          <line x1="120" y1="95" x2="270" y2="55" stroke="#F59E0B" strokeWidth="2.6" />
          <line x1="270" y1="55" x2="440" y2="55" stroke="#F59E0B" strokeWidth="2.6" />
          <line x1="120" y1="95" x2="270" y2="140" stroke="#38BDF8" strokeWidth="2.2" strokeDasharray="5 4" />
          <line x1="270" y1="140" x2="440" y2="140" stroke="#38BDF8" strokeWidth="2.2" strokeDasharray="5 4" />
          <CircleNode cx={120} cy={95} text="0" sub="Step 1" stroke="#10B981" />
          <CircleNode cx={270} cy={55} text="1" sub="Step 2" stroke="#F59E0B" />
          <CircleNode cx={440} cy={55} text="3" sub="Step 3 (Dead End)" stroke="#EC4899" />
          <CircleNode cx={270} cy={140} text="2" sub="Step 4" stroke="#38BDF8" />
          <CircleNode cx={440} cy={140} text="4" sub="Step 5" stroke="#38BDF8" />
        </svg>
      );

    case "Dijkstra's Shortest Path":
      return (
        <svg viewBox="0 0 640 185" className={styles.svg}>
          <text x="30" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">Edge Relaxation: Indirect Path (1+2=3) Beats Direct Edge (4)</text>
          <line x1="110" y1="100" x2="310" y2="52" stroke="#F43F5E" strokeWidth="2" strokeDasharray="5 4" />
          <line x1="110" y1="100" x2="220" y2="148" stroke="#10B981" strokeWidth="3" />
          <line x1="220" y1="148" x2="310" y2="52" stroke="#10B981" strokeWidth="3" />
          <line x1="310" y1="52" x2="500" y2="100" stroke="#10B981" strokeWidth="3" />
          <CircleNode cx={110} cy={100} text="0" sub="d=0" stroke="#10B981" />
          <CircleNode cx={220} cy={148} text="2" sub="d=1" stroke="#10B981" />
          <CircleNode cx={310} cy={52} text="1" sub="d=3 (not 4!)" stroke="#F59E0B" />
          <CircleNode cx={500} cy={100} text="3" sub="d=4" stroke="#10B981" />
          <text x="195" y="64" fill="#F43F5E" fontSize="11" fontWeight="700">w=4 ✕</text>
          <text x="150" y="138" fill="#10B981" fontSize="11" fontWeight="700">w=1</text>
          <text x="278" y="114" fill="#10B981" fontSize="11" fontWeight="700">w=2</text>
          <text x="415" y="68" fill="#10B981" fontSize="11" fontWeight="700">w=1</text>
        </svg>
      );

    case "Topological Sort (Kahn's Algorithm)":
      return (
        <svg viewBox="0 0 640 170" className={styles.svg}>
          <text x="30" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">Zero In-Degree Nodes Unlock Dependent Tasks:</text>
          <line x1="110" y1="88" x2="250" y2="88" stroke="#10B981" strokeWidth="2.4" />
          <line x1="285" y1="88" x2="415" y2="88" stroke="#38BDF8" strokeWidth="2.4" />
          <line x1="450" y1="88" x2="555" y2="88" stroke="#38BDF8" strokeWidth="2.4" />
          <CircleNode cx={90} cy={88} text="5" sub="in=0 (First)" stroke="#10B981" />
          <CircleNode cx={268} cy={88} text="2" sub="in=1→0" stroke="#F59E0B" />
          <CircleNode cx={432} cy={88} text="3" sub="in=1→0" stroke="#38BDF8" />
          <CircleNode cx={572} cy={88} text="1" sub="Last" stroke="#A855F7" />
        </svg>
      );

    case "Kruskal's Minimum Spanning Tree":
      return (
        <svg viewBox="0 0 640 185" className={styles.svg}>
          <text x="30" y="24" fill="#38BDF8" fontSize="11" fontWeight="700">Add Lightest Edges Without Forming a Cycle (Union-Find):</text>
          <line x1="120" y1="100" x2="260" y2="55" stroke="#10B981" strokeWidth="3" />
          <line x1="260" y1="55" x2="400" y2="100" stroke="#10B981" strokeWidth="3" />
          <line x1="120" y1="100" x2="400" y2="100" stroke="#F43F5E" strokeWidth="2" strokeDasharray="5 4" />
          <line x1="400" y1="100" x2="535" y2="100" stroke="#10B981" strokeWidth="3" />
          <CircleNode cx={120} cy={100} text="0" stroke="#10B981" />
          <CircleNode cx={260} cy={55} text="1" stroke="#10B981" />
          <CircleNode cx={400} cy={100} text="2" stroke="#10B981" />
          <CircleNode cx={535} cy={100} text="3" stroke="#10B981" />
          <text x="180" y="68" fill="#10B981" fontSize="11" fontWeight="700">w=1 ✓</text>
          <text x="340" y="68" fill="#10B981" fontSize="11" fontWeight="700">w=2 ✓</text>
          <text x="260" y="122" textAnchor="middle" fill="#F43F5E" fontSize="11" fontWeight="700">w=3 (Cycle! Skip)</text>
          <text x="468" y="88" fill="#10B981" fontSize="11" fontWeight="700">w=4 ✓</text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 640 130" className={styles.svg}>
          <Box x={60} y={44} w={140} h={42} text="Input State" stroke="#38BDF8" />
          <line x1="205" y1="65" x2="255" y2="65" stroke="#F59E0B" strokeWidth="2.5" />
          <Box x={255} y={44} w={150} h={42} text={category} stroke="#F59E0B" />
          <line x1="410" y1="65" x2="460" y2="65" stroke="#10B981" strokeWidth="2.5" />
          <Box x={460} y={44} w={130} h={42} text="Optimal Output" stroke="#10B981" />
        </svg>
      );
  }
}

export default function AlgorithmDiagram({ title, category }) {
  return (
    <div className={styles.diagramContainer}>
      {renderDiagramSvg(title, category)}
    </div>
  );
}
