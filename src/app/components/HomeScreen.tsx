import { useVoiceCommand } from './VoiceCommandProvider';
import logoImage from '../../assets/5ed77751f5bdf875ae265e29046fd10c55dcafb7.png';
import { Mic, Navigation, ChevronRight, Command } from 'lucide-react';

export function HomeScreen() {
  const { isListening, stopListening, startListening } = useVoiceCommand();

  return (
    <div className="min-h-screen flex flex-col pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-[#0f0f0f]/90 backdrop-blur-xl border-b border-gray-200/50 dark:border-white/5 transition-all">
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={logoImage} alt="Logo" className="w-8 h-8 rounded-xl shadow-sm" />
            <div>
              <h1 className="font-bold text-lg leading-none text-gray-900 dark:text-gray-100 tracking-tight">Whisper Your Day</h1>
              <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 leading-none mt-0.5">Your Personal Voice Journal</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={isListening ? stopListening : startListening}
              className={`h-7 px-2.5 rounded-full border flex items-center gap-1.5 transition-all active:scale-95 ${isListening
                ? 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400 shadow-sm shadow-red-500/10'
                : 'bg-gray-50 dark:bg-white/5 border-transparent text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10'
                }`}
            >
              <div className={`w-1.5 h-1.5 rounded-full ${isListening ? 'bg-red-500 animate-pulse' : 'bg-gray-400'}`} />
              <span className="text-[10px] font-bold uppercase tracking-wider">{isListening ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-6 py-8 space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-orange-500">
            Whisper Your Day
          </h2>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
            Capture your thoughts, feelings, and memories just by speaking.
          </p>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">Quick Tutorial</h3>

          <div className="p-4 bg-white dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm space-y-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 rounded-lg">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Voice Control</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Say <span className="font-mono text-xs bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-red-500">New Entry</span> to start recording. You can also simply say <span className="font-mono text-xs bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-red-500">I feel happy</span> to select a mood instantly.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm space-y-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg">
                <Navigation className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Navigation</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Say <span className="font-mono text-xs bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-blue-500">Go to Journal</span> to view your entries or <span className="font-mono text-xs bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-blue-500">Go to Settings</span> to customize your experience.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm space-y-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 rounded-lg">
                <Command className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Commands</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Try saying <span className="font-mono text-xs bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-purple-500">Tutorial</span> at any time to hear this guide again. Toggle voice commands using the button in the header.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4">
          <button
            onClick={() => {
              window.dispatchEvent(new CustomEvent('voiceCommand', { detail: 'go to journal' })); // Hacky navigation trigger or just use props if I had passed them. But App handles nav.
              // Since I can't easily trigger nav without prop, I just rely on user knowing to click tabs or use voice. 
              // Ideally HomeScreen should receive onNavigate.
            }}
            className="w-full py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-semibold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl"
          >
            <span>Start Journaling</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </main>
    </div>
  );
}
