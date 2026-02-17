import { useState, useRef, useEffect } from 'react';
import { Smile, Frown, Zap, Heart, Wind, AlertCircle, Sparkles, Minus, Mic, Play, Pause, Square, Trash2, Save, X, Lock, Plus } from 'lucide-react';
import { JournalEntry, Mood } from '../types/journal';
import { saveEntry } from '../utils/db';
import { toast } from 'sonner';
import { useVoiceCommand } from './VoiceCommandProvider';

interface RecordingInterfaceProps {
    onEntrySaved: () => void;
}

const moodColors: Record<Mood, string> = {
    happy: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300',
    sad: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
    stressed: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300',
    calm: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
    excited: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300',
    anxious: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
    grateful: 'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300',
    neutral: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300',
};

const moodOptions: { mood: Mood; icon: any; label: string; color: string }[] = [
    { mood: 'happy', icon: Smile, label: 'Happy', color: 'bg-yellow-500' },
    { mood: 'sad', icon: Frown, label: 'Sad', color: 'bg-blue-500' },
    { mood: 'stressed', icon: Zap, label: 'Stressed', color: 'bg-red-500' },
    { mood: 'calm', icon: Wind, label: 'Calm', color: 'bg-green-500' },
    { mood: 'excited', icon: Sparkles, label: 'Excited', color: 'bg-orange-500' },
    { mood: 'anxious', icon: AlertCircle, label: 'Anxious', color: 'bg-purple-500' },
    { mood: 'grateful', icon: Heart, label: 'Grateful', color: 'bg-pink-500' },
    { mood: 'neutral', icon: Minus, label: 'Neutral', color: 'bg-gray-500' },
];

export function RecordingInterface({ onEntrySaved }: RecordingInterfaceProps) {
    const [showRecordModal, setShowRecordModal] = useState(false);
    const [isDictatingTitle, setIsDictatingTitle] = useState(false);

    // Recording states
    const [isRecording, setIsRecording] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [hasRecording, setHasRecording] = useState(false);
    const [recordingMood, setRecordingMood] = useState<Mood | null>(null);
    const [recordingTime, setRecordingTime] = useState(0);
    const [audioURL, setAudioURL] = useState<string | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [title, setTitle] = useState('');
    const [permissionDenied, setPermissionDenied] = useState(false);
    const [checkingPermission, setCheckingPermission] = useState(false);

    const { speak, isListening, stopListening } = useVoiceCommand();

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const audioBlobRef = useRef<Blob | null>(null);
    const recordingTimeRef = useRef(0);
    const recordingMoodRef = useRef<Mood | null>(null);

    useEffect(() => {
        recordingMoodRef.current = recordingMood;
    }, [recordingMood]);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    const recordModalRef = useRef(showRecordModal);
    useEffect(() => {
        recordModalRef.current = showRecordModal;
    }, [showRecordModal]);

    useEffect(() => {
        const handleVoiceCommand = (event: Event) => {
            const customEvent = event as CustomEvent;
            const command = customEvent.detail.toLowerCase();

            // Mood Selection via Voice
            if (showRecordModal && !isRecording) {
                const moods: Mood[] = ['happy', 'sad', 'stressed', 'calm', 'excited', 'anxious', 'grateful', 'neutral'];
                const matchedMood = moods.find(m => command.includes(m));
                if (matchedMood) {
                    setRecordingMood(matchedMood);
                    speak(`Mood set to ${matchedMood}`);
                    return;
                }
            }

            if (command.includes('start recording') || command.includes('record entry') || command.includes('new entry') || command.includes('create entry')) {
                if (!showRecordModal) {
                    speak('Opening new entry. How are you feeling?');
                    setShowRecordModal(true);
                } else if (!isRecording && recordingMood) {
                    // If already open and mood selected, start recording
                    startRecording();
                }
            }
            else if (command.includes('stop recording') || command.includes('stop entry') || command.includes('finish recording')) {
                if (isRecording) {
                    stopRecording();
                } else {
                    speak('Not currently recording');
                }
            }
            else if (command.includes('pause recording')) {
                if (isRecording && !isPaused) pauseRecording();
            }
            else if (command.includes('resume recording')) {
                if (isRecording && isPaused) pauseRecording();
            }
            else if (command.includes('close') || command.includes('cancel') || command.includes('close entry')) {
                if (showRecordModal) {
                    speak('Closing entry');
                    setShowRecordModal(false);
                    resetRecording();
                }
            }
            else if (command.startsWith('save as') || command.startsWith('title entry') || command.startsWith('name entry')) {
                if (showRecordModal) {
                    const newTitle = command.replace('save as', '').replace('title entry', '').replace('name entry', '').trim();
                    if (newTitle) {
                        const formattedTitle = newTitle.charAt(0).toUpperCase() + newTitle.slice(1);
                        setTitle(formattedTitle);
                        speak(`Title set to ${formattedTitle}`);
                    }
                }
            }
            else if (command === 'save' || command.includes('save entry')) {
                if (showRecordModal && hasRecording) {
                    saveRecording();
                }
            }
        };

        window.addEventListener('voiceCommand', handleVoiceCommand);
        return () => {
            window.removeEventListener('voiceCommand', handleVoiceCommand);
            if (audioURL) URL.revokeObjectURL(audioURL);
        };
    }, [showRecordModal, isRecording, isPaused, speak, audioURL, recordingMood]);

    // Recording functions
    const requestMicrophonePermission = async (): Promise<MediaStream | null> => {
        setCheckingPermission(true);
        setPermissionDenied(false);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            setCheckingPermission(false);
            return stream;
        } catch (error: any) {
            setCheckingPermission(false);
            console.error('Microphone permission error:', error);

            if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
                setPermissionDenied(true);
                speak('Microphone access denied');
                toast.error('Microphone access denied');
            } else if (error.name === 'NotFoundError') {
                speak('No microphone found');
                toast.error('No microphone found: ' + error.message);
            } else {
                speak('Unable to access microphone: ' + error.name);
                toast.error('Unable to access microphone: ' + error.name + ' - ' + error.message);
            }
            return null;
        }
    };

    const startRecording = async () => {
        if (isRecording) {
            speak('Already recording');
            return;
        }

        if (!recordingMoodRef.current) {
            speak('Please select how you are feeling first');
            return;
        }

        const stream = await requestMicrophonePermission();
        if (!stream) return;

        try {
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];
            recordingTimeRef.current = 0;
            setRecordingTime(0);

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                audioBlobRef.current = audioBlob;
                const url = URL.createObjectURL(audioBlob);
                setAudioURL(url);
                setHasRecording(true);
                stream.getTracks().forEach(track => track.stop());

                // Auto Save logic removed here to allow preview/title editing. 
                // User must manually save or discard.
                speak('Recording finished. You can add a title or save now.');
            };

            mediaRecorder.start();
            setIsRecording(true);
            setIsPaused(false);
            setPermissionDenied(false);

            timerRef.current = setInterval(() => {
                setRecordingTime((prev) => {
                    recordingTimeRef.current = prev + 1;
                    return prev + 1;
                });
            }, 1000);

            speak('Recording started');
            toast.success('Recording started');
        } catch (error: any) {
            console.error('Error starting recording:', error);
            speak('Failed to start recording');
            toast.error('Failed to start recording');
            stream.getTracks().forEach(track => track.stop());
        }
    };

    const pauseRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            if (isPaused) {
                mediaRecorderRef.current.resume();
                timerRef.current = setInterval(() => {
                    setRecordingTime((prev) => {
                        recordingTimeRef.current = prev + 1;
                        return prev + 1;
                    });
                }, 1000);
                speak('Recording resumed');
            } else {
                mediaRecorderRef.current.pause();
                if (timerRef.current) clearInterval(timerRef.current);
                speak('Recording paused');
            }
            setIsPaused(!isPaused);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            setIsPaused(false);
            if (timerRef.current) clearInterval(timerRef.current);
            speak('Recording stopped');
        }
    };

    const togglePlayback = () => {
        if (!audioRef.current && audioURL) {
            audioRef.current = new Audio(audioURL);
            audioRef.current.onended = () => setIsPlaying(false);
        }

        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.pause();
                speak('Playback paused');
            } else {
                audioRef.current.play();
                speak('Playing recording');
            }
            setIsPlaying(!isPlaying);
        }
    };

    const saveRecording = async () => {
        if (!audioBlobRef.current) {
            toast.error('No recording to save');
            return;
        }

        const entry: JournalEntry = {
            id: Date.now().toString(),
            date: new Date(),
            mood: recordingMood || 'neutral',
            audioBlob: audioBlobRef.current,
            duration: recordingTime,
            title: title || undefined,
        };

        try {
            await saveEntry(entry);
            speak('Entry saved successfully');
            toast.success('Entry saved successfully!');
            resetRecording();
            setShowRecordModal(false);
            onEntrySaved();
        } catch (error) {
            console.error('Error saving entry:', error);
            speak('Failed to save entry');
            toast.error('Failed to save entry');
        }
    };

    const resetRecording = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
        if (audioURL) URL.revokeObjectURL(audioURL);
        setAudioURL(null);
        setHasRecording(false);
        setRecordingTime(0);
        setIsPlaying(false);
        setTitle('');
        setRecordingMood(null);
        audioBlobRef.current = null;
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <>
            <button
                onClick={() => setShowRecordModal(true)}
                aria-label="Record new entry"
                className="fixed bottom-24 right-5 w-14 h-14 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-xl shadow-red-500/30 flex items-center justify-center transition-transform hover:scale-105 active:scale-95 z-50"
            >
                <Plus className="w-7 h-7" />
            </button>

            {showRecordModal && (
                <div
                    className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200"
                    role="dialog"
                    aria-modal="true"
                >
                    <div className="w-full max-w-md bg-white dark:bg-[#121212] sm:rounded-3xl rounded-t-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-gray-200 dark:border-white/10">
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-white/5 flex items-center justify-between bg-white/50 dark:bg-white/5 backdrop-blur-md sticky top-0 z-10">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">New Entry</h2>
                            <button onClick={() => { setShowRecordModal(false); resetRecording(); }} className="p-2 -mr-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
                            {permissionDenied && (
                                <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 flex items-start gap-3">
                                    <div className="p-2 bg-red-100 dark:bg-red-900/40 rounded-lg text-red-600 dark:text-red-400">
                                        <Lock className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-sm font-semibold text-red-900 dark:text-red-200 mb-1">Microphone Access Needed</h3>
                                        <button onClick={requestMicrophonePermission} disabled={checkingPermission} className="text-xs font-medium bg-red-500 text-white px-3 py-1.5 rounded-lg mt-2">
                                            {checkingPermission ? 'Checking...' : 'Enable Microphone'}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {!recordingMood ? (
                                <div className="py-2">
                                    <p className="text-center text-sm font-medium text-gray-500 mb-6">How are you feeling right now?</p>
                                    <div className="grid grid-cols-4 gap-3">
                                        {moodOptions.map(({ mood, icon: Icon, label }) => (
                                            <button
                                                key={mood}
                                                onClick={() => setRecordingMood(mood)}
                                                className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-gray-50 dark:bg-white/5 border border-transparent hover:border-gray-200 dark:hover:border-white/10 hover:bg-white dark:hover:bg-white/10 shadow-sm hover:shadow-md transition-all active:scale-95"
                                            >
                                                <Icon className={`w-8 h-8 ${moodColors[mood].split(' ')[0]}`} />
                                                <span className="text-[10px] font-medium text-gray-600 dark:text-gray-400">{label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="animate-in slide-in-from-bottom-4 duration-300 space-y-6">
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-3 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5">
                                            <div className="flex items-center gap-3">
                                                {(() => {
                                                    const m = moodOptions.find(o => o.mood === recordingMood);
                                                    const Icon = m?.icon || Minus;
                                                    return <Icon className={`w-8 h-8 ${moodColors[recordingMood].split(' ')[0]}`} />
                                                })()}
                                                <div>
                                                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Mood</p>
                                                    <p className="text-sm font-bold text-gray-900 dark:text-white capitalize">{recordingMood}</p>
                                                </div>
                                            </div>
                                            <button onClick={() => setRecordingMood(null)} className="text-xs font-medium text-red-500 px-3 py-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">Change</button>
                                        </div>

                                        {hasRecording && (
                                            <div className="mb-6">
                                                <label htmlFor="entry-title" className="block text-base font-semibold text-gray-700 dark:text-gray-300 mb-3">
                                                    Entry Title (Optional)
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        id="entry-title"
                                                        type="text"
                                                        value={title}
                                                        onChange={(e) => setTitle(e.target.value)}
                                                        placeholder="Type or say a title..."
                                                        className="w-full pl-4 pr-12 py-4 rounded-xl bg-gray-50 dark:bg-black/30 border-2 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-4 focus:ring-red-500/20 text-base"
                                                    />
                                                    <button
                                                        onClick={() => {
                                                            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
                                                            if (!SpeechRecognition) {
                                                                toast.error('Dictation not supported');
                                                                return;
                                                            }

                                                            if (isListening) stopListening();

                                                            const recognition = new SpeechRecognition();
                                                            recognition.lang = 'en-US';
                                                            recognition.interimResults = false;
                                                            recognition.maxAlternatives = 1;

                                                            recognition.onstart = () => setIsDictatingTitle(true);

                                                            recognition.onresult = (event: any) => {
                                                                const transcript = event.results[0][0].transcript;
                                                                const formattedTitle = transcript.charAt(0).toUpperCase() + transcript.slice(1);
                                                                setTitle(formattedTitle);
                                                            };

                                                            recognition.onerror = (event: any) => {
                                                                console.error('Dictation error:', event.error);
                                                                setIsDictatingTitle(false);
                                                                toast.error('Could not hear you. Try again.');
                                                            };

                                                            recognition.onend = () => {
                                                                setIsDictatingTitle(false);
                                                            };

                                                            recognition.start();
                                                        }}
                                                        className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-colors ${isDictatingTitle
                                                            ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 animate-pulse'
                                                            : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5'
                                                            }`}
                                                        title="Dictate title"
                                                    >
                                                        <Mic className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col items-center justify-center py-6 min-h-[200px] relative">
                                        <div className="text-5xl font-mono font-bold text-gray-900 dark:text-white tracking-widest mb-2 font-numeric">
                                            {formatTime(recordingTime)}
                                        </div>
                                        <div className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-8">
                                            {isRecording ? (isPaused ? 'Paused' : 'Recording') : (hasRecording ? 'Recorded' : 'Ready')}
                                        </div>

                                        {isRecording && !isPaused && (
                                            <div className="absolute inset-x-0 bottom-0 h-32 flex items-center justify-center gap-1 opacity-20 pointer-events-none">
                                                {[...Array(30)].map((_, i) => (
                                                    <div key={i} className="w-1 bg-red-500 rounded-full animate-pulse" style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 0.05}s` }} />
                                                ))}
                                            </div>
                                        )}

                                        <div className="flex items-center gap-6 relative z-10">
                                            {!isRecording && !hasRecording && (
                                                <button onClick={startRecording} className="w-20 h-20 rounded-full bg-red-500 text-white shadow-xl shadow-red-500/40 flex items-center justify-center hover:scale-105 active:scale-95 transition-all">
                                                    <Mic className="w-8 h-8" />
                                                </button>
                                            )}

                                            {isRecording && (
                                                <>
                                                    <button onClick={pauseRecording} className="w-14 h-14 rounded-full bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white flex items-center justify-center hover:bg-gray-200 dark:hover:bg-white/20 transition-all">
                                                        {isPaused ? <Play className="w-6 h-6 ml-0.5" /> : <Pause className="w-6 h-6" />}
                                                    </button>
                                                    <button onClick={stopRecording} className="w-20 h-20 rounded-full bg-red-500 text-white shadow-xl shadow-red-500/40 flex items-center justify-center hover:scale-105 active:scale-95 transition-all">
                                                        <Square className="w-8 h-8 fill-current" />
                                                    </button>
                                                </>
                                            )}

                                            {hasRecording && !isRecording && (
                                                <>
                                                    <button onClick={resetRecording} className="w-12 h-12 rounded-full bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400 flex items-center justify-center hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                    <button onClick={togglePlayback} className="w-16 h-16 rounded-full bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-all">
                                                        {isPlaying ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-1" />}
                                                    </button>
                                                    <button onClick={saveRecording} className="w-12 h-12 rounded-full bg-green-500 text-white shadow-lg shadow-green-500/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-all">
                                                        <Save className="w-5 h-5" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
