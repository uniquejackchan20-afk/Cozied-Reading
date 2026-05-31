import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Bookmark, Edit3, Trash2, Calendar, ChevronRight } from 'lucide-react';
import { Bookmark as BookmarkType, Book } from '../types';

interface ReaderNotesPanelProps {
  isOpen: boolean;
  onClose: () => void;
  book: Book;
  currentPageIndex: number;
  bookmarks: BookmarkType[];
  onAddBookmark: (snippet: string) => void;
  onDeleteBookmark: (id: string) => void;
  onJumpToPage: (pageIndex: number) => void;
}

export default function ReaderNotesPanel({
  isOpen,
  onClose,
  book,
  currentPageIndex,
  bookmarks,
  onAddBookmark,
  onDeleteBookmark,
  onJumpToPage,
}: ReaderNotesPanelProps) {
  const [noteText, setNoteText] = useState('');

  if (!isOpen) return null;

  // Filter bookmarks / notes for current book
  const bookBookmarks = bookmarks.filter((b) => b.bookId === book.id);

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    onAddBookmark(noteText.trim());
    setNoteText('');
  };

  return (
    <>
      {/* Backdrop */}
      <div
        id="notes-backdrop"
        onClick={onClose}
        className="fixed inset-0 z-45 bg-black/30 backdrop-blur-sm transition-opacity duration-300"
      />

      {/* Sliding notes drawer */}
      <motion.aside
        id="reader-notes-drawer"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed top-0 right-0 bottom-0 z-50 w-[340px] bg-[#fcf9f4] dark:bg-[#1c1c19] text-[#1c1c19] dark:text-[#ebe8e3] p-6 shadow-2xl border-l border-[#dbc1bc]/30 flex flex-col justify-between overflow-y-auto"
      >
        <div className="space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center pb-4 border-b border-[#dbc1bc]/15">
            <h3 className="font-sans text-lg font-bold text-[#9a4337] dark:text-[#ffb4a8] flex items-center gap-2">
              <Edit3 className="w-5 h-5" />
              心靈筆記與書籤
            </h3>
            <button
              id="close-notes-btn"
              onClick={onClose}
              className="p-2 hover:bg-[#f6f3ee] dark:hover:bg-[#2c2b28] rounded-full transition-colors text-[#55423f] dark:text-[#ebe8e3]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Book Info Summary */}
          <div className="bg-[#f0ede9] dark:bg-[#2c2b28] p-3 rounded-xl border border-[#dbc1bc]/10 text-xs">
            <p className="font-bold text-[#1c1c19] dark:text-[#ebe8e3] truncate">{book.title}</p>
            <p className="text-on-surface-variant font-medium mt-0.5">作者：{book.author}</p>
            <p className="text-[#9a4337] dark:text-[#ffb4a8] font-bold mt-1">
              當前位置：第 {currentPageIndex + 1} 段 / 共 {book.pages.length} 段
            </p>
          </div>

          {/* Write a note */}
          <form onSubmit={handleSubmitNote} className="space-y-3">
            <label className="font-sans text-xs font-semibold text-[#9a4337] dark:text-[#ffb4a8] uppercase tracking-wider block">
              在選定段落留下感觸
            </label>
            <textarea
              id="new-note-textarea"
              rows={4}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="有什麼觸動你的句子或心情嗎？在這裡記下來，讓文字封存這份暖意..."
              className="w-full text-sm p-3 bg-white dark:bg-[#252421] border border-[#dbc1bc]/30 rounded-xl focus:ring-1 focus:ring-[#9a4337] focus:outline-none placeholder-gray-400 font-serif leading-relaxed"
            />
            <button
              id="save-note-btn"
              type="submit"
              disabled={!noteText.trim()}
              className="w-full bg-[#9a4337] hover:bg-[#b05244] disabled:bg-gray-300 dark:disabled:bg-gray-800 disabled:text-gray-500 text-white font-sans font-bold text-xs py-2.5 rounded-full transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <Bookmark className="w-3.5 h-3.5 text-white" />
              儲存此段筆記/書籤
            </button>
          </form>

          {/* Existing notes list */}
          <div className="space-y-4 pt-4 border-t border-[#dbc1bc]/15">
            <h4 className="font-sans text-xs font-semibold text-[#55423f] dark:text-[#bfbbb5] uppercase tracking-wider">
              本書筆記與書籤 ({bookBookmarks.length})
            </h4>

            {bookBookmarks.length === 0 ? (
              <div className="text-center py-8 text-[#88726e]">
                <Bookmark className="w-8 h-8 mx-auto stroke-[1.2] opacity-40 mb-2" />
                <p className="text-xs font-serif italic text-on-surface-variant">
                  尚無筆記。閱讀時可以點擊上方按鈕記錄心得喔。
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                {bookBookmarks.map((note) => (
                  <div
                    key={note.id}
                    id={`bookmark-${note.id}`}
                    className="p-3 bg-white dark:bg-[#252421] rounded-xl border border-[#dbc1bc]/15 shadow-2xs space-y-2 relative group"
                  >
                    <div className="flex justify-between items-start">
                      <button
                        onClick={() => onJumpToPage(note.pageIndex)}
                        className="text-[10px] bg-[#bfedd1] text-[#254f3a] dark:bg-[#254f3a] dark:text-[#bfedd1] px-2 py-0.5 rounded-full font-bold font-sans flex items-center gap-1 hover:brightness-95 transition-all text-left"
                      >
                        第 {note.pageIndex + 1} 段
                        <ChevronRight className="w-2.5 h-2.5" />
                      </button>
                      <button
                        onClick={() => onDeleteBookmark(note.id)}
                        className="p-1 text-[#88726e] hover:text-[#9a4337] transition-colors"
                        title="刪除此筆記"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-xs font-serif text-[#1c1c19] dark:text-[#ebe8e3] leading-relaxed break-words whitespace-pre-wrap">
                      {note.snippet}
                    </p>

                    <p className="text-[9px] font-sans text-gray-500 flex items-center gap-1 justify-end">
                      <Calendar className="w-2.5 h-2.5" />
                      {note.timestamp}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-[#dbc1bc]/10 text-center">
          <p className="text-[10px] text-gray-400 font-sans">
            墨香心點：一筆一劃皆是成長的足跡
          </p>
        </div>
      </motion.aside>
    </>
  );
}
