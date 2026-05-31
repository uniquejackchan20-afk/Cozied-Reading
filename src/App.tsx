import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Bell,
  Heart,
  BookOpen,
  Compass,
  Bookmark,
  User,
  ChevronLeft,
  ChevronRight,
  Settings,
  Edit3,
  Calendar,
  Star,
  Trophy,
  Flame,
  Clock,
  X,
  Type,
  BookOpenCheck,
  ChevronDown,
  Moon,
  Sun,
  Coffee,
  Trees,
  Compass as CompassIcon,
  HelpCircle,
  ArrowUp
} from 'lucide-react';

import { Book, ReaderSettings, Bookmark as BookmarkType, ReadingStats } from './types';
import { INITIAL_BOOKS } from './booksData';
import ReaderSettingsPanel from './components/ReaderSettingsPanel';
import ReaderNotesPanel from './components/ReaderNotesPanel';
import StatsDashboard from './components/StatsDashboard';

export default function App() {
  // 1. App Navigation and View States
  const [activeView, setActiveView] = useState<'explore' | 'library' | 'shelf' | 'profile'>('explore');
  const [activeBookId, setActiveBookId] = useState<string | null>(null);

  // 2. Books Database with localStorage Persistence
  const [books, setBooks] = useState<Book[]>(() => {
    const saved = localStorage.getItem('cozy_reading_books');
    return saved ? JSON.parse(saved) : INITIAL_BOOKS;
  });

  // 3. User Bookmarks & Personal Notes
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>(() => {
    const saved = localStorage.getItem('cozy_reading_bookmarks');
    return saved ? JSON.parse(saved) : [
      {
        id: 'initial-note-1',
        bookId: 'soul-soup',
        pageIndex: 11,
        snippet: '在墨香書室的林間角落，深吸一口氣，確實能感受到肩膀的放鬆。好愛這段靜心提示！',
        timestamp: '2026/05/31 09:44'
      }
    ];
  });

  // 4. Reading Stats
  const [stats, setStats] = useState<ReadingStats>(() => {
    const saved = localStorage.getItem('cozy_reading_stats');
    return saved ? JSON.parse(saved) : {
      todaySeconds: 1500, // 25:00 in seconds
      totalSeconds: 32400, // 9 hours
      streakDays: 5,
      booksInShelf: INITIAL_BOOKS.length
    };
  });

  // 5. User Reader Customizer Setting State
  const [settings, setSettings] = useState<ReaderSettings>(() => {
    const saved = localStorage.getItem('cozy_reader_settings');
    return saved ? JSON.parse(saved) : {
      fontSize: 18,
      theme: 'default',
      brightness: 100,
      lineHeight: 1.8
    };
  });

  // 6. UI Drawers & Popups
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('全部');
  const [notificationMessage, setNotificationMessage] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  // 7. Reading Session Stopwatch (seconds spent in current screen)
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [focusedParagraphIdx, setFocusedParagraphIdx] = useState<number>(0);

  // Sync state to localStorage on modification
  useEffect(() => {
    localStorage.setItem('cozy_reading_books', JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem('cozy_reading_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('cozy_reader_settings', JSON.stringify(settings));
    // Apply brightness filter to body
    document.body.style.filter = `brightness(${settings.brightness}%)`;
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('cozy_reading_stats', JSON.stringify(stats));
  }, [stats]);

  // Keep background session stopwatch ticking when inside reader
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (activeBookId) {
      interval = setInterval(() => {
        setSessionSeconds((prev) => {
          const next = prev + 1;
          // Every 10 seconds, sync back to general stats
          if (next % 10 === 0) {
            setStats(s => ({
              ...s,
              todaySeconds: s.todaySeconds + 10,
              totalSeconds: s.totalSeconds + 10
            }));
          }
          return next;
        });
      }, 1000);
    } else {
      setSessionSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeBookId]);

  // Handle scrolling to visually fade/transform sub nav inside the reader
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Format stopwatch readout
  const formatSessionTime = (totalSecs: number): string => {
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Switch to specific book in Reading Mode
  const launchBookReader = (bookId: string, paragraphIdx?: number) => {
    setActiveBookId(bookId);
    const b = books.find((x) => x.id === bookId);
    if (b) {
      const targetIdx = paragraphIdx !== undefined ? paragraphIdx : Math.max(0, b.currentPage - 1);
      setFocusedParagraphIdx(targetIdx);
      setTimeout(() => {
        const el = document.getElementById(`paragraph-${targetIdx}`);
        if (el) {
          el.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const closeBookReader = () => {
    setActiveBookId(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const activeBook = books.find((b) => b.id === activeBookId);

  // Scroll to previous read paragraph on open
  useEffect(() => {
    if (activeBookId && activeBook) {
      const timer = setTimeout(() => {
        const lastReadIdx = activeBook.currentPage - 1;
        setFocusedParagraphIdx(lastReadIdx);
        const el = document.getElementById(`paragraph-${lastReadIdx}`);
        if (el) {
          el.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [activeBookId]);

  // Synchronize scrolling with progress and active paragraph
  useEffect(() => {
    if (!activeBookId || !activeBook) return;

    const handleReaderScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const documentHeight = document.documentElement.scrollHeight;
      const viewportHeight = window.innerHeight;
      const totalScrollable = documentHeight - viewportHeight;

      if (totalScrollable <= 0) return;

      const percent = Math.min(100, Math.round((scrollTop / totalScrollable) * 100));
      const totalParas = activeBook.pages.length;
      const currentParaIdx = Math.max(0, Math.min(totalParas - 1, Math.floor((scrollTop / totalScrollable) * totalParas)));

      // Only update if there is a real progress difference or page update
      if (percent !== activeBook.progress || (currentParaIdx + 1) !== activeBook.currentPage) {
        setBooks(prevBooks =>
          prevBooks.map(b => {
            if (b.id !== activeBook.id) return b;
            const newProgress = Math.max(b.progress, percent);
            return {
              ...b,
              progress: newProgress,
              currentPage: currentParaIdx + 1,
              lastRead: newProgress === 100 ? '已讀完' : '剛才閱讀過'
            };
          })
        );
      }
    };

    window.addEventListener('scroll', handleReaderScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleReaderScroll);
    };
  }, [activeBookId, activeBook?.id, activeBook?.pages?.length, activeBook?.progress, activeBook?.currentPage]);

  // Navigation page flipping/jumping inside active book
  const setPage = (newPageIndex: number) => {
    if (!activeBook) return;
    const clampedIndex = Math.min(Math.max(newPageIndex, 0), activeBook.pages.length - 1);
    
    // Update progress percentage
    const newProgress = Math.round(((clampedIndex + 1) / activeBook.pages.length) * 100);

    setBooks(prevBooks =>
      prevBooks.map(b =>
        b.id === activeBook.id
          ? {
              ...b,
              currentPage: clampedIndex + 1,
              progress: newProgress,
              lastRead: clampedIndex + 1 === activeBook.pages.length ? '已讀完' : '剛才閱讀過'
            }
          : b
      )
    );
  };

  // Add a notebook custom thought / bookmark page marker
  const handleAddNewNote = (noteText: string) => {
    if (!activeBook) return;
    const currentIdx = focusedParagraphIdx;
    const newNote: BookmarkType = {
      id: `note-${Date.now()}`,
      bookId: activeBook.id,
      pageIndex: currentIdx,
      snippet: noteText,
      timestamp: new Date().toLocaleString('zh-TW', { hour12: false }).substring(0, 16)
    };

    setBookmarks(prev => [newNote, ...prev]);
    triggerNotification('✓ 筆記與書籤已成功儲存入書架');
  };

  // Handle bookmark deletion
  const handleDeleteNote = (noteId: string) => {
    setBookmarks(prev => prev.filter(b => b.id !== noteId));
    triggerNotification('✓ 已移除筆記項目');
  };

  // Show a cute toast notice
  const triggerNotification = (text: string) => {
    setNotificationMessage(text);
    setTimeout(() => {
      setNotificationMessage(null);
    }, 3000);
  };

  // Filter books list on search query and active tab categories
  const filteredBooks = books.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.genre.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeCategory === '全部') return matchesSearch;
    return matchesSearch && b.genre === activeCategory;
  });

  // Calculate stats values
  const totalMinutesRead = Math.round((stats.todaySeconds + stats.totalSeconds) / 60);

  // Badge list details based on actions or book reads
  const badges = [
    { id: 'early-reader', name: '晨曦書虫', desc: '朝晨陽光灑落時閱讀', icon: Coffee, unlocked: true },
    { id: 'soup-lover', name: '深夜行者', desc: '閱讀《深夜的心靈雞湯》經典頁', icon: Moon, unlocked: books.find(b => b.id === 'soul-soup')?.progress! > 0 },
    { id: 'lost-forest-explorer', name: '森林之友', desc: '探索《遺落的森林之歌》太古篇章', icon: Trees, unlocked: books.find(b => b.id === 'lost-forest')?.progress! > 0 },
    { id: 'time-traveler', name: '時空漫步者', desc: '開啟《時空圖書館》多維晶圓', icon: CompassIcon, unlocked: books.find(b => b.id === 'time-library')?.progress! > 0 },
    { id: 'writer-soul', name: '筆記達人', desc: '寫下超過 2 條心靈思想筆記', icon: Edit3, unlocked: bookmarks.length >= 2 }
  ];

  return (
    <div className={`min-h-screen bg-[#fcf9f4] dark:bg-[#171715] text-[#1c1c19] dark:text-[#ebe8e3] font-sans transition-colors duration-500 parchment-texture`}>
      <AnimatePresence>
        {/* Floating Notification Toast */}
        {notificationMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 bg-[#3d6751] text-[#bfedd1] px-5 py-3 rounded-full text-xs font-sans font-bold shadow-lg flex items-center gap-2 border border-[#bfedd1]/20"
          >
            <BookOpenCheck className="w-4 h-4" />
            {notificationMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* RENDER DYNAMIC FULLSCREEN READING MODE */}
      {activeBookId && activeBook ? (
        <div
          id="reader-view-overlay"
          className={`min-h-screen transition-all duration-300 ${
            settings.theme === 'sepia'
              ? 'reading-theme-sepia'
              : settings.theme === 'dark'
              ? 'reading-theme-dark dark'
              : 'reading-theme-default'
          }`}
        >
          {/* Top Timer Bar (Mock Header from Spec Screen 1) */}
          <div className="fixed top-0 left-0 w-full z-40 bg-white/10 dark:bg-black/10 backdrop-blur-md border-b border-[#dbc1bc]/10 py-3 md:py-4 px-6 md:px-12">
            <div className="max-w-[800px] mx-auto flex justify-between items-center text-inherit">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-[#9a4337] dark:text-[#ffb4a8] animate-pulse" />
                <div className="flex flex-col md:flex-row md:items-baseline md:gap-2">
                  <span className="text-[10px] md:text-xs font-semibold opacity-70 tracking-wider">
                    本次閱讀
                  </span>
                  <span className="text-lg md:text-xl font-bold font-mono text-[#9a4337] dark:text-[#ffb4a8]">
                    {formatSessionTime(sessionSeconds)}
                  </span>
                </div>
              </div>

              {/* Progress Tracker Slider */}
              <div className="flex items-center gap-3 flex-1 max-w-[160px] md:max-w-[240px] ml-auto">
                <div className="h-2 flex-grow bg-gray-300/30 dark:bg-gray-800/30 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#9a4337] dark:bg-[#ffb4a8] rounded-full transition-all duration-500"
                    style={{ width: `${activeBook.progress}%` }}
                  />
                </div>
                <span className="text-xs font-bold font-mono opacity-80">
                  {activeBook.progress}%
                </span>
              </div>
            </div>
          </div>

          {/* Secondary Title Control Bar */}
          <header
            className={`fixed top-[52px] md:top-[64px] left-0 w-full z-30 transition-all duration-300 py-4 px-6 md:px-12 border-b border-[#dbc1bc]/10 ${
              isScrolled
                ? 'bg-transparent shadow-sm'
                : 'bg-white/5 dark:bg-black/5 backdrop-blur-xs'
            }`}
          >
            <div className="max-w-[800px] mx-auto flex justify-between items-center text-inherit">
              <div className="flex items-center gap-3">
                <button
                  id="reader-back-btn"
                  onClick={closeBookReader}
                  className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                  title="返回主頁"
                >
                  <ChevronLeft className="w-5 h-5 text-[#9a4337] dark:text-[#ffb4a8]" />
                </button>
                <h1 className="text-sm md:text-base font-serif font-bold text-[#9a4337] dark:text-[#ffb4a8] truncate max-w-[180px] md:max-w-[320px]">
                  {activeBook.title}
                </h1>
              </div>

              {/* Preferences Setting toggler */}
              <div className="flex items-center gap-2">
                <button
                  id="open-settings-btn"
                  onClick={() => setIsSettingsOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-all text-xs font-semibold"
                >
                  <Settings className="w-4 h-4" />
                  <span className="hidden sm:inline">偏好設置</span>
                </button>
                <button
                  id="open-notes-btn"
                  onClick={() => setIsNotesOpen(true)}
                  className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-inherit"
                  title="筆記與書籤"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          {/* Primary Reading Canvas text section */}
          <main className="max-w-[800px] mx-auto px-6 md:px-12 pt-[140px] md:pt-[170px] pb-[130px]">
            <article className="transition-all duration-500">
              <header className="mb-10 text-center">
                <p className="font-sans text-xs font-bold text-[#9a4337] dark:text-[#ffb4a8] tracking-[0.2em] mb-3 uppercase">
                  全書章節與段落
                </p>
                <h2 className="font-serif text-2xl md:text-3xl text-inherit font-bold mb-4">
                  {activeBook.title}
                </h2>
                <div className="w-12 h-1 bg-[#e67e6e] dark:bg-[#bd9090] mx-auto rounded-full" />
              </header>

              {/* Dynamic Font Sizes and Line Height */}
              <div
                id="reading-text-block"
                style={{
                  fontSize: `${settings.fontSize}px`,
                  lineHeight: settings.lineHeight
                }}
                className="font-serif text-justify whitespace-pre-wrap space-y-8 transition-all duration-300 leading-relaxed text-inherit"
              >
                {activeBook.pages.map((paragraphText, idx) => {
                  const isIllustration = paragraphText.startsWith('（插圖頁）') || 
                                         paragraphText.startsWith('（精美插畫）') ||
                                         (activeBook.illustrationPageOffset === idx);

                  return (
                    <div
                      key={idx}
                      id={`paragraph-${idx}`}
                      onClick={() => setFocusedParagraphIdx(idx)}
                      className={`relative group p-3 rounded-xl transition-all duration-300 ${
                        focusedParagraphIdx === idx
                          ? 'bg-[#dbc1bc]/8 dark:bg-[#bfbbb5]/8 border-l-3 border-[#9a4337] dark:border-[#ffb4a8]'
                          : 'border-l-3 border-transparent hover:bg-black/2 dark:hover:bg-white/2'
                      }`}
                    >
                      {isIllustration ? (
                        <div className="space-y-6">
                          <p className="italic opacity-90 text-sm border-l-2 border-[#dbc1bc] pl-3 py-1 font-serif">
                            {paragraphText}
                          </p>
                          {activeBook.illustrationUrl && (
                            <div className="my-8 rounded-2xl overflow-hidden shadow-lg border border-[#dbc1bc]/20">
                              <img
                                src={activeBook.illustrationUrl}
                                alt="Book visual artwork"
                                referrerPolicy="no-referrer"
                                className="w-full h-[320px] md:h-[420px] object-cover"
                              />
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="relative">
                          <p className="leading-relaxed indent-8">
                            {paragraphText}
                          </p>
                          {/* Floating interactive Note indicator for desktop hover */}
                          <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setFocusedParagraphIdx(idx);
                                setIsNotesOpen(true);
                              }}
                              className="px-2.5 py-1 text-[10px] font-sans font-bold text-white bg-[#9a4337] rounded-full shadow-xs flex items-center gap-1 hover:bg-[#b05244] transition-all"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>記筆記</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>
          </main>

          {/* Floating Navigation Page Bottom Panel */}
          <div className="fixed bottom-0 left-0 w-full z-40 bg-white/10 dark:bg-black/10 backdrop-blur-md border-t border-[#dbc1bc]/10 py-5 px-6 md:px-12">
            <div className="max-w-[800px] mx-auto flex items-center justify-between gap-6 md:gap-12 text-inherit">
              <button
                id="scroll-to-top-btn"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="p-3 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-all text-inherit"
                title="回到頂部"
              >
                <ArrowUp className="w-5 h-5" />
              </button>

              <div className="flex-grow">
                <div className="flex justify-between items-center mb-1 text-[10px] md:text-sm font-semibold opacity-80">
                  <span>{activeBook.progress}% 已閱讀</span>
                  <span>
                    目前段落 {activeBook.currentPage} / 共 {activeBook.pages.length} 段
                  </span>
                </div>
                <div className="h-1.5 w-full bg-gray-300/30 dark:bg-gray-800/30 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#3d6751] dark:bg-[#bfedd1] rounded-full transition-all duration-500"
                    style={{ width: `${activeBook.progress}%` }}
                  />
                </div>
              </div>

              <button
                id="open-bottom-notes-btn"
                onClick={() => setIsNotesOpen(true)}
                className="p-3 rounded-full bg-[#3d6751] dark:bg-[#43755b] hover:brightness-105 transition-all text-white"
                title="展開筆記"
              >
                <Edit3 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Settings Side Pane Overlay */}
          <AnimatePresence>
            {isSettingsOpen && (
              <ReaderSettingsPanel
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                settings={settings}
                onChangeSettings={setSettings}
              />
            )}
          </AnimatePresence>

          {/* Notes Bookmarks Slid Panel Overlay */}
          <AnimatePresence>
            {isNotesOpen && (
              <ReaderNotesPanel
                isOpen={isNotesOpen}
                onClose={() => setIsNotesOpen(false)}
                book={activeBook}
                currentPageIndex={focusedParagraphIdx}
                bookmarks={bookmarks}
                onAddBookmark={handleAddNewNote}
                onDeleteBookmark={handleDeleteNote}
                onJumpToPage={(idx) => {
                  setFocusedParagraphIdx(idx);
                  setIsNotesOpen(false);
                  setTimeout(() => {
                    const el = document.getElementById(`paragraph-${idx}`);
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                  }, 80);
                }}
              />
            )}
          </AnimatePresence>
        </div>
      ) : (
        /* STANDARD WORKSPACE PORTAL VIEW */
        <div className="min-h-screen pb-28 md:pb-0">
          {/* Top Fixed Ribbon Layout Header (Explore Custom Top Header in Spec Screen 2) */}
          <nav className="bg-[#fcf9f4] dark:bg-[#1c1c19]/95 backdrop-blur-md shadow-xs flex justify-between items-center w-full px-6 md:px-12 py-4 max-w-7xl mx-auto sticky top-0 z-40 border-b border-[#dbc1bc]/10">
            <div className="font-serif text-2xl font-bold text-[#9a4337] dark:text-[#ffb4a8] tracking-tight">
              墨香書室
            </div>

            {/* Desktop Navigation Link Toggles */}
            <div className="hidden md:flex items-center gap-8">
              <button
                id="desktop-nav-explore"
                onClick={() => setActiveView('explore')}
                className={`font-semibold text-sm transition-colors duration-200 pb-1 ${
                  activeView === 'explore'
                    ? 'text-[#9a4337] dark:text-[#ffb4a8] border-b-2 border-[#9a4337]'
                    : 'text-on-surface-variant hover:text-[#9a4337]'
                }`}
              >
                探索書香
              </button>
              <button
                id="desktop-nav-library"
                onClick={() => {
                  setActiveView('library');
                  setActiveCategory('全部');
                }}
                className={`font-semibold text-sm transition-colors duration-200 pb-1 ${
                  activeView === 'library'
                    ? 'text-[#9a4337] dark:text-[#ffb4a8] border-b-2 border-[#9a4337]'
                    : 'text-on-surface-variant hover:text-[#9a4337]'
                }`}
              >
                山水書庫
              </button>
              <button
                id="desktop-nav-shelf"
                onClick={() => setActiveView('shelf')}
                className={`font-semibold text-sm transition-colors duration-200 pb-1 ${
                  activeView === 'shelf'
                    ? 'text-[#9a4337] dark:text-[#ffb4a8] border-b-2 border-[#9a4337]'
                    : 'text-on-surface-variant hover:text-[#9a4337]'
                }`}
              >
                個人書架
              </button>
              <button
                id="desktop-nav-profile"
                onClick={() => setActiveView('profile')}
                className={`font-semibold text-sm transition-colors duration-200 pb-1 ${
                  activeView === 'profile'
                    ? 'text-[#9a4337] dark:text-[#ffb4a8] border-b-2 border-[#9a4337]'
                    : 'text-on-surface-variant hover:text-[#9a4337]'
                }`}
              >
                心靈成就
              </button>
            </div>

            {/* Notification triggers, active query filtering input */}
            <div className="flex items-center gap-4">
              <div className="hidden md:flex bg-[#f6f3ee] dark:bg-[#2c2b28] px-4 py-2 rounded-full items-center gap-2 border border-[#dbc1bc]/20">
                <Search className="w-4 h-4 text-on-surface-variant" />
                <input
                  type="text"
                  placeholder="搜尋喜愛的書..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none text-xs focus:ring-0 focus:outline-none w-36 lg:w-48 placeholder-gray-400 text-inherit"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="p-0.5">
                    <X className="w-3.5 h-3.5 opacity-50" />
                  </button>
                )}
              </div>

              {/* Notification Badge Clicker */}
              <button
                id="notif-btn"
                onClick={() => triggerNotification('☕ 暖心提醒：今天讀書時間充足，可以給自己倒一杯溫茶喔。')}
                className="relative p-2 rounded-full text-[#9a4337] dark:text-[#ffb4a8] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                title="通知中心"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-emerald-600 rounded-full ring-2 ring-white dark:ring-[#1c1c19]" />
              </button>

              {/* Profile headshot */}
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBGi91f1J6qE-O7cGagxaNgR1Ktv4D0Vjsep4E0t1bsDoiD8In6vipXSmVCRmqszMYb2SXtB3OLisf_sUIyiEhilC6S8TP4j6xXH3H-7dXcnWeT4V6SMcFnPobFs-B9MT1Qd1uuyMSNzC7GtP2X1iGBbmkkoG56Jg9PS964pPTVHzYxyS5Od2qQPY-Yf4U55m1cgi4oPljCeoMPksvXC1W7n92xQGkxrWGtNHrNZP4kHJEla0JSaehR4bCzLRsfcU3xdeIVJZFpSLQ"
                alt="Reader headshot"
                referrerPolicy="no-referrer"
                onClick={() => setActiveView('profile')}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-[#e67e6e] dark:ring-[#bd9090] cursor-pointer hover:scale-105 transition-all"
              />
            </div>
          </nav>

          {/* SEARCH HIGHLIGHT DROPDOWN (ONLY IF SEARCH QUERY IS PRESENT) */}
          {searchQuery && (
            <div className="max-w-7xl mx-auto px-6 md:px-12 mt-4">
              <div className="bg-[#f0ede9] dark:bg-[#2c2b28] p-4 rounded-xl border border-[#dbc1bc]/30 text-xs font-sans">
                <p className="font-bold text-[#9a4337] dark:text-[#ffb4a8] mb-2 flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5" />
                  搜尋結果：包含關鍵字 「{searchQuery}」 的書籍 ({filteredBooks.length})
                </p>
                {filteredBooks.length === 0 ? (
                  <p className="text-on-surface-variant italic py-2">找不到匹配的藏書。您可以試試搜尋「森林」或「雞湯」喔！</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {filteredBooks.map(b => (
                      <button
                        key={b.id}
                        onClick={() => {
                          launchBookReader(b.id);
                          setSearchQuery('');
                        }}
                        className="px-3 py-1.5 bg-white dark:bg-[#1c1c19] border border-[#dbc1bc]/20 rounded-full font-bold flex items-center gap-2 hover:bg-[#9a4337] hover:text-white dark:hover:bg-[#ffb4a8] dark:hover:text-black transition-all"
                      >
                        <BookOpen className="w-3 h-3" />
                        {b.title} <span className="opacity-70 font-normal">({b.author})</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PRIMARY WORKSPACE CONTENT ACCORDING TO USER'S VIEWS */}
          <main className="max-w-7xl mx-auto px-6 md:px-12 min-h-[50vh]">
            <AnimatePresence mode="wait">
              {/* --- VIEW 1: EXPLORE DASHBOARD DEFAULT --- */}
              {activeView === 'explore' && (
                <motion.div
                  key="explore"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Hero Showcase (mockup visual styling Screen 1) */}
                  <section className="py-12 md:py-16 flex flex-col md:flex-row items-center gap-10 md:gap-16">
                    <div className="flex-1 space-y-6 text-center md:text-left">
                      <h2 className="font-serif text-3xl md:text-5xl font-extrabold text-[#1c1c19] dark:text-white leading-tight">
                        歡迎回來，
                        <br />
                        今天想讀哪一本書？
                      </h2>
                      <p className="text-[#55423f] dark:text-[#bfbbb5] font-serif text-base leading-relaxed max-w-lg mx-auto md:mx-0">
                        在喧囂的世界中，為自己留一處書墨飄香的角落。這裡是您的專屬閱讀沙龍，讓每一個故事都成為溫暖的陪伴。
                      </p>

                      <div className="flex gap-4 justify-center md:justify-start pt-2">
                        <button
                          id="hero-read-btn"
                          onClick={() => launchBookReader('soul-soup')}
                          className="bg-[#9a4337] text-white px-8 py-3.5 rounded-full font-bold shadow-md hover:scale-103 transition-transform active:scale-97 text-xs sm:text-sm"
                        >
                          開始閱讀
                        </button>
                        <button
                          id="hero-browse-btn"
                          onClick={() => {
                            setActiveView('library');
                            setActiveCategory('全部');
                          }}
                          className="bg-[#bfedd1] text-[#254f3a] dark:bg-[#254f3a] dark:text-[#bfedd1] px-8 py-3.5 rounded-full font-bold hover:brightness-102 transition-colors text-xs sm:text-sm"
                        >
                          瀏覽書庫
                        </button>
                      </div>
                    </div>

                    {/* Cozy chair illustration visual frame */}
                    <div className="flex-1 w-full max-w-md">
                      <div className="aspect-[4/3] rounded-2xl overflow-hidden book-card-shadow relative border border-[#dbc1bc]/10">
                        <img
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDDp_uHDEYUP8J-ULk9R-JjdNkZ_qZYrVRBHdwR4xAnXL5tNsRPF8UwcJUh53iv6lXmVKZfTpxz78fjqGx94ToIKiOLFTU7oAFkPXZCcjQhEvOJ5UDmK5nf1jL5djzL53q3R1h-u6W-TlWTWNjxakZ1NcRi2XSfS0EXURz-Cnls1Hzo7c-3hF3gm3JQpJVM74Ijno5Jj3q7jSUxCswlwnNUC-XdWCU0uIwXta5C4-EOng32V3odOuUrxDFf7K2VPYh5Ph7Agy3fotk"
                          alt="Cozy reading room chair"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute bottom-4 right-4 bg-white/80 dark:bg-black/80 backdrop-blur-md py-2.5 px-4 rounded-xl flex items-center gap-2.5 border border-[#dbc1bc]/20 shadow-sm">
                          <Heart className="w-4 h-4 text-[#9a4337] fill-current" />
                          <span className="text-xs font-bold text-[#1c1c19] dark:text-white font-sans">
                            今日推薦：溫暖與陪伴
                          </span>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* 8. Functional Focus Timer & Achievements stats line */}
                  <StatsDashboard stats={stats} books={books} onSelectBook={launchBookReader} />

                  {/* "正在閱讀" (Reading Now) module section */}
                  <section className="py-8">
                    <div className="flex justify-between items-end mb-8">
                      <div>
                        <h3 className="font-serif text-xl md:text-2xl font-bold text-[#1c1c19] dark:text-[#ebe8e3]">
                          正在閱讀
                        </h3>
                        <p className="text-on-surface-variant text-xs mt-1">
                          保持每日閱讀的好習慣吧！
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveView('shelf')}
                        className="text-[#9a4337] dark:text-[#ffb4a8] font-bold text-xs flex items-center gap-1 hover:underline"
                      >
                        查看全部 <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Book Cover Progress Card 1: Soup */}
                      {books.map((b) => {
                        if (b.id !== 'soul-soup' && b.id !== 'dream-journey') return null;
                        return (
                          <div
                            key={b.id}
                            onClick={() => launchBookReader(b.id)}
                            className="bg-[#f6f3ee] dark:bg-[#2c2b28] p-5 rounded-2xl flex gap-5 items-center book-card-hover cursor-pointer border border-[#dbc1bc]/10"
                          >
                            <div className="w-20 sm:w-24 h-28 sm:h-36 flex-shrink-0 shadow-md rounded-lg overflow-hidden border border-[#dbc1bc]/20">
                              <img
                                src={b.coverUrl}
                                alt={b.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex-1 space-y-3 min-w-0">
                              <div className="flex justify-between items-start gap-2">
                                <div className="truncate">
                                  <h4 className="font-serif font-bold text-sm sm:text-base text-[#1c1c19] dark:text-white truncate">
                                    {b.title}
                                  </h4>
                                  <p className="text-xs text-[#55423f] dark:text-[#bfbbb5] mt-0.5 truncate">
                                    作者：{b.author}
                                  </p>
                                </div>
                                <span className="bg-[#bfedd1] text-[#254f3a] dark:bg-[#254f3a] dark:text-[#bfedd1] px-2 py-0.5 rounded-full text-[10px] font-bold">
                                  {b.genre}
                                </span>
                              </div>

                              <div className="space-y-1">
                                <div className="flex justify-between text-[10px] font-bold text-[#9a4337] dark:text-[#ffb4a8]">
                                  <span>閱讀進度</span>
                                  <span>{b.progress}%</span>
                                </div>
                                <div className="w-full h-2 bg-gray-300/30 dark:bg-gray-800/30 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-[#9a4337] rounded-full transition-all duration-500"
                                    style={{ width: `${b.progress}%` }}
                                  />
                                </div>
                              </div>
                              <p className="text-[10px] text-on-surface-variant italic truncate">
                                「{b.lastRead}」
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* "編輯精選" (Editor's Picks / Bento Panel) */}
                  <section className="py-8 mb-16">
                    <h3 className="font-serif text-xl md:text-2xl font-bold text-[#1c1c19] dark:text-[#ebe8e3] mb-8">
                      編輯精選
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                      {/* Grid Large Feature Bento Spot: Forest Song */}
                      <div
                        onClick={() => launchBookReader('lost-forest')}
                        className="col-span-1 sm:col-span-2 row-span-1 sm:row-span-2 bg-[#e67e6e]/10 dark:bg-[#bd9090]/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between book-card-hover cursor-pointer border border-[#dbc1bc]/20 relative overflow-hidden group min-h-[300px]"
                      >
                        <div className="z-10 space-y-2">
                          <span className="text-[#9a4337] dark:text-[#ffb4a8] font-bold text-xs tracking-widest uppercase">
                            本週主打
                          </span>
                          <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#1c1c19] dark:text-white mt-1">
                            遺落的森林之歌
                          </h4>
                          <p className="text-on-surface-variant font-serif text-xs leading-relaxed max-w-xs pt-1">
                            一場關於遺忘與尋找的冒險，編輯部一致推薦的年度之作。傾聽山水的聲音，與精靈共舞。
                          </p>
                          <div className="flex gap-2 pt-2">
                            <span className="px-3 py-1 bg-white dark:bg-[#1c1c19] border border-[#dbc1bc]/20 rounded-full text-[10px] font-bold text-[#55423f] dark:text-[#ebe8e3] shadow-2xs">
                              #治癒
                            </span>
                            <span className="px-3 py-1 bg-white dark:bg-[#1c1c19] border border-[#dbc1bc]/20 rounded-full text-[10px] font-bold text-[#55423f] dark:text-[#ebe8e3] shadow-2xs">
                              #冒險
                            </span>
                          </div>
                        </div>

                        {/* Floating visual cover image with rotation */}
                        <img
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuAEXF3htUIuViB9f3NHgZQu0RyygOTaDXnCE6IntDkQaF6nyBpOoCc717Z0UQxfRdOeFI0-SDOL_Fqo285-ZMzx5xB2mv2fD9ge2wDAymLGH4TbOI7cTAcynKBt-ZdHKOBgeHkxogAtTKQBgykLHK_69QrLAowIdXX8Ced0ovjdV_hI5U4Gat6uQAtGc3mqgOdsWJZIFtESr_7JqOx3HVBvV0GAVPckapK8o6SjxkarUEtXPSLfVLAU3oGC_fHyj8VriEXbj5PZ_Xc"
                          alt="Forest book"
                          referrerPolicy="no-referrer"
                          className="absolute -bottom-6 -right-6 w-44 sm:w-56 h-56 sm:h-64 object-cover rounded-xl rotate-12 shadow-2xl transition-transform duration-500 group-hover:rotate-6 group-hover:scale-105"
                        />
                      </div>

                      {/* Pick 1: Afternoon Coffee */}
                      <div
                        onClick={() => launchBookReader('cat-coffee')}
                        className="bg-[#f6f3ee] dark:bg-[#2c2b28] p-4 rounded-xl flex flex-col items-center text-center book-card-hover border border-[#dbc1bc]/10 cursor-pointer"
                      >
                        <div className="w-full aspect-[2/3] rounded-lg overflow-hidden mb-3 shadow-md border border-[#dbc1bc]/20">
                          <img
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDgUkhRVjH3sfzrwdw0XJwh4w_wYaoDfHdaZAm_wOK6eBUjlLpUqskAUDe_XkH0Jxx3ioGiFaTzB6BXOEzd-dfZnw0zRO2AhVamfEvbuiZsl5tDuHIddLjcW1SBMYAtF4ZCFl9xmVRbxC23XZ-SjtFiFxkc4ZO1-kR9PH4RTIGBbZaFjeZc9j7e8_S943KBU16RoN2EaVavh6TCgHpmtkbq8lwP4yBsRgBV01cttEaBCBFvDiN2ehhSFG7ZnCbw39xLvXHrqxxna9U"
                            alt="Afternoon cat coffee book"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <h5 className="font-serif font-bold text-xs sm:text-sm text-[#1c1c19] dark:text-white line-clamp-1">
                          午後的貓與咖啡
                        </h5>
                        <p className="text-[10px] text-[#88726e] mt-1 font-sans">佐藤 健一</p>
                      </div>

                      {/* Pick 2: Meet Again */}
                      <div
                        onClick={() => launchBookReader('meet-again')}
                        className="bg-[#f6f3ee] dark:bg-[#2c2b28] p-4 rounded-xl flex flex-col items-center text-center book-card-hover border border-[#dbc1bc]/10 cursor-pointer"
                      >
                        <div className="w-full aspect-[2/3] rounded-lg overflow-hidden mb-3 shadow-md border border-[#dbc1bc]/20">
                          <img
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCrSpegVTD8mnkA33nWxmUWqa6z3vZpMBD3Eh7VXp81JeWoMbEtmXUg_aK5ZlfFkpy0jRA6UeODdjcCiKYYwl3Xk4LPuXl9BZEcxCusWNc241hSSyEagFyZAwe2S_1sTycHLYrNw0wC1t-wIuiRySYUYsA8l7c8-F4jPK4XLfGEkYuFkvoIvMv5bVfI5NqxplLqGZbOkYZceHYwAFI6hbXGbl4j0D3sEOdSdoBo2774EizYTA6RdIlPHJ0Vhn3bHVV7TjdnZmhrM6I"
                            alt="Love meet again book"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <h5 className="font-serif font-bold text-xs sm:text-sm text-[#1c1c19] dark:text-white line-clamp-1">
                          當我們再次相遇
                        </h5>
                        <p className="text-[10px] text-[#88726e] mt-1 font-sans">伊莎貝爾</p>
                      </div>

                      {/* Pick 3: Ancient space library */}
                      <div
                        onClick={() => launchBookReader('time-library')}
                        className="bg-[#f6f3ee] dark:bg-[#2c2b28] p-4 rounded-xl flex flex-col items-center text-center book-card-hover border border-[#dbc1bc]/10 cursor-pointer"
                      >
                        <div className="w-full aspect-[2/3] rounded-lg overflow-hidden mb-3 shadow-md border border-[#dbc1bc]/20">
                          <img
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBcvNCgUrkINeZRpThsiouGXO9mp6KjR2CH3HdP3-UTWXYPQWlkXCdi4gpF8WTalBdQayA91KDrE-p2EpRLseO2repgmgjjdopxvkgXfOL7WPOCdPo9CWr9AyUn72raXrLGsi-PzmKIBSygMmQExefa47rqqpNAkZMknzEoISo56ckgyQngIwQ7M2qvCJCx_mLg3jbZMkidMKMIBcBNDtRT8LWBRJ_4Jd_qf5GPkW1Qfcu7V1VbbMB9UoRv19BlhyKAmF9pYwECPWM"
                            alt="library book"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <h5 className="font-serif font-bold text-xs sm:text-sm text-[#1c1c19] dark:text-white line-clamp-1">
                          時空圖書館
                        </h5>
                        <p className="text-[10px] text-[#88726e] mt-1 font-sans">大衛·史密斯</p>
                      </div>

                      {/* Pick 4: Modern breath city */}
                      <div
                        onClick={() => launchBookReader('city-breath')}
                        className="bg-[#f6f3ee] dark:bg-[#2c2b28] p-4 rounded-xl flex flex-col items-center text-center book-card-hover border border-[#dbc1bc]/10 cursor-pointer"
                      >
                        <div className="w-full aspect-[2/3] rounded-lg overflow-hidden mb-3 shadow-md border border-[#dbc1bc]/20">
                          <img
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuC5oAlpi1v4GuOUAd_IBJ4m42TDEdXduWlB_7bbtlCyEyzB2p7MtAO_rmoO08huPPu5EO5AFdPe7NvVYwGjXTMaYqChiZLAJXdL_oXKVyGs5ujz0f5Ad-uvrwF-x5CEaCgkiRO7sOPOwA9aAgIMDiWRJ-kK21K-yFzGdkFHfqpqRVumVy8L2pgPtBPF9NNn_t9d8RHZ1M6Pjj1NdRYh-4g1CA4YDX0AxHaIAF1aeVhfhIXub1CaZED1Yg3zDxZyQq0nbjkACZxoLMw"
                            alt="Modern city breath book"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <h5 className="font-serif font-bold text-xs sm:text-sm text-[#1c1c19] dark:text-white line-clamp-1">
                          城市的呼吸
                        </h5>
                        <p className="text-[10px] text-[#88726e] mt-1 font-sans">王小明</p>
                      </div>
                    </div>
                  </section>
                </motion.div>
              )}

              {/* --- VIEW 2: ALL BOOKS LIBRARY CATALOG --- */}
              {activeView === 'library' && (
                <motion.div
                  key="library"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="py-10"
                >
                  <div className="text-center space-y-2 mb-10">
                    <h2 className="font-serif text-3xl font-bold text-[#1c1c19] dark:text-white">
                      山水萬卷藏書庫
                    </h2>
                    <p className="text-[#55423f] dark:text-[#bfbbb5] font-serif text-xs">
                      「讀萬卷書，行萬里路。」篩選不同的流派散文，尋找專屬你的靈性之夜。
                    </p>
                  </div>

                  {/* Filter category chips standard style */}
                  <div className="flex flex-wrap justify-center gap-2 mb-10">
                    {['全部', '散文', '奇幻', '生活', '心靈', '科幻', '現代'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-4 py-2 text-xs font-sans font-bold rounded-full transition-all border border-[#dbc1bc]/20 ${
                          activeCategory === cat
                            ? 'bg-[#9a4337] text-white shadow-sm'
                            : 'bg-white dark:bg-[#1c1c19] hover:bg-[#f6f3ee] text-on-surface-variant'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Search results catalog layout */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 mb-16">
                    {filteredBooks.map((b) => (
                      <div
                        key={b.id}
                        onClick={() => launchBookReader(b.id)}
                        className="bg-[#f6f3ee] dark:bg-[#2c2b28] p-4 rounded-xl flex flex-col justify-between book-card-hover cursor-pointer border border-[#dbc1bc]/10 h-full relative"
                      >
                        {/* Book tag on top right */}
                        <span className="absolute top-2 right-2 bg-[#bfedd1] text-[#254f3a] px-1.5 py-0.5 rounded-full text-[9px] font-bold z-10">
                          {b.genre}
                        </span>

                        <div className="space-y-3">
                          <div className="aspect-[2/3] rounded-lg overflow-hidden shadow-sm border border-[#dbc1bc]/20">
                            <img
                              src={b.coverUrl}
                              alt={b.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <h4 className="font-serif font-bold text-xs sm:text-sm text-[#1c1c19] dark:text-white line-clamp-1">
                              {b.title}
                            </h4>
                            <p className="text-[10px] text-[#55423f] dark:text-[#bfbbb5] mt-0.5 font-sans truncate">
                              作者：{b.author}
                            </p>
                          </div>
                        </div>

                        {/* Reading progress indicators */}
                        <div className="mt-3 pt-2.5 border-t border-[#dbc1bc]/10 text-[9px] font-bold text-on-surface-variant flex justify-between items-center">
                          <span>進度 {b.progress}%</span>
                          <span className="text-[#a4d1b6]">{b.progress === 100 ? '已讀完' : '進入讀書'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* --- VIEW 3: PERSONAL SHELF, NOTEPAD TIMELINE --- */}
              {activeView === 'shelf' && (
                <motion.div
                  key="shelf"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="py-10 space-y-12"
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-[#dbc1bc]/20">
                    <div>
                      <h2 className="font-serif text-3xl font-bold text-[#1c1c19] dark:text-white">
                        心靈檔案與筆記本
                      </h2>
                      <p className="text-on-surface-variant text-xs mt-1">
                        在這裡收錄你在各個書卷留下的心動感想，一草一木皆被歲月珍藏。
                      </p>
                    </div>
                  </div>

                  {/* Bookmark lists - visual review notepad */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
                    {/* Columns 1-2: Review thoughts timeline */}
                    <div className="col-span-1 lg:col-span-2 space-y-6">
                      <h3 className="font-serif text-lg font-bold text-[#9a4337] dark:text-[#ffb4a8] flex items-center gap-2">
                        <Edit3 className="w-5 h-5 text-[#9a4337]" />
                        讀書隨筆日誌 ({bookmarks.length})
                      </h3>

                      {bookmarks.length === 0 ? (
                        <div className="bg-[#f6f3ee] dark:bg-[#2c2b28] p-8 rounded-2xl text-center border border-dashed border-[#dbc1bc]/30 py-16">
                          <Bookmark className="w-10 h-10 mx-auto stroke-[1] text-[#9a4337] dark:text-[#ffb4a8] opacity-50 mb-3" />
                          <p className="font-serif italic text-xs text-on-surface-variant">
                            日記本空空的。開始進入閱讀，點擊右上角「筆記」按鈕可留下感悟喔。
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {bookmarks.map((b) => {
                            const relatedBook = books.find((bk) => bk.id === b.bookId);
                            return (
                              <div
                                key={b.id}
                                className="bg-[#f6f3ee] dark:bg-[#2c2b28] p-5 rounded-2xl border border-[#dbc1bc]/15 relative shadow-2xs space-y-3"
                              >
                                <div className="flex justify-between items-start gap-4">
                                  <div className="flex items-center gap-3">
                                    {relatedBook && (
                                      <img
                                        src={relatedBook.coverUrl}
                                        alt={relatedBook.title}
                                        referrerPolicy="no-referrer"
                                        className="w-10 h-14 object-cover rounded shadow-sm border border-[#dbc1bc]/20"
                                      />
                                    )}
                                    <div>
                                      <p className="font-serif font-bold text-xs text-[#9a4337] dark:text-[#ffb4a8]">
                                        《{relatedBook?.title || '未知書籍'}》
                                      </p>
                                      <p className="text-[10px] text-gray-500 font-sans mt-0.5">
                                        作者：{relatedBook?.author} • 第 {b.pageIndex + 1} 段
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={() => {
                                        if (relatedBook) {
                                          launchBookReader(relatedBook.id, b.pageIndex);
                                        }
                                      }}
                                      className="text-[10px] bg-[#9a4337] hover:bg-[#b05244] text-white px-2.5 py-1 rounded-full font-bold font-sans transition-all"
                                    >
                                      跳轉此段
                                    </button>
                                    <button
                                      onClick={() => handleDeleteNote(b.id)}
                                      className="p-1.5 text-gray-400 hover:text-[#9a4337] transition-all rounded-full hover:bg-black/5"
                                      title="刪除"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>

                                <p className="font-serif text-sm text-[#1c1c19] dark:text-[#ebe8e3] bg-white dark:bg-[#1c1c19] p-3 rounded-xl border border-[#dbc1bc]/10 leading-relaxed italic">
                                  「 {b.snippet} 」
                                </p>

                                <div className="text-[9px] text-gray-400 text-right flex items-center gap-1 justify-end font-sans">
                                  <Clock className="w-3 h-3" />
                                  記錄日期：{b.timestamp}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Column 3: Stats bookshelf completion targets */}
                    <div className="bg-[#f0ede9] dark:bg-[#2c2b28] p-6 rounded-2xl border border-[#dbc1bc]/20 h-fit space-y-6">
                      <h4 className="font-serif text-base font-bold text-[#1c1c19] dark:text-white">
                        目前閱讀狀態
                      </h4>

                      <div className="space-y-4">
                        {books.map((b) => (
                          <div
                            key={b.id}
                            className="bg-white dark:bg-[#1f1e1c] p-3 rounded-xl border border-[#dbc1bc]/10 text-xs flex justify-between items-center hover:scale-102 transition-transform cursor-pointer"
                            onClick={() => launchBookReader(b.id)}
                          >
                            <div className="truncate pr-4 flex-1">
                              <p className="font-bold text-[#1c1c19] dark:text-white truncate">
                                {b.title}
                              </p>
                              <p className="text-[9px] text-gray-500 font-sans mt-0.5">
                                已讀 {b.currentPage} / 共 {b.pages.length} 段
                              </p>
                            </div>

                            <div className="text-right flex-shrink-0">
                              <span
                                className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                  b.progress === 100
                                    ? 'bg-[#bfedd1] text-[#254f3a]'
                                    : b.progress > 0
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-gray-100 text-gray-600'
                                }`}
                              >
                                {b.progress === 100
                                  ? '讀完了'
                                  : b.progress > 0
                                  ? `${b.progress}%`
                                  : '未開始'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* --- VIEW 4: PROFILE BADGES ACHIEVEMENTS --- */}
              {activeView === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="py-10 max-w-3xl mx-auto space-y-10 mb-16"
                >
                  {/* Big Profile Card */}
                  <div className="bg-[#f0ede9] dark:bg-[#2c2b28] p-8 rounded-3xl border border-[#dbc1bc]/20 text-center space-y-4 relative overflow-hidden">
                    {/* Decorative gold badge ribbon on background */}
                    <div className="absolute top-0 right-0 w-24 h-24 bg-[#ffdad4]/20 rounded-bl-full z-0" />

                    <div className="relative z-10 flex flex-col items-center">
                      <img
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBGi91f1J6qE-O7cGagxaNgR1Ktv4D0Vjsep4E0t1bsDoiD8In6vipXSmVCRmqszMYb2SXtB3OLisf_sUIyiEhilC6S8TP4j6xXH3H-7dXcnWeT4V6SMcFnPobFs-B9MT1Qd1uuyMSNzC7GtP2X1iGBbmkkoG56Jg9PS964pPTVHzYxyS5Od2qQPY-Yf4U55m1cgi4oPljCeoMPksvXC1W7n92xQGkxrWGtNHrNZP4kHJEla0JSaehR4bCzLRsfcU3xdeIVJZFpSLQ"
                        alt="Reader profile avatar big"
                        referrerPolicy="no-referrer"
                        className="w-24 h-24 rounded-full object-cover ring-4 ring-[#9a4337] shadow-lg mb-4 hover:rotate-6 transition-transform"
                      />
                      <h2 className="font-serif text-2xl font-bold">墨香書室雅士</h2>
                      <p className="text-[#9a4337] dark:text-[#ffb4a8] font-bold text-xs font-sans tracking-wide">
                        極簡主義心靈漫步人 • {stats.streakDays} 天連續專注
                      </p>
                      <p className="text-[10px] text-on-surface-variant font-sans mt-1">
                        郵箱聯絡：uniquejackchan20@gmail.com
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#dbc1bc]/15 relative z-10 max-w-md mx-auto">
                      <div className="space-y-1">
                        <span className="text-2xs font-sans text-on-surface-variant tracking-wider uppercase block">
                          今天專注時間
                        </span>
                        <p className="text-lg font-bold font-mono text-[#9a4337] dark:text-[#ffb4a8]">
                          {Math.round(stats.todaySeconds / 60)} 分鐘
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-2xs font-sans text-on-surface-variant tracking-wider uppercase block">
                          累計閱讀時間
                        </span>
                        <p className="text-lg font-bold font-mono text-[#3d6751] dark:text-[#bfedd1]">
                          {totalMinutesRead} 分鐘
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-2xs font-sans text-on-surface-variant tracking-wider uppercase block">
                          已解鎖勳章
                        </span>
                        <p className="text-lg font-bold font-mono text-amber-600">
                          {badges.filter((b) => b.unlocked).length} / {badges.length}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Badges system showcase list */}
                  <div className="space-y-4">
                    <h3 className="font-serif text-lg font-bold text-[#1c1c19] dark:text-white flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-amber-500 fill-current" />
                      已解鎖之心靈勳章
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {badges.map((b) => {
                        const IconComponent = b.icon;
                        return (
                          <div
                            key={b.id}
                            className={`p-4 rounded-2xl flex items-center gap-4 border transition-all ${
                              b.unlocked
                                ? 'bg-white dark:bg-[#2c2b28] border-amber-500/30'
                                : 'bg-[#f6f3ee]/50 dark:bg-[#1c1c19]/50 border-gray-100 opacity-60'
                            }`}
                          >
                            <div
                              className={`p-3 rounded-full flex-shrink-0 ${
                                b.unlocked
                                  ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-600'
                                  : 'bg-gray-100 text-gray-400'
                              }`}
                            >
                              <IconComponent className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="font-sans font-bold text-sm text-[#1c1c19] dark:text-white">
                                {b.name}
                              </p>
                              <p className="text-[10px] text-gray-500 mt-0.5">{b.desc}</p>
                              {b.unlocked ? (
                                <span className="text-[9px] bg-[#bfedd1] text-[#254f3a] px-2 py-0.5 rounded-full font-bold inline-block mt-1">
                                  已解鎖
                                </span>
                              ) : (
                                <span className="text-[9px] bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full font-bold inline-block mt-1">
                                  解鎖中
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* Solid Page Footer module */}
          <footer className="bg-[#ebe8e3] dark:bg-[#171715] border-t border-dashed border-[#dbc1bc]/40 py-12 flex flex-col items-center gap-4 text-center px-6 mt-16 text-xs text-[#55423f] dark:text-[#a59f97]">
            <div className="font-serif text-lg font-bold text-[#9a4337] dark:text-[#ffb4a8]">
              墨香書室
            </div>
            <div className="flex flex-wrap justify-center gap-6">
              <button
                onClick={() => triggerNotification('墨香書室是一款主打慢生活、舒緩眼部疲勞設計的個人掌上閱讀器。')}
                className="hover:text-[#9a4337] transition-colors"
              >
                關於我們
              </button>
              <button
                onClick={() => triggerNotification('使用條款：我們不收集您的數據，所有閱讀進度都在您本機保存。')}
                className="hover:text-[#9a4337] transition-colors"
              >
                使用條款
              </button>
              <button
                onClick={() => triggerNotification('隱私政策：本地極簡化，數據安全至上。')}
                className="hover:text-[#9a4337] transition-colors"
              >
                隱私政策
              </button>
              <button
                onClick={() => triggerNotification('聯絡小管家：已將反饋發送至 uniquejackchan20@gmail.com')}
                className="hover:text-[#9a4337] transition-colors"
              >
                聯絡小管家
              </button>
            </div>
            <p className="opacity-85 font-sans mt-2">© 2026 墨香書室 - 讓閱讀成為一種溫暖的陪伴</p>
          </footer>

          {/* BOTTOM FLOOR FLOATING DOCK NAVIGATION FOR MOBILE SCREEN SIZE ONLY */}
          <nav className="md:hidden fixed bottom-0 left-0 w-full z-40 flex justify-around items-center px-4 py-3.5 bg-[#fcf9f4] dark:bg-[#1c1c19] border-t border-[#dbc1bc]/20 shadow-lg">
            <button
              onClick={() => setActiveView('explore')}
              className={`flex flex-col items-center justify-center p-2 rounded-full transition-all ${
                activeView === 'explore'
                  ? 'bg-[#ffdad4] text-[#7c2d22] dark:bg-amber-950/20 dark:text-[#ffb4a8] px-5'
                  : 'text-[#55423f] dark:text-[#bfbbb5]'
              }`}
            >
              <Compass className={`w-5 h-5 ${activeView === 'explore' ? 'stroke-[2.5]' : 'stroke-2'}`} />
              <span className="text-[9px] font-sans font-bold mt-1">探索</span>
            </button>

            <button
              onClick={() => {
                setActiveView('library');
                setActiveCategory('全部');
              }}
              className={`flex flex-col items-center justify-center p-2 rounded-full transition-all ${
                activeView === 'library'
                  ? 'bg-[#ffdad4] text-[#7c2d22] dark:bg-amber-950/20 dark:text-[#ffb4a8] px-5'
                  : 'text-[#55423f] dark:text-[#bfbbb5]'
              }`}
            >
              <BookOpen className={`w-5 h-5 ${activeView === 'library' ? 'stroke-[2.5]' : 'stroke-2'}`} />
              <span className="text-[9px] font-sans font-bold mt-1">圖書館</span>
            </button>

            <button
              onClick={() => setActiveView('shelf')}
              className={`flex flex-col items-center justify-center p-2 rounded-full transition-all ${
                activeView === 'shelf'
                  ? 'bg-[#ffdad4] text-[#7c2d22] dark:bg-amber-950/20 dark:text-[#ffb4a8] px-5'
                  : 'text-[#55423f] dark:text-[#bfbbb5]'
              }`}
            >
              <Bookmark className={`w-5 h-5 ${activeView === 'shelf' ? 'stroke-[2.5]' : 'stroke-2'}`} />
              <span className="text-[9px] font-sans font-bold mt-1">書架</span>
            </button>

            <button
              onClick={() => setActiveView('profile')}
              className={`flex flex-col items-center justify-center p-2 rounded-full transition-all ${
                activeView === 'profile'
                  ? 'bg-[#ffdad4] text-[#7c2d22] dark:bg-amber-950/20 dark:text-[#ffb4a8] px-5'
                  : 'text-[#55423f] dark:text-[#bfbbb5]'
              }`}
            >
              <User className={`w-5 h-5 ${activeView === 'profile' ? 'stroke-[2.5]' : 'stroke-2'}`} />
              <span className="text-[9px] font-sans font-bold mt-1">個人</span>
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}
