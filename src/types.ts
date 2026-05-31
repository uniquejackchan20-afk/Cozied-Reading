export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  genre: string;
  progress: number; // percentage (0 - 100)
  totalPages: number;
  currentPage: number;
  lastRead: string;
  description: string;
  tags: string[];
  pages: string[]; // actual textual pages that the user can flip through
  illustrationUrl?: string; // a high-quality illustration shown within the chapter content
  illustrationPageOffset?: number; // on which page do we render the illustration (e.g. 0-based page index)
}

export interface ReaderSettings {
  fontSize: number; // in pixels, e.g. 14, 16, 18, 20, 24, 28
  theme: 'default' | 'sepia' | 'dark';
  brightness: number; // percentage, e.g. 50 - 100
  lineHeight: number; // multiplier, e.g. 1.4, 1.8, 2.2
}

export interface Bookmark {
  id: string;
  bookId: string;
  pageIndex: number;
  snippet: string;
  timestamp: string;
}

export interface ReadingStats {
  todaySeconds: number;
  totalSeconds: number;
  streakDays: number;
  booksInShelf: number;
}
