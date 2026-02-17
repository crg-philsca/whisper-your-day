import { JournalEntry } from '../types/journal';

const DB_NAME = 'WhisperYourDayDB';
const DB_VERSION = 1;
const STORE_NAME = 'journalEntries';

let db: IDBDatabase | null = null;

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('date', 'date', { unique: false });
        store.createIndex('mood', 'mood', { unique: false });
      }
    };
  });
};

export const saveEntry = async (entry: JournalEntry): Promise<void> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    // Convert Date to timestamp for storage
    const entryToSave = {
      ...entry,
      date: entry.date.getTime()
    };

    const request = store.add(entryToSave);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getEntries = async (): Promise<JournalEntry[]> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const entries = request.result.map((entry: any) => ({
        ...entry,
        date: new Date(entry.date)
      }));
      // Sort by date, newest first
      entries.sort((a, b) => b.date.getTime() - a.date.getTime());
      resolve(entries);
    };
    request.onerror = () => reject(request.error);
  });
};

export const deleteEntry = async (id: string): Promise<void> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getEntriesByMood = async (mood: string): Promise<JournalEntry[]> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('mood');
    const request = index.getAll(mood);

    request.onsuccess = () => {
      const entries = request.result.map((entry: any) => ({
        ...entry,
        date: new Date(entry.date)
      }));
      entries.sort((a, b) => b.date.getTime() - a.date.getTime());
      resolve(entries);
    };
    request.onerror = () => reject(request.error);
  });
};

export const updateEntry = async (entry: JournalEntry): Promise<void> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    // Convert Date to timestamp for storage
    const entryToSave = {
      ...entry,
      date: entry.date.getTime()
    };

    // put() updates if key exists, adds if not
    const request = store.put(entryToSave);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};
