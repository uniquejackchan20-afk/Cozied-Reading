import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Clock, Flame, BookOpen, RotateCcw, Play, Pause, Trophy, Star } from 'lucide-react';
import { ReadingStats, Book } from '../types';

interface StatsDashboardProps {
  stats: ReadingStats;
  books: Book[];
  onSelectBook: (bookId: string) => void;
}

export default function StatsDashboard({ stats, books, onSelectBook }: StatsDashboardProps) {
  // Pomodoro local state
  const [timerDuration, setTimerDuration] = useState<number>(25 * 60); // default 25 min
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [completedPomodoros, setCompletedPomodoros] = useState<number>(0);

  // Set default timer preset
  const setPreset = (minutes: number) => {
    setIsTimerRunning(false);
    setTimerDuration(minutes * 60);
    setTimeLeft(minutes * 60);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            setCompletedPomodoros(cp => cp + 1);
            // Increment today's raw read time in stats in parent state or trigger sound
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (interval) {
      clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const activeBooks = books.filter((b) => b.progress > 0 && b.progress < 100);
  const completedBooks = books.filter((b) => b.progress === 100);

  return (
    <div id="stats-dashboard-container" className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
      {/* 25 Min Zen Timer Panel */}
      <div
        id="zen-timer-card"
        className="bg-[#f0ede9] dark:bg-[#2c2b28] p-6 rounded-2xl shadow-sm border border-[#dbc1bc]/20 col-span-1 lg:col-span-2 flex flex-col md:flex-row items-center gap-8 justify-between"
      >
        <div className="space-y-4 text-center md:text-left flex-1">
          <div className="flex items-center justify-center md:justify-start gap-2 text-[#9a4337] dark:text-[#ffb4a8]">
            <Clock className="w-5 h-5" />
            <span className="font-sans font-bold text-sm tracking-wider uppercase">
              專注閱讀番茄鐘
            </span>
          </div>
          <h3 className="font-sans text-xl text-[#1c1c19] dark:text-[#ebe8e3] font-semibold leading-snug">
            靜心沉浸時光
          </h3>
          <p className="text-xs text-[#55423f] dark:text-[#bfbbb5] font-serif max-w-sm">
            「讀書如呼吸，一吐一吸間，世界悄然擴展。」開啟一段不被打擾的專注旅程。
          </p>

          {/* Presets */}
          <div className="flex items-center justify-center md:justify-start gap-2 pt-2">
            {[15, 25, 45, 60].map((m) => (
              <button
                key={m}
                onClick={() => setPreset(m)}
                className={`px-3 py-1 text-xs font-sans font-bold rounded-full transition-all ${
                  timerDuration === m * 60
                    ? 'bg-[#9a4337] text-white'
                    : 'bg-[#fcf9f4] dark:bg-[#1c1c19] text-[#55423f] dark:text-[#ebe8e3] hover:bg-[#ebe8e3] dark:hover:bg-[#3d3c38]'
                }`}
              >
                {m}分鐘
              </button>
            ))}
          </div>
        </div>

        {/* Big circular counter */}
        <div className="flex flex-col items-center gap-4 bg-[#fcf9f4] dark:bg-[#1c1c19] p-6 rounded-2xl border border-[#dbc1bc]/20 w-full max-w-[200px] md:max-w-none md:w-auto">
          <div className="relative flex items-center justify-center">
            {/* Simple Progress Ring */}
            <svg className="w-28 h-28 transform -rotate-90">
              <circle
                cx="56"
                cy="56"
                r="48"
                className="stroke-[#ebe8e3] dark:stroke-[#3d3c38]"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="56"
                cy="56"
                r="48"
                className="stroke-[#9a4337]"
                strokeWidth="6"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 48}
                strokeDashoffset={2 * Math.PI * 48 * (1 - timeLeft / timerDuration)}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute font-mono font-bold text-xl text-[#1c1c19] dark:text-[#ebe8e3]">
              {formatTime(timeLeft)}
            </span>
          </div>

          <div className="flex items-center gap-2 justify-center">
            <button
              onClick={() => setIsTimerRunning(!isTimerRunning)}
              className="p-2 bg-[#9a4337] text-white rounded-full hover:scale-105 active:scale-95 transition-transform shadow-sm"
              title={isTimerRunning ? '暫停' : '開始'}
            >
              {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              onClick={() => {
                setIsTimerRunning(false);
                setTimeLeft(timerDuration);
              }}
              className="p-2 bg-[#f6f3ee] dark:bg-[#2c2b28] hover:bg-[#ebe8e3] dark:hover:bg-[#3d3c38] text-[#1c1c19] dark:text-[#ebe8e3] rounded-full transition-colors"
              title="重設"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {completedPomodoros > 0 && (
            <p className="text-[10px] text-emerald-700 dark:text-emerald-400 font-sans font-semibold">
              ✓ 今日已完成 {completedPomodoros} 次專注
            </p>
          )}
        </div>
      </div>

      {/* Stats Cards Mini Dashboard */}
      <div
        id="achievements-card"
        className="bg-[#f0ede9] dark:bg-[#2c2b28] p-6 rounded-2xl shadow-sm border border-[#dbc1bc]/20 flex flex-col justify-between"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-[#3d6751] dark:text-[#bfedd1]">
            <Trophy className="w-5 h-5" />
            <span className="font-sans font-bold text-sm tracking-wider uppercase">
              我的書香成就
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="bg-[#fcf9f4] dark:bg-[#1c1c19] p-3 rounded-xl border border-[#dbc1bc]/15">
              <div className="flex items-center gap-1.5 text-[#9a4337] dark:text-[#ffb4a8] mb-1">
                <Flame className="w-4 h-4 fill-current" />
                <span className="text-xs font-sans font-semibold text-on-surface-variant">
                  連續閱讀
                </span>
              </div>
              <p className="text-xl font-bold font-sans text-on-surface">
                {stats.streakDays} <span className="text-xs">天</span>
              </p>
            </div>

            <div className="bg-[#fcf9f4] dark:bg-[#1c1c19] p-3 rounded-xl border border-[#dbc1bc]/15">
              <div className="flex items-center gap-1.5 text-[#3d6751] dark:text-[#bfedd1] mb-1">
                <BookOpen className="w-4 h-4" />
                <span className="text-xs font-sans font-semibold text-on-surface-variant">
                  藏書數量
                </span>
              </div>
              <p className="text-xl font-bold font-sans text-on-surface">
                {stats.booksInShelf} <span className="text-xs">本</span>
              </p>
            </div>
          </div>
        </div>

        {/* Achievements / Progress */}
        <div className="pt-4 border-t border-[#dbc1bc]/10">
          <div className="flex justify-between items-center text-xs font-sans font-bold text-on-surface mb-2">
            <span className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
              書籍閱讀狀態
            </span>
            <span>
              已讀完 {completedBooks.length} / 未讀完 {activeBooks.length}
            </span>
          </div>
          <div className="h-2 w-full bg-[#ebe8e3] dark:bg-[#3d3c38] rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-1000"
              style={{
                width: `${
                  books.length > 0
                    ? (completedBooks.length / books.length) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
