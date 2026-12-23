import { useState, useEffect, useRef } from 'react';

const TOUR_STEPS = [
  {
    id: 'hero',
    badge: '01 / INTRO',
    title: 'Diya Deepu — CS + Product',
    description:
      'Honors Computer Science & Business student at Oregon State University (4.0 GPA), bridging full-stack systems engineering with AI product management.',
  },
  {
    id: 'techstack',
    badge: '02 / STACK',
    title: 'Production Tech Stack',
    description:
      'Core fluency across Python, PyBullet, React, Node.js, and SQL—applied across simulation systems, full-stack web apps, and spatial data research.',
  },
  {
    id: 'projects',
    badge: '03 / FLAGSHIP WORK',
    title: 'Drone Sim & Interactive 3D PRDs',
    description:
      'Hover any project card for a live video preview (with fullscreen mode), or click [view 3D PRD] to rotate the interactive product spec cube.',
  },
  {
    id: 'experience',
    badge: '04 / EXPERIENCE',
    title: 'Engineering, PM & Research',
    description:
      'Hands-on track record across Product Management, Software Engineering, and undergraduate optimization research in OSU’s URSA Engage program.',
  },
];

export default function CommandPalette({
  isOpen,
  setIsOpen,
  onNavigate,
  darkMode,
  onToggleTheme,
}) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [tourStep, setTourStep] = useState(null);
  const inputRef = useRef(null);

  const startTour = () => {
    setIsOpen(false);
    setQuery('');
    onNavigate('home');
    setTimeout(() => setTourStep(0), 150);
  };

  const commands = [
    {
      id: 'tour',
      group: 'FEATURED',
      tag: '[Tour]',
      label: 'Quick Portfolio Briefing (60s)',
      hint: '4-step spotlight',
      action: startTour,
    },
    {
      id: 'drone',
      group: 'FEATURED',
      tag: '[Tech]',
      label: "Jump to Diya's Current Projects",
      hint: '#projects',
      action: () => {
        setIsOpen(false);
        onNavigate('home', 'projects');
      },
    },
    {
      id: 'prd',
      group: 'FEATURED',
      tag: '[PM]',
      label: "Open Rubik's Cube PRDs for Diya's Projects",
      hint: '3D specs',
      action: () => {
        setIsOpen(false);
        onNavigate('home', 'projects');
      },
    },
    {
      id: 'contact',
      group: 'FEATURED',
      tag: '[Contact]',
      label: 'Get in Touch with Diya',
      hint: '/contact',
      action: () => {
        setIsOpen(false);
        onNavigate('contact');
      },
    },
    {
      id: 'experience',
      group: 'NAVIGATION',
      tag: '[Nav]',
      label: 'Experience & Research',
      hint: '#experience',
      action: () => {
        setIsOpen(false);
        onNavigate('home', 'experience');
      },
    },
    {
      id: 'coursework',
      group: 'NAVIGATION',
      tag: '[Nav]',
      label: 'Relevant Coursework',
      hint: '/coursework',
      action: () => {
        setIsOpen(false);
        onNavigate('coursework');
      },
    },
    {
      id: 'theme',
      group: 'SYSTEM',
      tag: '[Sys]',
      label: `Switch to ${darkMode ? 'Light' : 'Dark'} Mode`,
      hint: 'toggle',
      action: () => {
        onToggleTheme();
        setIsOpen(false);
      },
    },
  ];

  const filtered = commands.filter((cmd) =>
    `${cmd.tag} ${cmd.label} ${cmd.hint}`.toLowerCase().includes(query.toLowerCase())
  );

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        setSelectedIndex(0);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
        setTourStep(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsOpen]);

  // Focus search input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  // Highlight & scroll to active tour section
  useEffect(() => {
    if (tourStep === null) return;
    const step = TOUR_STEPS[tourStep];
    const el = document.getElementById(step.id);
    if (!el) return;

    el.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const isProjects = step.id === 'projects';
    const highlightClasses = isProjects
      ? [
          'ring-2',
          'ring-emerald-400',
          'ring-offset-8',
          'ring-offset-transparent',
          'p-4',
          'rounded-2xl',
          'shadow-[0_0_45px_rgba(16,185,129,0.35)]',
          'transition-all',
          'duration-500',
        ]
      : [
          'ring-2',
          'ring-emerald-400',
          'ring-offset-4',
          'ring-offset-transparent',
          'rounded-xl',
          'shadow-[0_0_35px_rgba(16,185,129,0.3)]',
          'transition-all',
          'duration-500',
        ];

    el.classList.add(...highlightClasses);

    return () => {
      el.classList.remove(...highlightClasses);
    };
  }, [tourStep]);

  const handleInputKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(filtered.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % Math.max(filtered.length, 1));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].action();
    }
  };

  return (
    <>
      {/* FLOATING BOTTOM-RIGHT COMMAND MENU BUTTON */}
      {tourStep === null && !isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className={`fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-mono font-bold shadow-2xl backdrop-blur-md transition-all hover:scale-105 cursor-pointer ${
            darkMode
              ? 'bg-[#0a0a0a]/90 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/20 shadow-[0_0_25px_rgba(16,185,129,0.2)]'
              : 'bg-white/90 border-emerald-500/50 text-emerald-700 hover:bg-emerald-50 shadow-lg'
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>[ ⌘K ] Quick Tour</span>
        </button>
      )}

      {/* COMMAND PALETTE MODAL */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[100000] bg-black/70 backdrop-blur-sm flex items-start justify-center pt-20 sm:pt-28 px-4 font-mono"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-xl border rounded-xl overflow-hidden shadow-2xl ${
              darkMode
                ? 'bg-[#0a0a0a]/95 border-emerald-500/40 text-white'
                : 'bg-white/95 border-emerald-600/40 text-neutral-900'
            }`}
          >
            {/* Search Input */}
            <div
              className={`flex items-center gap-3 px-4 py-3.5 border-b ${
                darkMode ? 'border-neutral-800' : 'border-neutral-200'
              }`}
            >
              <span className="text-emerald-400 font-bold text-sm">$</span>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Type a command or start the 60s portfolio briefing..."
                className="w-full bg-transparent outline-none text-xs sm:text-sm placeholder:text-neutral-500"
              />
              <button
                onClick={() => setIsOpen(false)}
                className="text-[10px] px-2 py-0.5 rounded border border-neutral-700 text-neutral-400 hover:text-white cursor-pointer"
              >
                ESC
              </button>
            </div>

            {/* Command List */}
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <p className="text-xs text-neutral-500 text-center py-6">
                  No matching commands found.
                </p>
              ) : (
                filtered.map((cmd, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <button
                      key={cmd.id}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={cmd.action}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? darkMode
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                          : 'border border-transparent hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <span
                          className={`font-bold ${
                            cmd.group === 'FEATURED'
                              ? 'text-emerald-400'
                              : 'text-neutral-500'
                          }`}
                        >
                          {cmd.tag}
                        </span>
                        <span className="truncate">{cmd.label}</span>
                      </div>
                      <span className="text-[10px] text-neutral-500 shrink-0 ml-2">
                        {cmd.hint}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div
              className={`px-4 py-2 border-t flex items-center justify-between text-[10px] text-neutral-500 ${
                darkMode ? 'border-neutral-800 bg-black/40' : 'border-neutral-200 bg-neutral-50'
              }`}
            >
              <span>↑↓ navigate · ↵ select</span>
              <span>Diya_OS Command Hub</span>
            </div>
          </div>
        </div>
      )}

      {/* GUIDED TOUR FLOATING HUD */}
      {tourStep !== null && (
        <div className="fixed bottom-6 right-6 z-[100000] w-[calc(100vw-3rem)] max-w-md font-mono">
          <div
            className={`border rounded-xl p-5 shadow-2xl backdrop-blur-md ${
              darkMode
                ? 'bg-[#080808]/95 border-emerald-500/60 text-white'
                : 'bg-white/95 border-emerald-600/60 text-neutral-900'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold tracking-widest text-emerald-400 uppercase">
                {TOUR_STEPS[tourStep].badge} · PORTFOLIO BRIEFING
              </span>
              <button
                onClick={() => setTourStep(null)}
                className="text-[10px] text-neutral-400 hover:text-emerald-400 cursor-pointer"
              >
                [x] exit
              </button>
            </div>

            <h4 className="text-sm font-bold mb-1.5">{TOUR_STEPS[tourStep].title}</h4>
            <p
              className={`text-xs leading-relaxed mb-4 ${
                darkMode ? 'text-neutral-300' : 'text-neutral-700'
              }`}
            >
              {TOUR_STEPS[tourStep].description}
            </p>

            <div className="flex items-center justify-between">
              <div className="flex gap-1.5">
                {TOUR_STEPS.map((s, i) => (
                  <span
                    key={s.id}
                    className={`h-1.5 rounded-full transition-all ${
                      i === tourStep ? 'w-5 bg-emerald-400' : 'w-1.5 bg-neutral-700'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                {tourStep > 0 && (
                  <button
                    onClick={() => setTourStep((prev) => prev - 1)}
                    className="text-xs px-2.5 py-1 rounded border border-neutral-700 text-neutral-400 hover:text-white cursor-pointer"
                  >
                    ← Back
                  </button>
                )}
                {tourStep < TOUR_STEPS.length - 1 ? (
                  <button
                    onClick={() => setTourStep((prev) => prev + 1)}
                    className="text-xs px-3 py-1 rounded bg-emerald-500 text-black font-bold hover:bg-emerald-400 cursor-pointer"
                  >
                    Next →
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setTourStep(null);
                      onNavigate('contact');
                    }}
                    className="text-xs px-3 py-1 rounded bg-emerald-500 text-black font-bold hover:bg-emerald-400 cursor-pointer"
                  >
                    Contact Diya ↗
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}