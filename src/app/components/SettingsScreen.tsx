import { useState } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon, Info, Shield, Database, HelpCircle, Volume2, Smartphone, Layout, Layers, ChevronDown, ChevronUp } from 'lucide-react';
import logoImage from '../../assets/5ed77751f5bdf875ae265e29046fd10c55dcafb7.png';
import docImage from '../../assets/2a029030018014276f23ba2f80ef430e642f134a.png';

export function SettingsScreen() {
  const { theme, setTheme } = useTheme();
  const [showDocs, setShowDocs] = useState(false);

  return (
    <div className="min-h-screen px-6 pt-8 pb-6">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-4xl font-bold mb-2 text-gray-800 dark:text-white">Settings</h1>
        <p className="text-gray-600 dark:text-gray-400 text-lg">Customize your experience</p>
      </header>

      {/* App Info */}
      <section className="bg-gradient-to-br from-red-500 via-red-600 to-orange-600 rounded-3xl p-6 mb-6 text-white shadow-2xl" aria-label="App information">
        <div className="flex items-center gap-4 mb-4">
          <img src={logoImage} alt="Whisper Your Day logo" className="w-20 h-20 rounded-3xl shadow-lg border-2 border-white/20" />
          <div>
            <h2 className="text-2xl font-bold">Whisper Your Day</h2>
            <p className="text-red-100">Version 1.0.0</p>
          </div>
        </div>
        <p className="text-red-50 leading-relaxed">
          A privacy-focused, accessible voice journal app for capturing your thoughts, feelings, and memories offline with voice command support.
        </p>
      </section>

      {/* Theme Settings */}
      <section className="mb-6" aria-label="Appearance settings">
        <div className="flex items-center gap-3 mb-4">
          <Sun className="w-6 h-6 text-gray-600 dark:text-gray-400" aria-hidden="true" />
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">Appearance</h2>
        </div>
        <div className="bg-white dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] shadow-lg border border-gray-200 dark:border-white/10 overflow-hidden">
          <button
            onClick={() => setTheme('light')}
            aria-label="Switch to light mode"
            aria-pressed={theme === 'light'}
            className={`w-full flex items-center justify-between p-5 transition-colors ${theme === 'light' ? 'bg-red-50 dark:bg-red-900/20' : 'hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${theme === 'light' ? 'bg-red-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                }`}>
                <Sun className="w-7 h-7" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-lg text-gray-900 dark:text-white">Light Mode</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Bright and clear interface</div>
              </div>
            </div>
            {theme === 'light' && (
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-white rounded-full" />
              </div>
            )}
          </button>
          <div className="border-t border-gray-200 dark:border-white/10" />
          <button
            onClick={() => setTheme('dark')}
            aria-label="Switch to dark mode"
            aria-pressed={theme === 'dark'}
            className={`w-full flex items-center justify-between p-5 transition-colors ${theme === 'dark' ? 'bg-red-50 dark:bg-red-900/20' : 'hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${theme === 'dark' ? 'bg-red-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                }`}>
                <Moon className="w-7 h-7" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-lg text-gray-900 dark:text-white">Dark Mode</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Easy on the eyes</div>
              </div>
            </div>
            {theme === 'dark' && (
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-white rounded-full" />
              </div>
            )}
          </button>
        </div>
      </section>

      {/* Accessibility Features */}
      <section className="mb-6" aria-label="Accessibility features">
        <div className="flex items-center gap-3 mb-4">
          <Volume2 className="w-6 h-6 text-gray-600 dark:text-gray-400" aria-hidden="true" />
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">Accessibility</h2>
        </div>
        <div className="bg-white dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] shadow-lg border border-gray-200 dark:border-white/10 p-6">
          <div className="flex items-start gap-4 mb-5">
            <div className="w-12 h-12 bg-blue-500 rounded-2xl flex items-center justify-center flex-shrink-0">
              <Volume2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2">Voice Commands</h3>
              <p className="text-gray-700 dark:text-gray-300 mb-3">
                Enable voice control by tapping the microphone icon in the top-right corner. The app will announce actions and respond to your commands.
              </p>
              <div className="bg-blue-50/50 dark:bg-blue-900/40 rounded-2xl p-4 border border-blue-100 dark:border-blue-800/50">
                <p className="font-semibold text-blue-900 dark:text-blue-100 mb-2 text-sm">Available Commands:</p>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                  <li>• "Start recording" - Open recording interface</li>
                  <li>• "Go to home" - Navigate to home screen</li>
                  <li>• "Go to settings" - Navigate to settings</li>
                  <li>• "Dark mode" / "Light mode" - Change theme</li>
                  <li>• "Help" - List available commands</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="flex items-start gap-4 pt-5 border-t border-gray-100 dark:border-white/5">
            <div className="w-12 h-12 bg-green-500 rounded-2xl flex items-center justify-center flex-shrink-0">
              <Info className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2">Screen Reader Support</h3>
              <p className="text-gray-700 dark:text-gray-300">
                Full ARIA labels and semantic HTML for screen reader compatibility. All interactive elements have descriptive labels and keyboard navigation support.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy & Security */}
      <section className="mb-6" aria-label="Privacy and security">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-6 h-6 text-gray-600 dark:text-gray-400" aria-hidden="true" />
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">Privacy & Security</h2>
        </div>
        <div className="bg-white dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] shadow-lg border border-gray-200 dark:border-white/10 p-6">
          <div className="flex items-start gap-4 mb-5">
            <Database className="w-7 h-7 text-green-500 mt-1" />
            <div>
              <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2">Local Storage Only</h3>
              <p className="text-gray-700 dark:text-gray-300">
                All your voice recordings are stored securely on your device using IndexedDB. Nothing is uploaded to the cloud or any external server.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Shield className="w-7 h-7 text-blue-500 mt-1" />
            <div>
              <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2">Privacy First</h3>
              <p className="text-gray-700 dark:text-gray-300">
                Your journal entries are private and accessible only to you. No data collection, no tracking, and no internet connection required.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mb-6" aria-label="App features">
        <div className="flex items-center gap-3 mb-4">
          <Info className="w-6 h-6 text-gray-600 dark:text-gray-400" aria-hidden="true" />
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">Features</h2>
        </div>
        <div className="bg-white dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] shadow-lg border border-gray-200 dark:border-white/10 p-6">
          <ul className="space-y-3 text-gray-700 dark:text-gray-300">
            <li className="flex items-start gap-3">
              <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" aria-hidden="true" />
              <span>Offline voice recording with pause/resume functionality</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" aria-hidden="true" />
              <span>8 mood tags for organizing entries (Happy, Sad, Stressed, Calm, Excited, Anxious, Grateful, Neutral)</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" aria-hidden="true" />
              <span>Search and filter journal entries by mood and keywords</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" aria-hidden="true" />
              <span>Audio playback with progress tracking</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" aria-hidden="true" />
              <span>Light and dark mode support</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" aria-hidden="true" />
              <span>Voice commands for hands-free navigation</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" aria-hidden="true" />
              <span>Secure local storage using IndexedDB</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" aria-hidden="true" />
              <span>Screen reader compatible with full ARIA support</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Help */}
      <section className="mb-6" aria-label="Help and usage guide">
        <div className="flex items-center gap-3 mb-4">
          <HelpCircle className="w-6 h-6 text-gray-600 dark:text-gray-400" aria-hidden="true" />
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">How to Use</h2>
        </div>
        <div className="bg-white dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] shadow-lg border border-gray-200 dark:border-white/10 p-6">
          <ol className="space-y-4 text-gray-700 dark:text-gray-300">
            <li className="flex gap-4">
              <span className="font-bold text-xl text-red-500 flex-shrink-0">1.</span>
              <span className="pt-0.5">Tap the <strong>+</strong> button on the home screen to create a new voice entry</span>
            </li>
            <li className="flex gap-4">
              <span className="font-bold text-xl text-red-500 flex-shrink-0">2.</span>
              <span className="pt-0.5">Select your current mood from the 8 available options</span>
            </li>
            <li className="flex gap-4">
              <span className="font-bold text-xl text-red-500 flex-shrink-0">3.</span>
              <span className="pt-0.5">Press the red microphone button to start recording your thoughts</span>
            </li>
            <li className="flex gap-4">
              <span className="font-bold text-xl text-red-500 flex-shrink-0">4.</span>
              <span className="pt-0.5">Use pause if you need a break, then tap stop when finished</span>
            </li>
            <li className="flex gap-4">
              <span className="font-bold text-xl text-red-500 flex-shrink-0">5.</span>
              <span className="pt-0.5">Review your recording using the play button, add an optional title</span>
            </li>
            <li className="flex gap-4">
              <span className="font-bold text-xl text-red-500 flex-shrink-0">6.</span>
              <span className="pt-0.5">Save the entry to your journal or discard to start over</span>
            </li>
            <li className="flex gap-4">
              <span className="font-bold text-xl text-red-500 flex-shrink-0">7.</span>
              <span className="pt-0.5">Browse all entries from the home tab and filter by mood or search</span>
            </li>
          </ol>
        </div>
      </section>

      {/* Documentation Section */}
      <section className="mb-6" aria-label="Technical documentation">
        <button
          onClick={() => setShowDocs(!showDocs)}
          aria-expanded={showDocs}
          aria-label="Toggle documentation section"
          className="w-full flex items-center justify-between p-6 bg-gradient-to-br from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-[2rem] shadow-lg transition-all"
        >
          <div className="flex items-center gap-3">
            <Smartphone className="w-7 h-7" aria-hidden="true" />
            <h2 className="text-2xl font-semibold">Technical Documentation</h2>
          </div>
          {showDocs ? <ChevronUp className="w-7 h-7" /> : <ChevronDown className="w-7 h-7" />}
        </button>

        {showDocs && (
          <div className="mt-4 space-y-6">
            {/* Documentation Image */}
            <div className="bg-white dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] shadow-lg border border-gray-200 dark:border-white/10 overflow-hidden">
              <img src={docImage} alt="Documentation structure diagram" className="w-full" />
            </div>

            {/* Program User Interface */}
            <div className="bg-white dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] shadow-lg border border-gray-200 dark:border-white/10 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Smartphone className="w-7 h-7 text-red-500" aria-hidden="true" />
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Program User Interface</h3>
              </div>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                The user interface represents the visual layout and design of the mobile application.
              </p>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-3">Main Screens:</h4>
                  <ul className="space-y-3 text-gray-700 dark:text-gray-300">
                    <li className="flex items-start gap-3">
                      <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                      <div>
                        <strong>Home Screen:</strong> Displays journal entries with mood filters, search functionality,
                        and floating record button. Features gradient header with app logo.
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                      <div>
                        <strong>Recording Modal:</strong> Full-screen modal with mood selector grid, recording controls,
                        waveform animation, timer display, and playback interface.
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                      <div>
                        <strong>Settings Screen:</strong> Contains theme toggle, accessibility features, privacy info,
                        and expandable documentation section.
                      </div>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-3">Design Elements:</h4>
                  <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                    <li className="flex items-start gap-2">
                      <span className="text-red-500">•</span> Bottom navigation bar with 2 main tabs
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500">•</span> Card-based layout with rounded corners and shadows
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500">•</span> Color-coded mood badges and filters
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500">•</span> Gradient headers and floating action buttons
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500">•</span> Accessible color contrast (WCAG AA compliant)
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500">•</span> Large touch targets (minimum 44x44px)
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Program User Experience */}
            <div className="bg-white dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] shadow-lg border border-gray-200 dark:border-white/10 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Layers className="w-7 h-7 text-red-500" aria-hidden="true" />
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Program User Experience</h3>
              </div>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Interactive elements and user interactions within the application.
              </p>

              <div className="space-y-3">
                <div className="bg-gray-50/50 dark:bg-white/5 rounded-2xl p-4 border border-gray-100 dark:border-white/5">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Floating Record Button</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Large circular + button fixed at bottom-right. Opens recording modal with smooth transition.
                    Provides visual and audio feedback on tap.
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Voice Command Button</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Floating button in top-right corner. Activates voice recognition for hands-free control.
                    Pulses when listening, announces available commands.
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Mood Selector Grid</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    4-column responsive grid with 8 mood buttons. Selected mood scales up with shadow effect.
                    Each button has icon, label, and pressed state for screen readers.
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Recording Controls</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Large circular buttons (record, pause, stop, play, save). Visual state changes and
                    live waveform animation. Timer updates in real-time with ARIA live region.
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Search & Filter</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Real-time search in header with clear icon. Horizontally scrollable mood filter chips
                    with entry counts. Active filters highlighted.
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Entry Cards</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Swipeable cards with integrated audio player. Play/pause button, progress bar, and
                    delete with confirmation. Semantic time labels (Today, Yesterday).
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Theme Toggle</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Large toggle buttons with visual feedback. Smooth transition between light/dark modes.
                    Voice command support ("dark mode" / "light mode").
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Bottom Navigation</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Fixed 2-tab navigation (Home, Settings) with icons and labels. Active tab scales and
                    changes color. Keyboard navigable with current page indication.
                  </p>
                </div>
              </div>
            </div>

            {/* Types of Layout */}
            <div className="bg-white dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] shadow-lg border border-gray-200 dark:border-white/10 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Layout className="w-7 h-7 text-red-500" aria-hidden="true" />
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Types of Layout</h3>
              </div>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Mobile layout patterns used throughout the application:
              </p>

              <div className="space-y-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-5 border-l-4 border-blue-500">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2 text-lg">Bottom Navigation Layout</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Fixed navigation bar at screen bottom with 2 primary tabs (Home, Settings). Optimized for
                    thumb-based mobile interaction. Active tab highlighted with color and scale animation.
                    Meets accessibility guidelines with large touch targets (80px tall).
                  </p>
                </div>

                <div className="bg-green-50 dark:bg-green-900/20 rounded-2xl p-5 border-l-4 border-green-500">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2 text-lg">Scroll View Layout</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Vertical scrolling containers for journal entries list, settings options, and documentation.
                    Smooth scrolling behavior with momentum. Hidden scrollbars for cleaner appearance on mobile.
                  </p>
                </div>

                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-2xl p-5 border-l-4 border-purple-500">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2 text-lg">Grid Layout</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    4-column responsive grid for mood selector buttons. Automatically adjusts spacing based on
                    screen width. Gap between items ensures no accidental taps. Used for scannable, organized
                    option selection.
                  </p>
                </div>

                <div className="bg-orange-50 dark:bg-orange-900/20 rounded-2xl p-5 border-l-4 border-orange-500">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2 text-lg">Card Layout</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Individual journal entries as elevated cards with rounded corners (24px radius) and shadows.
                    Each card contains mood badge, timestamp, audio player, and actions. Clear visual separation
                    with spacing between cards.
                  </p>
                </div>

                <div className="bg-pink-50 dark:bg-pink-900/20 rounded-2xl p-5 border-l-4 border-pink-500">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2 text-lg">Linear Layout</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Vertical stacking of elements in forms and settings. Input fields, buttons, and info sections
                    arranged in single column for natural top-to-bottom reading flow. Consistent spacing using
                    Tailwind's space-y utilities.
                  </p>
                </div>

                <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-2xl p-5 border-l-4 border-yellow-500">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2 text-lg">Modal/Dialog Layout</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Full-screen modal for recording interface on mobile. Slides up from bottom with backdrop blur.
                    Contains header, scrollable content area, and controls. Accessible with proper ARIA roles
                    and focus management.
                  </p>
                </div>

                <div className="bg-red-50 dark:bg-red-900/20 rounded-2xl p-5 border-l-4 border-red-500">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2 text-lg">Constraint/Flexbox Layout</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Responsive layout system using CSS Flexbox for component arrangement. Elements maintain
                    proper alignment and spacing across different screen sizes. Used in headers, navigation,
                    and complex multi-element sections.
                  </p>
                </div>
              </div>
            </div>

            {/* Research Overview */}
            <div className="bg-gradient-to-br from-red-500 via-red-600 to-orange-600 rounded-[2.5rem] p-6 text-white shadow-2xl">
              <h3 className="text-2xl font-bold mb-4">Research Overview</h3>
              <div className="space-y-3 text-red-50">
                <p><strong className="text-white">Title:</strong> Whisper Your Day: A Standalone Voice Journal Mobile Application
                  with Offline Voice Recording, Mood Tagging, and Secure Local Storage</p>
                <p><strong className="text-white">Design Model:</strong> Waterfall methodology with descriptive and developmental
                  research design</p>
                <p><strong className="text-white">Key Features:</strong> Offline-first architecture, privacy-focused local storage,
                  voice journaling with mood tracking, voice commands for accessibility, responsive mobile-first UI/UX</p>
                <p><strong className="text-white">Accessibility:</strong> WCAG AA compliant, screen reader support, voice commands,
                  high contrast modes, large touch targets</p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
