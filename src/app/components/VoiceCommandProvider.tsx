import { useState, useEffect, useRef, ReactNode, createContext, useContext } from 'react';
import { toast } from 'sonner';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Capacitor } from '@capacitor/core';

interface VoiceCommandContextType {
  isListening: boolean;
  startListening: () => void;
  stopListening: () => void;
  speak: (text: string) => void;
  isSupported: boolean;
}

const VoiceCommandContext = createContext<VoiceCommandContextType | undefined>(undefined);

export function useVoiceCommand() {
  const context = useContext(VoiceCommandContext);
  if (!context) {
    throw new Error('useVoiceCommand must be used within a VoiceCommandProvider');
  }
  return context;
}

interface VoiceCommandProviderProps {
  children: ReactNode;
  onNavigate: (tab: 'home' | 'settings' | 'journal') => void;
}

export function VoiceCommandProvider({ children, onNavigate }: VoiceCommandProviderProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  // Ref to keep track of listening state for native listener usage
  const isListeningRef = useRef(false);

  useEffect(() => {
    const checkSupport = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          const { available } = await SpeechRecognition.available();
          setIsSupported(available);
          if (available) {
            // Request permissions initially to be safe
            SpeechRecognition.requestPermissions();
          }
        } catch (e) {
          console.error("Error checking native speech support", e);
          setIsSupported(false);
        }
      } else {
        // Fallback for web
        const SpeechRecognitionWeb = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognitionWeb) {
          setIsSupported(true);
        }
      }
    };
    checkSupport();

    // Check for speech synthesis support
    if ('speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  const handleCommand = (command: string) => {
    console.log('Voice command:', command);

    if (command.includes('go to home') || command.includes('show home') || command.includes('home page')) {
      speak('Going to home');
      onNavigate('home');
    } else if (command.includes('go to settings') || command.includes('show settings') || command.includes('open settings')) {
      speak('Opening settings');
      onNavigate('settings');
    } else if (command.includes('go to journal') || command.includes('show journal') || command.includes('open journal') || command.includes('my entries')) {
      speak('Opening journal');
      onNavigate('journal');
    }
    // Theme commands
    else if (command.includes('dark mode') || command.includes('enable dark mode')) {
      speak('Switching to dark mode');
      document.documentElement.classList.add('dark');
    } else if (command.includes('light mode') || command.includes('enable light mode')) {
      speak('Switching to light mode');
      document.documentElement.classList.remove('dark');
    }
    // Help command
    else if (command.includes('help') || command.includes('what can you do')) {
      speak('Here are the commands you can use: Go to home, Go to settings, Dark mode, Light mode, List moods, New entry, Start recording, and Cancel. You can also say "Tutorial" for a walkthrough, or simple "I feel happy" to select a mood.');
    }
    // Tutorial command
    else if (command.includes('tutorial') || command.includes('how to use')) {
      speak('Welcome to Whisper Your Day. Use your voice to control the app. Say "New Entry" to start. Then tell me how you feel, for example "I feel calm". Then say "Start recording" to speak your thoughts. You can pause, stop, or cancel at any time. You can also name your entry by saying "Save as" followed by the title. Toggle voice commands using the button.');
    }
    // Broadcast command for other components to listen
    else {
      window.dispatchEvent(new CustomEvent('voiceCommand', { detail: command }));
    }
  };

  const speak = async (text: string) => {
    if (Capacitor.isNativePlatform()) {
      try {
        await TextToSpeech.speak({
          text: text,
          lang: 'en-US',
          rate: 1.0,
          pitch: 1.0,
          volume: 1.0,
          category: 'ambient',
        });
      } catch (e) {
        console.error("TTS Error", e);
      }
    } else {
      if (synthRef.current) {
        synthRef.current.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        synthRef.current.speak(utterance);
      }
    }
  };

  const startListening = async () => {
    if (!isSupported) {
      toast.error('Voice commands not supported on this device');
      return;
    }

    // Toggle state - the effect will handle the rest
    setIsListening(true);
    isListeningRef.current = true;
    toast.info('Voice commands enabled');
    speak('Voice commands enabled');
  };

  const stopListening = async () => {
    setIsListening(false);
    isListeningRef.current = false;

    if (Capacitor.isNativePlatform()) {
      try {
        await SpeechRecognition.stop();
      } catch (e) {
        console.error("Error stopping recognition", e);
      }
    } else {
      if ((window as any).recognitionInstance) {
        (window as any).recognitionInstance.stop();
      }
    }
    toast.info('Voice commands disabled');
  };

  // Main Effect for Native Speech Loop
  useEffect(() => {
    let isActive = true;

    const runNativeLoop = async () => {
      // Check permissions first but be gentle
      if (Capacitor.isNativePlatform()) {
        try {
          const status = await SpeechRecognition.checkPermissions();
          if ((status as any).speechRecognition !== 'granted') {
            await SpeechRecognition.requestPermissions();
          }
        } catch (e) {
          console.error("Permission check failed", e);
          // Try to continue anyway, maybe it's just a query error
        }
      }

      let errorCount = 0;
      const MAX_ERRORS = 10;

      while (isActive && isListeningRef.current && Capacitor.isNativePlatform()) {
        try {
          const { matches } = await SpeechRecognition.start({
            language: "en-US",
            maxResults: 1,
            prompt: "Listening...",
            partialResults: false,
            popup: false,
          });

          // Reset errors on success
          errorCount = 0;

          if (isActive && matches && matches.length > 0) {
            const command = matches[0].toLowerCase().trim();
            handleCommand(command);
          }
        } catch (e: any) {
          console.error("Speech recognition error", e);

          // Debugging information: Show why it failed
          // "No match" is common and shouldn't count as a hard failure if ignored properly
          const msg = (e?.message || "Unknown error").toString();
          const lowerMsg = msg.toLowerCase();
          const isIgnoredError = lowerMsg.includes("no match") ||
            lowerMsg.includes("match found") ||
            lowerMsg.includes("didn't understand") ||
            lowerMsg.includes("try again");

          if (!isIgnoredError) {
            errorCount++;
          } else {
            // Reset or just don't increment. 
            errorCount = 0;
          }

          // Only show toast if it's a persistent, non-ignored error
          if (errorCount > 3) {
            toast.error(`Voice error: ${msg}`);
          }

          if (!isActive || !isListeningRef.current) break;

          if (errorCount >= MAX_ERRORS) {
            toast.error("Voice commands stopped due to repeated critical errors");
            setIsListening(false);
            isListeningRef.current = false;
            break;
          }

          // Delay before retry
          await new Promise(resolve => setTimeout(resolve, 1500));
        }
      }
    };

    if (isListening) {
      if (Capacitor.isNativePlatform()) {
        runNativeLoop();
      } else {
        // Web Fallback Logic
        try {
          const SpeechRecognitionWeb = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
          if (!SpeechRecognitionWeb) return;

          const recognition = new SpeechRecognitionWeb();
          recognition.lang = 'en-US';
          recognition.continuous = true;
          recognition.interimResults = false;
          recognition.onresult = (event: any) => {
            const last = event.results.length - 1;
            const command = event.results[last][0].transcript.toLowerCase().trim();
            handleCommand(command);
          };
          recognition.onend = () => {
            if (isListeningRef.current && isActive) recognition.start();
          };

          recognition.start();
          (window as any).recognitionInstance = recognition;
        } catch (e) {
          console.error("Web Speech Error", e);
          setIsListening(false);
        }
      }
    } else {
      // Cleanup handled by cleanup function or stopListening
    }

    return () => {
      isActive = false;
      // If we unmount or toggle off, ensure we stop
      if (Capacitor.isNativePlatform()) {
        SpeechRecognition.stop().catch(() => { });
      } else {
        if ((window as any).recognitionInstance) (window as any).recognitionInstance.stop();
      }
    };
  }, [isListening]);

  // Setup native listeners only once
  useEffect(() => {
    // If we use the loop method, we might not need these listeners
    // But partialResults are useful for instant feedback before the full result comes back.
    // However, if we await start(), we get the final result there.
    // Let's rely on the await start() result for now to keep it simple and robust.
    return () => {
      // cleanup
    };
  }, []);

  return (
    <VoiceCommandContext.Provider value={{ isListening, startListening, stopListening, speak, isSupported }}>
      {children}
    </VoiceCommandContext.Provider>
  );
}
