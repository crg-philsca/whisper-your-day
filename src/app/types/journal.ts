export type Mood = 'happy' | 'sad' | 'stressed' | 'calm' | 'excited' | 'anxious' | 'grateful' | 'neutral';

export interface JournalEntry {
  id: string;
  date: Date;
  mood: Mood;
  audioBlob: Blob;
  duration: number;
  title?: string;
}
