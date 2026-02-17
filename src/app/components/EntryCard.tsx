import { useState, useRef } from 'react';
import { Play, Pause, Trash2, Smile, Frown, Zap, Heart, Wind, AlertCircle, Sparkles, Minus, Edit2, Save, X } from 'lucide-react';
import { JournalEntry, Mood } from '../types/journal';
import { deleteEntry, updateEntry } from '../utils/db';
import { toast } from 'sonner';

interface EntryCardProps {
  entry: JournalEntry;
  onDelete: () => void;
  onUpdate: () => void;
}

const moodIcons: Record<Mood, any> = {
  happy: Smile,
  sad: Frown,
  stressed: Zap,
  calm: Wind,
  excited: Sparkles,
  anxious: AlertCircle,
  grateful: Heart,
  neutral: Minus,
};

const moodColors: Record<Mood, string> = {
  happy: 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/30',
  sad: 'text-blue-500 bg-blue-100 dark:bg-blue-900/30',
  stressed: 'text-red-500 bg-red-100 dark:bg-red-900/30',
  calm: 'text-green-500 bg-green-100 dark:bg-green-900/30',
  excited: 'text-orange-500 bg-orange-100 dark:bg-orange-900/30',
  anxious: 'text-purple-500 bg-purple-100 dark:bg-purple-900/30',
  grateful: 'text-pink-500 bg-pink-100 dark:bg-pink-900/30',
  neutral: 'text-gray-500 bg-gray-100 dark:bg-gray-800',
};

export function EntryCard({ entry, onDelete, onUpdate }: EntryCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(entry.title || '');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioURLRef = useRef<string | null>(null);

  const togglePlayback = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioRef.current) {
      audioURLRef.current = URL.createObjectURL(entry.audioBlob);
      audioRef.current = new Audio(audioURLRef.current);
      audioRef.current.ontimeupdate = () => {
        setCurrentTime(audioRef.current?.currentTime || 0);
      };
      audioRef.current.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
      };
    }

    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteEntry(entry.id);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (audioURLRef.current) {
        URL.revokeObjectURL(audioURLRef.current);
      }
      toast.success('Entry deleted');
      onDelete();
    } catch (error) {
      console.error('Error deleting entry:', error);
      toast.error('Failed to delete entry');
    }
  };

  const handleUpdate = async () => {
    if (!editedTitle.trim()) {
      toast.error('Title cannot be empty');
      return;
    }
    try {
      await updateEntry({ ...entry, title: editedTitle });
      setIsEditing(false);
      toast.success('Entry updated');
      onUpdate();
    } catch (error) {
      console.error('Error updating entry:', error);
      toast.error('Failed to update entry');
    }
  };

  const startEditing = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditedTitle(entry.title || '');
    setIsEditing(true);
  };

  const cancelEditing = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(false);
    setEditedTitle(entry.title || '');
  };

  const formatDate = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const MoodIcon = moodIcons[entry.mood];
  const progress = entry.duration > 0 ? (currentTime / entry.duration) * 100 : 0;

  return (
    <div className="relative group touch-manipulation">
      <div
        className={`bg-white dark:bg-white/5 backdrop-blur-sm rounded-2xl border border-gray-100 dark:border-white/10 p-4 transition-all active:scale-[0.99] ${isPlaying ? 'ring-2 ring-red-500/20 dark:ring-red-500/10' : 'hover:shadow-md'}`}
      >
        <div className="flex items-center gap-4">
          {/* Play/Pause Button - Prominent */}
          <button
            onClick={togglePlayback}
            className={`w-12 h-12 flex-shrink-0 rounded-full flex items-center justify-center transition-all ${isPlaying
              ? 'bg-red-500 text-white shadow-lg shadow-red-500/30'
              : 'bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-red-100 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400'
              }`}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {formatDate(entry.date)}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 font-mono">
                  {formatTime(entry.duration)}
                </span>
                <div className={`p-1 rounded-full ${moodColors[entry.mood]}`}>
                  <MoodIcon className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>

            {isEditing ? (
              <div className="flex items-center gap-2 mb-1" onClick={e => e.stopPropagation()}>
                <input
                  type="text"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  className="flex-1 min-w-0 bg-gray-100 dark:bg-white/10 border border-transparent focus:border-red-500/50 rounded-lg px-2 py-1 text-base font-semibold text-gray-900 dark:text-gray-100 focus:outline-none"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleUpdate();
                    if (e.key === 'Escape') cancelEditing(e as any);
                  }}
                />
              </div>
            ) : (
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 truncate pr-2">
                {entry.title || "Untitled Entry"}
              </h3>
            )}

            {/* Progress Bar (Visual only when playing) */}
            <div className="mt-2 h-1 w-full bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-red-500 rounded-full transition-all duration-300 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Actions */}
          {isEditing ? (
            <div className="flex items-center gap-1 -mr-2">
              <button
                onClick={(e) => { e.stopPropagation(); handleUpdate(); }}
                className="p-2 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                aria-label="Save"
              >
                <Save className="w-4 h-4" />
              </button>
              <button
                onClick={cancelEditing}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors"
                aria-label="Cancel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1 -mr-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
              <button
                onClick={startEditing}
                className="p-2 text-gray-400 hover:text-blue-500 transition-colors"
                aria-label="Edit"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setShowDeleteConfirm(true); }}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                aria-label="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal - Integrated */}
      {showDeleteConfirm && (
        <div className="absolute inset-0 z-10 bg-white/95 dark:bg-[#1a1010]/95 backdrop-blur-sm rounded-2xl flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="text-center w-full">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-3">Delete this entry?</p>
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-3 py-1.5 text-xs font-medium bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-white/20"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-3 py-1.5 text-xs font-medium bg-red-500 text-white rounded-lg hover:bg-red-600 shadow-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}