import { useState, useEffect } from 'react';
import { ThemeProvider } from 'next-themes';
import { Home, Settings, Book } from 'lucide-react';
import { Toaster } from './components/ui/sonner';
import { HomeScreen } from './components/HomeScreen';
import { JournalScreen } from './components/JournalScreen';
import { RecordingInterface } from './components/RecordingInterface';
import { SettingsScreen } from './components/SettingsScreen';
import { SplashScreen } from './components/SplashScreen';
import { VoiceCommandProvider } from './components/VoiceCommandProvider';
import { JournalEntry } from './types/journal';
import { getEntries, initDB } from './utils/db';
import splashVideo from '../assets/Splash.mp4'; // Correct path relative to src/app/App.tsx

type Tab = 'home' | 'settings' | 'journal';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    initDB();
    loadEntries();
  }, []);

  const loadEntries = async () => {
    const loadedEntries = await getEntries();
    setEntries(loadedEntries);
  };

  const handleNewEntry = () => {
    loadEntries();
  };

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      {showSplash ? (
        <SplashScreen onFinish={() => setShowSplash(false)} videoSrc={splashVideo} />
      ) : (
        <VoiceCommandProvider onNavigate={setActiveTab}>
          <div className="min-h-screen bg-gray-50 dark:bg-gray-900 dark:bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] dark:from-gray-900 dark:via-[#1a0b0b] dark:to-black text-gray-900 dark:text-gray-100 flex flex-col max-w-md mx-auto relative overflow-hidden animate-in fade-in duration-700">

            {/* Ambient Background Glow */}
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
              <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-red-500/10 blur-[100px]" />
              <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-orange-500/10 blur-[100px]" />
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto pb-24 scrollbar-hide">
              {activeTab === 'home' && <HomeScreen />}
              {activeTab === 'journal' && (
                <JournalScreen entries={entries} onRefresh={loadEntries} />
              )}
              {activeTab === 'settings' && <SettingsScreen />}
            </div>

            {/* Bottom Navigation */}
            <nav
              className="fixed bottom-6 left-6 right-6 max-w-[calc(28rem-3rem)] mx-auto bg-white/80 dark:bg-black/40 backdrop-blur-xl border border-gray-200/50 dark:border-white/10 rounded-2xl shadow-lg z-50"
              role="navigation"
              aria-label="Main navigation"
            >
              <div className="flex items-center justify-around h-16">
                <button
                  onClick={() => setActiveTab('home')}
                  aria-label="Home - Tutorial"
                  aria-current={activeTab === 'home' ? 'page' : undefined}
                  className={`flex items-center justify-center w-full h-full rounded-2xl transition-all duration-300 ${activeTab === 'home'
                    ? 'text-red-500 dark:text-red-400 bg-red-50/50 dark:bg-white/5'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                >
                  <div className={`flex flex-col items-center gap-1 transition-transform duration-300 ${activeTab === 'home' ? 'scale-105' : ''}`}>
                    <Home className="w-6 h-6" />
                    <span className="text-xs font-medium">Home</span>
                  </div>
                </button>

                <div className="w-px h-8 bg-gray-200 dark:bg-white/10" />

                <button
                  onClick={() => setActiveTab('journal')}
                  aria-label="Journal - View entries"
                  aria-current={activeTab === 'journal' ? 'page' : undefined}
                  className={`flex items-center justify-center w-full h-full rounded-2xl transition-all duration-300 ${activeTab === 'journal'
                    ? 'text-red-500 dark:text-red-400 bg-red-50/50 dark:bg-white/5'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                >
                  <div className={`flex flex-col items-center gap-1 transition-transform duration-300 ${activeTab === 'journal' ? 'scale-105' : ''}`}>
                    <Book className="w-6 h-6" />
                    <span className="text-xs font-medium">Journal</span>
                  </div>
                </button>

                <div className="w-px h-8 bg-gray-200 dark:bg-white/10" />

                <button
                  onClick={() => setActiveTab('settings')}
                  aria-label="Settings and documentation"
                  aria-current={activeTab === 'settings' ? 'page' : undefined}
                  className={`flex items-center justify-center w-full h-full rounded-2xl transition-all duration-300 ${activeTab === 'settings'
                    ? 'text-red-500 dark:text-red-400 bg-red-50/50 dark:bg-white/5'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                >
                  <div className={`flex flex-col items-center gap-1 transition-transform duration-300 ${activeTab === 'settings' ? 'scale-105' : ''}`}>
                    <Settings className="w-6 h-6" />
                    <span className="text-xs font-medium">Settings</span>
                  </div>
                </button>
              </div>
            </nav>
          </div>
          <RecordingInterface onEntrySaved={handleNewEntry} />
          <Toaster />
        </VoiceCommandProvider>
      )}
    </ThemeProvider>
  );
}
