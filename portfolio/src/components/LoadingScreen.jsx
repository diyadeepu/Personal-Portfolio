import { useState, useEffect, useRef } from 'react';

export default function LoadingScreen({ darkMode = true, onComplete }) {
  const [progress, setProgress] = useState(0);
  // Phases: 'building' -> 'arcing' -> 'diya' -> 'deepu' -> 'ready' -> 'exiting'
  const [phase, setPhase] = useState('building');
  const [dotPos, setDotPos] = useState(null);

  const startDotRef = useRef(null);
  const targetDotRef = useRef(null);

  // Drives the 100% progress bar over ~2.8 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(timer);
          return 100;
        }
        return p + 1;
      });
    }, 28); // 100 steps * 28ms = 2800ms
    return () => clearInterval(timer);
  }, []);

  // Launch the arc animation right after the SVG dot reaches (40, 280) at 2.8s
  useEffect(() => {
    let rafId;
    let deepuTimer;
    let readyTimer;

    const launchTimer = setTimeout(() => {
      const startEl = startDotRef.current;
      const targetEl = targetDotRef.current;

      if (!startEl || !targetEl) {
        setPhase('ready');
        return;
      }

      const startRect = startEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();

      const startX = startRect.left + startRect.width / 2;
      const startY = startRect.top + startRect.height / 2;
      const endX = targetRect.left + targetRect.width / 2;
      const endY = targetRect.top + targetRect.height / 2;

      const ctrlX = startX + (endX - startX) * 0.45;
      const ctrlY = Math.min(startY, endY) - 110;

      // Initialize at exact SVG endpoint so there is no flicker
      setDotPos({ x: startX, y: startY, size: 12 });
      setPhase('arcing');

      const duration = 700;
      const startTime = performance.now();

      const animateArc = (now) => {
        const elapsed = now - startTime;
        const rawT = Math.min(elapsed / duration, 1);
        const t =
          rawT < 0.5
            ? 4 * rawT * rawT * rawT
            : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

        const oneMinusT = 1 - t;
        const x =
          oneMinusT * oneMinusT * startX +
          2 * oneMinusT * t * ctrlX +
          t * t * endX;
        const y =
          oneMinusT * oneMinusT * startY +
          2 * oneMinusT * t * ctrlY +
          t * t * endY;

        const size = 12 - 1 * t;
        setDotPos({ x, y, size });

        if (rawT < 1) {
          rafId = requestAnimationFrame(animateArc);
        } else {
          setPhase('diya');
          deepuTimer = setTimeout(() => setPhase('deepu'), 220);
          readyTimer = setTimeout(() => setPhase('ready'), 500);
        }
      };

      rafId = requestAnimationFrame(animateArc);
    }, 2850);

    return () => {
      clearTimeout(launchTimer);
      clearTimeout(deepuTimer);
      clearTimeout(readyTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleContinue = () => {
    if (phase === 'exiting') return;
    setPhase('exiting');
    setTimeout(() => {
      onComplete?.();
    }, 500);
  };

  // Calculate the terminal progress bar visualization
  const totalBlocks = 30;
  const filled = Math.floor((progress / 100) * totalBlocks);
  const bar = '█'.repeat(filled) + '░'.repeat(totalBlocks - filled);

  // Dynamic terminal messages based on progress percentage
  const statusMessages = [
    { time: 0, text: 'resolving dependencies...' },
    { time: 15, text: 'checkout -b feature/ai-syllabus-checker' },
    { time: 35, text: 'compiling React components...' },
    { time: 55, text: 'running test suite: beaverhacks_fec...' },
    { time: 75, text: 'merge feature/ai -> dev -> main' },
    { time: 95, text: 'build successful. deploying...' },
  ];
  const currentStatus =
    statusMessages
      .slice()
      .reverse()
      .find((m) => progress >= m.time)?.text || '';

  // The exact coordinates and calculated timing for the commit nodes to pop in
  const commits = [
    { cx: 40, cy: 40, delay: '0.15s', label: 'init portfolio' },
    { cx: 90, cy: 90, delay: '0.7s', label: 'branch: dev' },
    { cx: 140, cy: 130, delay: '1.25s', label: 'feat: ai-syllabus-checker', active: true },
    { cx: 140, cy: 160, delay: '1.5s', label: 'testing: beaverhacks FEC API', active: true },
    { cx: 90, cy: 210, delay: '2.05s', label: 'merge: feature/ai -> dev' },
    { cx: 40, cy: 260, delay: '2.65s', label: 'deploy: main pipeline', active: true },
  ];

  const showPipeline = phase === 'building';
  const showDiya =
    phase === 'diya' || phase === 'deepu' || phase === 'ready' || phase === 'exiting';
  const showDeepu = phase === 'deepu' || phase === 'ready' || phase === 'exiting';
  const showButton = phase === 'ready' || phase === 'exiting';
  const dotLanded = showDiya;

  return (
    <div
      className={`fixed inset-0 z-[100000] flex flex-col items-center justify-center p-6 sm:p-12 font-mono overflow-hidden select-none transition-all duration-500 ${
        darkMode ? 'bg-[#050505]' : 'bg-slate-100'
      } ${
        phase === 'exiting'
          ? 'opacity-0 scale-105 pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      <style>{`
        @keyframes popIn {
          0% { opacity: 0; transform: scale(0.5); }
          100% { opacity: 1; transform: scale(1); }
        }
      `}</style>

      {/* Subtle center radial spotlight that fades in after the git pipeline clears */}
      <div
        className={`pointer-events-none fixed inset-0 transition-opacity duration-700 ${
          showPipeline ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(52, 211, 153, 0.08) 0%, rgba(255, 255, 255, 0.02) 28%, rgba(5, 5, 5, 0) 62%)',
        }}
      />

      {/* PHASE 1: ORIGINAL GIT PIPELINE + YARN BUILD */}
      <div
        className={`w-full flex flex-col items-center justify-center transition-opacity duration-500 ${
          showPipeline ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* 1. THE VISUAL GIT PIPELINE */}
        <div className="w-full max-w-2xl aspect-[4/3] sm:aspect-video relative">
          <svg viewBox="0 0 400 300" className="w-full h-full overflow-visible">
            {/* Static Background Branch Lines */}
            <g
              fill="none"
              strokeWidth="2"
              className={darkMode ? 'stroke-neutral-800' : 'stroke-neutral-300'}
            >
              <line x1="40" y1="20" x2="40" y2="280" />
              <path d="M 40 60 L 90 80 L 90 220 L 40 240" />
              <path d="M 90 100 L 140 120 L 140 180 L 90 200" />
            </g>

            {/* Branch Labels */}
            <g
              fontSize="10"
              className={darkMode ? 'fill-neutral-600' : 'fill-neutral-400'}
              textAnchor="middle"
            >
              <text x="40" y="10">main</text>
              <text x="90" y="65">dev</text>
              <text x="140" y="105">feature/ai</text>
            </g>

            {/* Commit Nodes & Text */}
            {commits.map((commit, i) => (
              <g
                key={i}
                style={{
                  animation: `popIn 0.3s ease-out ${commit.delay} forwards`,
                  opacity: 0,
                  transformOrigin: `${commit.cx}px ${commit.cy}px`,
                }}
              >
                <circle
                  cx={commit.cx}
                  cy={commit.cy}
                  r="4"
                  className={
                    commit.active
                      ? darkMode
                        ? 'fill-emerald-400'
                        : 'fill-emerald-600'
                      : darkMode
                      ? 'fill-neutral-700'
                      : 'fill-neutral-400'
                  }
                />
                <text
                  x={commit.cx + 15}
                  y={commit.cy + 3}
                  fontSize="11"
                  className={
                    commit.active
                      ? darkMode
                        ? 'fill-emerald-400 font-bold'
                        : 'fill-emerald-700 font-bold'
                      : 'fill-neutral-500'
                  }
                >
                  {commit.label}
                </text>
              </g>
            ))}

            {/* Invisible anchor at the exact end of the path (40, 280) */}
            <circle ref={startDotRef} cx="40" cy="280" r="6" fill="transparent" />

            {/* The Traveling Glowing Commit Node */}
            {showPipeline && (
              <circle
                r="6"
                className={
                  darkMode
                    ? 'fill-emerald-400 drop-shadow-[0_0_12px_rgba(52,211,153,1)]'
                    : 'fill-emerald-500 drop-shadow-[0_0_12px_rgba(16,185,129,0.8)]'
                }
              >
                <animateMotion
                  dur="2.8s"
                  repeatCount="1"
                  path="M 40 20 L 40 60 L 90 80 L 90 100 L 140 120 L 140 180 L 90 200 L 90 220 L 40 240 L 40 280"
                  fill="freeze"
                  calcMode="linear"
                />
              </circle>
            )}
          </svg>
        </div>

        {/* 2. THE TERMINAL PROGRESS BAR */}
        <div className="w-full max-w-2xl mt-8 text-xs sm:text-sm">
          <div
            className={`mb-2 transition-colors duration-200 ${
              darkMode ? 'text-neutral-400' : 'text-neutral-500'
            }`}
          >
            &gt; {currentStatus}
          </div>

          <div className="flex justify-between items-center gap-4">
            <div className="flex-1 flex items-center gap-4">
              <span
                className={`font-bold ${
                  darkMode ? 'text-emerald-500' : 'text-emerald-700'
                }`}
              >
                YARN BUILD
              </span>
              <div
                className={`flex-1 whitespace-nowrap overflow-hidden ${
                  darkMode ? 'text-emerald-500/80' : 'text-emerald-600/80'
                }`}
              >
                [{bar}]
              </div>
            </div>
            <span
              className={`font-bold w-12 text-right ${
                darkMode ? 'text-emerald-400' : 'text-emerald-700'
              }`}
            >
              {progress}%
            </span>
          </div>
        </div>
      </div>

      {/* PHASE 2: FLYING CURSOR-GREEN DOT */}
      {phase === 'arcing' && dotPos && (
        <div
          className="fixed z-30 rounded-full bg-emerald-400 pointer-events-none"
          style={{
            left: dotPos.x,
            top: dotPos.y,
            width: dotPos.size,
            height: dotPos.size,
            transform: 'translate(-50%, -50%)',
            boxShadow: '0 0 22px 5px rgba(52, 211, 153, 0.75)',
          }}
        />
      )}

      {/* PHASE 3: CENTERED "diya deepu" + "Continue to portfolio ->" */}
      <div className="fixed inset-0 z-20 flex flex-col items-center justify-center px-6 text-center font-sans pointer-events-none">
        <div className="flex flex-col items-center select-none">
          <h1
            className={`text-6xl sm:text-7xl md:text-8xl font-extrabold tracking-tight leading-[0.9] text-emerald-400 transition-all duration-500 ${
              showDiya ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
          >
            d
            <span className="relative inline-block">
              ı
              <span
                ref={targetDotRef}
                className={`absolute left-1/2 -top-[0.04em] -translate-x-1/2 w-[0.17em] h-[0.17em] rounded-full bg-emerald-400 transition-opacity duration-150 ${
                  dotLanded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </span>
            ya
          </h1>

          <h1
            className={`text-6xl sm:text-7xl md:text-8xl font-extrabold tracking-tight leading-[0.95] text-emerald-400 transition-all duration-500 ${
              showDeepu ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            deepu
          </h1>
        </div>

        <button
          onClick={handleContinue}
          className={`mt-9 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#050505] font-medium text-xs sm:text-sm tracking-tight shadow-[0_0_25px_rgba(52,211,153,0.35)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-500 cursor-pointer ${
            showButton
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
        >
          <span>Continue to portfolio</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}