import { useState, useEffect, useRef } from 'react';

export default function LoadingScreen({ onComplete }) {
  // Phases: 'dropping' -> 'arcing' -> 'diya' -> 'deepu' -> 'ready' -> 'exiting'
  const [phase, setPhase] = useState('dropping');
  const [dotPos, setDotPos] = useState(null);

  const startDotRef = useRef(null);
  const targetDotRef = useRef(null);

  useEffect(() => {
    // 1. After the dot finishes falling to the bottom of the git line (1.1s),
    //    launch it along a quadratic Bezier arc to the dot of the "i" in "diya".
    const dropTimer = setTimeout(() => {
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

      // Control point lifts the dot into a graceful upward arc before landing on the "i"
      const ctrlX = startX + (endX - startX) * 0.45;
      const ctrlY = Math.min(startY, endY) - 110;

      setPhase('arcing');

      const duration = 700; // ms
      const startTime = performance.now();

      const animateArc = (now) => {
        const elapsed = now - startTime;
        const rawT = Math.min(elapsed / duration, 1);
        // Smooth ease-in-out cubic
        const t =
          rawT < 0.5
            ? 4 * rawT * rawT * rawT
            : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

        // Quadratic Bezier interpolation
        const oneMinusT = 1 - t;
        const x =
          oneMinusT * oneMinusT * startX +
          2 * oneMinusT * t * ctrlX +
          t * t * endX;
        const y =
          oneMinusT * oneMinusT * startY +
          2 * oneMinusT * t * ctrlY +
          t * t * endY;

        // Shrink smoothly from 14px (pipeline dot) to 11px (the "i" dot)
        const size = 14 - 3 * t;

        setDotPos({ x, y, size });

        if (rawT < 1) {
          requestAnimationFrame(animateArc);
        } else {
          // 2. Dot has landed — reveal "diya", then "deepu", then the button
          setPhase('diya');
          setTimeout(() => setPhase('deepu'), 220);
          setTimeout(() => setPhase('ready'), 500);
        }
      };

      requestAnimationFrame(animateArc);
    }, 1150);

    return () => clearTimeout(dropTimer);
  }, []);

  const handleContinue = () => {
    if (phase === 'exiting') return;
    setPhase('exiting');
    setTimeout(() => {
      onComplete?.();
    }, 450);
  };

  const showGitGraph = phase === 'dropping';
  const showDiya = phase === 'diya' || phase === 'deepu' || phase === 'ready' || phase === 'exiting';
  const showDeepu = phase === 'deepu' || phase === 'ready' || phase === 'exiting';
  const showButton = phase === 'ready' || phase === 'exiting';
  const dotLanded = showDiya;

  return (
    <div
      className={`fixed inset-0 z-[100000] bg-[#0a0a0a] overflow-hidden select-none transition-opacity duration-500 ${
        phase === 'exiting' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <style>{`
        @keyframes dotFall {
          0%   { top: 14%; }
          100% { top: 80%; }
        }
      `}</style>

      {/* Subtle center radial spotlight that fades in after the git graph clears */}
      <div
        className={`pointer-events-none fixed inset-0 transition-opacity duration-700 ${
          showGitGraph ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(52, 211, 153, 0.08) 0%, rgba(255, 255, 255, 0.03) 28%, rgba(10, 10, 10, 0) 62%)',
        }}
      />

      {/* PHASE 1: GIT PIPELINE GRAPH */}
      <div
        className={`fixed inset-0 font-mono transition-opacity duration-500 ${
          showGitGraph ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Main branch vertical line */}
        <div className="absolute left-[23%] top-0 h-[82%] w-px bg-neutral-700/80" />

        {/* Feature branch curving into main */}
        <div className="absolute left-[31%] top-0 h-[50%] w-px bg-neutral-700/70" />
        <div className="absolute left-[23%] top-[50%] w-[8%] h-12 border-b border-r border-neutral-700/70 rounded-br-2xl" />

        {/* Commit label: merge */}
        <div className="absolute left-[31%] top-[49%] -translate-x-1/2 flex items-center gap-3">
          <span className="h-2.5 w-2.5 rounded-full bg-neutral-500 shrink-0" />
          <span className="text-xs sm:text-sm text-neutral-400 whitespace-nowrap">
            merge: feature/ai -&gt; dev
          </span>
        </div>

        {/* Commit label: deploy */}
        <div className="absolute left-[23%] top-[64%] -translate-x-1/2 flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
          <span className="text-xs sm:text-sm text-emerald-400/90 whitespace-nowrap">
            deploy: main pipeline
          </span>
        </div>

        {/* Invisible anchor at the bottom of the main line so we know the exact arc start point */}
        <div
          ref={startDotRef}
          className="absolute left-[23%] top-[80%] -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5"
        />

        {/* Falling glowing green dot (only rendered during the initial drop) */}
        {phase === 'dropping' && (
          <div
            className="absolute left-[23%] -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-emerald-400 shadow-[0_0_24px_6px_rgba(52,211,153,0.75)]"
            style={{ animation: 'dotFall 1.05s cubic-bezier(0.4, 0, 0.2, 1) forwards' }}
          />
        )}
      </div>

      {/* PHASE 2: FLYING DOT (during the arc from bottom of pipeline to the "i") */}
      {phase === 'arcing' && dotPos && (
        <div
          className="fixed z-30 rounded-full bg-emerald-400 pointer-events-none"
          style={{
            left: dotPos.x,
            top: dotPos.y,
            width: dotPos.size,
            height: dotPos.size,
            transform: 'translate(-50%, -50%)',
            boxShadow: '0 0 22px 5px rgba(52, 211, 153, 0.7)',
          }}
        />
      )}

      {/* PHASE 3: CENTERED "diya deepu" + "Continue to portfolio ->" */}
      <div className="relative z-20 flex flex-col items-center justify-center h-full px-6 text-center font-sans">
        <div className="flex flex-col items-center select-none">
          {/* Line 1: diya (uses dotless ı so the landed dot IS the real dot of the i) */}
          <h1
            className={`text-6xl sm:text-7xl md:text-8xl font-extrabold tracking-tight leading-[0.9] text-[#2ee59d] transition-all duration-500 ${
              showDiya ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
          >
            d
            <span className="relative inline-block">
              ı
              {/* Target anchor right above the stem of the "ı" */}
              <span
                ref={targetDotRef}
                className={`absolute left-1/2 -top-[0.04em] -translate-x-1/2 w-[0.17em] h-[0.17em] rounded-full bg-[#2ee59d] transition-opacity duration-150 ${
                  dotLanded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </span>
            ya
          </h1>

          {/* Line 2: deepu */}
          <h1
            className={`text-6xl sm:text-7xl md:text-8xl font-extrabold tracking-tight leading-[0.95] text-[#2ee59d] transition-all duration-500 ${
              showDeepu ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            deepu
          </h1>
        </div>

        {/* Continue Pill Button */}
        <button
          onClick={handleContinue}
          className={`mt-9 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#2ee59d] hover:bg-[#49f0ad] text-[#0a0a0a] font-medium text-xs sm:text-sm tracking-tight shadow-[0_0_25px_rgba(46,229,157,0.3)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-500 cursor-pointer ${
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