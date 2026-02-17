import { useState, useEffect } from 'react';
import { Smile, Frown, Zap, Heart, Wind, AlertCircle, Sparkles, Minus, Search, Book } from 'lucide-react';
import { JournalEntry, Mood } from '../types/journal';
import { EntryCard } from './EntryCard';
import { useVoiceCommand } from './VoiceCommandProvider';

interface JournalScreenProps {
    entries: JournalEntry[];
    onRefresh: () => void;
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

export function JournalScreen({ entries, onRefresh }: JournalScreenProps) {
    const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [visibleCount, setVisibleCount] = useState(10);
    const { speak } = useVoiceCommand();

    useEffect(() => {
        setVisibleCount(10);
    }, [selectedMood, searchQuery]);

    // Voice Command integration for filtering
    useEffect(() => {
        const handleVoiceCommand = (event: any) => {
            const command = event.detail.toLowerCase();

            // Mood Selection
            const foundMood = moodOptions.find(m => command.includes(m.mood) || command.includes(m.label.toLowerCase()));
            if (foundMood) {
                setSelectedMood(foundMood.mood);
                speak(`Filtering by ${foundMood.label}`);
                return;
            }

            if (command.includes('clear filter') || command.includes('show all')) {
                setSelectedMood(null);
                setSearchQuery('');
                speak('Showing all entries');
            }
        };

        window.addEventListener('voiceCommand', handleVoiceCommand);
        return () => window.removeEventListener('voiceCommand', handleVoiceCommand);
    }, [speak]);

    const filteredEntries = entries.filter(entry => {
        const matchesMood = !selectedMood || entry.mood === selectedMood;
        const matchesSearch = !searchQuery ||
            entry.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            entry.mood.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesMood && matchesSearch;
    });

    const moodCounts = entries.reduce((acc, entry) => {
        acc[entry.mood] = (acc[entry.mood] || 0) + 1;
        return acc;
    }, {} as Record<Mood, number>);

    return (
        <div className="min-h-screen flex flex-col pb-24">
            <header className="sticky top-0 z-30 bg-white/80 dark:bg-[#0f0f0f]/90 backdrop-blur-xl border-b border-gray-200/50 dark:border-white/5 transition-all">
                <div className="px-4 py-3 flex items-center gap-3">
                    <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-xl text-red-500">
                        <Book className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg leading-none text-gray-900 dark:text-gray-100 tracking-tight">Your Journal</h1>
                        <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 leading-none mt-0.5">
                            {entries.length} memories collected
                        </p>
                    </div>
                </div>

                {/* Search & Filter Bar */}
                <div className="px-4 pb-3 space-y-3">
                    {/* Search Input */}
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-red-500 transition-colors" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search your thoughts..."
                            className="w-full h-10 pl-10 pr-4 bg-gray-100/50 dark:bg-white/5 border-transparent border focus:border-red-500/30 rounded-xl text-sm focus:bg-white dark:focus:bg-black/40 transition-all placeholder:text-gray-500 text-gray-900 dark:text-gray-100 outline-none"
                        />
                    </div>

                    {/* Mood Chips - Horizontal Scroll */}
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1 pt-1 hide-scrollbar">
                        <button
                            onClick={() => setSelectedMood(null)}
                            className={`flex-shrink-0 h-8 px-3.5 rounded-lg text-xs font-semibold transition-all border ${!selectedMood
                                ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-transparent shadow-md'
                                : 'bg-white dark:bg-white/5 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                                }`}
                        >
                            All Entries
                        </button>
                        {Object.entries(moodCounts).map(([mood, count]) => {
                            const isActive = selectedMood === mood;
                            const moodColorClass = moodColors[mood as Mood]?.split(' ')[2]?.replace('text-', 'bg-') || 'bg-gray-400';

                            return (
                                <button
                                    key={mood}
                                    onClick={() => setSelectedMood(mood as Mood)}
                                    className={`flex-shrink-0 h-8 px-3 rounded-lg text-xs font-medium transition-all border flex items-center gap-1.5 ${isActive
                                        ? 'bg-white dark:bg-white/10 text-gray-900 dark:text-white border-red-500/50 ring-1 ring-red-500/20'
                                        : 'bg-white dark:bg-white/5 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10'
                                        }`}
                                >
                                    <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-red-500' : 'bg-gray-400/50'} ${!isActive && moodColorClass}`} />
                                    <span className="capitalize">{mood}</span>
                                    <span className={`text-[10px] ml-0.5 px-1.5 py-0.5 rounded-md ${isActive ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' : 'bg-gray-100 dark:bg-white/5 text-gray-500'
                                        }`}>
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </header>

            <main className="flex-1 px-4 py-4 space-y-4" role="main">
                {filteredEntries.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center text-gray-500">
                        <p>No entries found matching your criteria.</p>
                    </div>
                ) : (
                    <>
                        <div className="grid gap-3">
                            {filteredEntries.slice(0, visibleCount).map((entry) => (
                                <EntryCard key={entry.id} entry={entry} onDelete={onRefresh} onUpdate={onRefresh} />
                            ))}
                        </div>

                        {filteredEntries.length > visibleCount && (
                            <button
                                onClick={() => setVisibleCount(prev => prev + 10)}
                                className="w-full py-3 text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 uppercase tracking-widest transition-colors"
                            >
                                Load More
                            </button>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
