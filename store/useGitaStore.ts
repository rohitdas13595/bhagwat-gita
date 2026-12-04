import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface Bookmark {
  chapterId: number;
  verseId: number;
}

export interface HistoryEntry extends Bookmark {
  visitedAt: number;
}

const MAX_HISTORY = 50;

interface GitaState {
  bookmarks: Bookmark[];
  progress: Bookmark | null;
  history: HistoryEntry[];
  addBookmark: (chapterId: number, verseId: number) => void;
  removeBookmark: (chapterId: number, verseId: number) => void;
  isBookmarked: (chapterId: number, verseId: number) => boolean;
  setProgress: (chapterId: number, verseId: number) => void;
  clearProgress: () => void;
  clearHistory: () => void;
  clearBookmarks: () => void;
}

export const useGitaStore = create<GitaState>()(
  persist(
    (set, get) => ({
      bookmarks: [],
      progress: null,
      history: [],
      addBookmark: (chapterId, verseId) =>
        set((state) => ({
          bookmarks: [...state.bookmarks, { chapterId, verseId }],
        })),
      removeBookmark: (chapterId, verseId) =>
        set((state) => ({
          bookmarks: state.bookmarks.filter(
            (b) => !(b.chapterId === chapterId && b.verseId === verseId),
          ),
        })),
      isBookmarked: (chapterId, verseId) => {
        return get().bookmarks.some(
          (b) => b.chapterId === chapterId && b.verseId === verseId,
        );
      },
      setProgress: (chapterId, verseId) =>
        set((state) => {
          const visitedAt = Date.now();
          const withoutCurrent = state.history.filter(
            (entry) =>
              !(
                entry.chapterId === chapterId && entry.verseId === verseId
              ),
          );
          return {
            progress: { chapterId, verseId },
            history: [
              { chapterId, verseId, visitedAt },
              ...withoutCurrent,
            ].slice(0, MAX_HISTORY),
          };
        }),
      clearProgress: () => set({ progress: null }),
      clearHistory: () => set({ history: [] }),
      clearBookmarks: () => set({ bookmarks: [] }),
    }),
    {
      name: "gita-storage",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
