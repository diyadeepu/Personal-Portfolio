import { useState } from 'react';
import Navbar from './components/Navbar';
import HeroTerminal from './components/HeroTerminal';
import TechStack from './components/TechStack';
import Coursework from './components/Coursework';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Credentials from './components/Credentials';
import Contact from './components/Contact';
import HelpTerminal from './components/HelpTerminal';
import LoadingScreen from './components/LoadingScreen';
import Footer from './components/Footer';
import ScrollHighlight from './components/ScrollHighlight';
import CustomCursor from './components/CustomCursor';
import MagneticWrapper from './components/MagneticWrapper';
import CommandPalette from './components/CommandPalette';
import CopyFeedback from './components/CopyFeedback';
import ExternalLinkModal from './components/ExternalLinkModal';
import ScrollProgress from './components/ScrollProgress';
import NeuralBackground from './components/NeuralBackground';

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  // Navigation & Scanner State
  const [page, setPage] = useState('home');
  const [prevPage, setPrevPage] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  const handleNavigate = (targetPage, sectionId = null) => {
    if (isScanning) return;

    if (targetPage !== page) {
      setPrevPage(page);
      setPage(targetPage);
      setIsScanning(true);
      window.scrollTo({ top: 0 });

      setTimeout(() => {
        setIsScanning(false);
        setPrevPage(null);
        if (sectionId) {
          setTimeout(() => {
            document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }
      }, 800);
    } else {
      if (sectionId) {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const renderPageContent = (pageToRender) => {
    switch (pageToRender) {
      case 'contact':
        return <Contact darkMode={darkMode} onBack={() => handleNavigate('home')} />;
      case 'coursework':
        return <Coursework darkMode={darkMode} onBack={() => handleNavigate('home')} />;
      case 'help':
        return (
          <HelpTerminal
            darkMode={darkMode}
            onNavigate={handleNavigate}
            onBack={() => handleNavigate('home')}
          />
        );
      case 'home':
      default:
        return (
          <div className="flex flex-col items-center gap-12 w-full">
            <div id="hero" className="w-full flex justify-center">
              <HeroTerminal
                darkMode={darkMode}
                onContactClick={() => handleNavigate('contact')}
                startTyping={!isLoading}
              />
            </div>

            <div id="techstack" className="w-full">
              <ScrollHighlight darkMode={darkMode}>
                <TechStack darkMode={darkMode} />
              </ScrollHighlight>
            </div>

            <div className="w-full max-w-5xl flex justify-center -mt-4 z-10 relative">
              <MagneticWrapper>
                <button
                  onClick={() => handleNavigate('coursework')}
                  className={`inline-flex items-center gap-2 px-6 py-3 border rounded-xl text-xs font-mono font-bold transition-all cursor-none shadow-lg hover:scale-[1.02] ${
                    darkMode
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                      : 'bg-white border-emerald-500/40 text-emerald-600 hover:bg-emerald-50'
                  }`}
                >
                  <span>$</span> view relevant coursework --list ↗
                </button>
              </MagneticWrapper>
            </div>

            <div id="experience" className="w-full">
              <ScrollHighlight darkMode={darkMode}>
                <Experience darkMode={darkMode} />
              </ScrollHighlight>
            </div>

            <div id="projects" className="w-full">
              <Projects darkMode={darkMode} />
            </div>

            <div id="credentials" className="w-full">
              <ScrollHighlight darkMode={darkMode}>
                <Credentials darkMode={darkMode} />
              </ScrollHighlight>
            </div>

            <Footer darkMode={darkMode} />
          </div>
        );
    }
  };

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden cursor-none selection:bg-emerald-500 selection:text-black transition-colors duration-500 ${
        darkMode ? 'bg-[#050505]' : 'bg-slate-100'
      }`}
    >
      <style>{`
        @keyframes scanDown {
          0% { clip-path: inset(0 0 100% 0); }
          100% { clip-path: inset(0 0 0% 0); }
        }
        @keyframes laserDown {
          0% { top: 0%; opacity: 0; }
          5% { opacity: 1; }
          95% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>

      {/* Keeps CustomCursor on top of LoadingScreen and CommandPalette */}
      <div className="fixed inset-0 pointer-events-none z-[999999]">
        <CustomCursor darkMode={darkMode} />
      </div>

      {isLoading && (
        <LoadingScreen
          darkMode={darkMode}
          onComplete={() => setIsLoading(false)}
        />
      )}

      <NeuralBackground darkMode={darkMode} />
      <ScrollProgress darkMode={darkMode} />
      <CopyFeedback darkMode={darkMode} />
      <ExternalLinkModal darkMode={darkMode} />

      <CommandPalette
        isOpen={isPaletteOpen}
        setIsOpen={setIsPaletteOpen}
        onNavigate={handleNavigate}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode(!darkMode)}
      />

      <div
        className={`min-h-screen w-full font-mono transition-colors duration-500 relative z-10 ${
          darkMode ? 'bg-transparent text-neutral-100' : 'bg-transparent text-neutral-900'
        }`}
      >
        <main className="p-6 md:p-12 flex flex-col items-center gap-12 max-w-5xl mx-auto w-full">
          <Navbar
            activePage={page}
            onNavigate={handleNavigate}
            darkMode={darkMode}
            onToggleTheme={() => setDarkMode(!darkMode)}
            onOpenCommandPalette={() => setIsPaletteOpen(true)}
          />

          <div className="relative w-full min-h-[50vh]">
            {isScanning && prevPage && (
              <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-30 grayscale pointer-events-none">
                {renderPageContent(prevPage)}
              </div>
            )}

            <div
              className={`w-full relative ${
                isScanning ? 'animate-[scanDown_0.8s_ease-in-out_forwards]' : ''
              }`}
            >
              {renderPageContent(page)}
            </div>

            {isScanning && (
              <div
                className={`absolute left-0 right-0 h-[2px] z-[100] animate-[laserDown_0.8s_ease-in-out_forwards] pointer-events-none ${
                  darkMode
                    ? 'bg-emerald-400 shadow-[0_0_20px_5px_rgba(52,211,153,1)]'
                    : 'bg-emerald-500 shadow-[0_0_20px_5px_rgba(16,185,129,1)]'
                }`}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;