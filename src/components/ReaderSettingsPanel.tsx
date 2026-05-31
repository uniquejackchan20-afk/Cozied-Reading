import React from 'react';
import { motion } from 'motion/react';
import { X, Sun, Type } from 'lucide-react';
import { ReaderSettings } from '../types';

interface ReaderSettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ReaderSettings;
  onChangeSettings: (settings: ReaderSettings) => void;
}

export default function ReaderSettingsPanel({
  isOpen,
  onClose,
  settings,
  onChangeSettings,
}: ReaderSettingsPanelProps) {
  if (!isOpen) return null;

  const handleFontSizeChange = (delta: number) => {
    const newSize = Math.min(Math.max(settings.fontSize + delta, 14), 32);
    onChangeSettings({ ...settings, fontSize: newSize });
  };

  const handleThemeChange = (newTheme: 'default' | 'sepia' | 'dark') => {
    onChangeSettings({ ...settings, theme: newTheme });
  };

  const handleLineHeightChange = (newLineHeight: number) => {
    onChangeSettings({ ...settings, lineHeight: newLineHeight });
  };

  const handleBrightnessChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    onChangeSettings({ ...settings, brightness: val });
  };

  return (
    <>
      {/* Backdrop */}
      <div
        id="settings-backdrop"
        onClick={onClose}
        className="fixed inset-0 z-45 bg-black/30 backdrop-blur-sm transition-opacity duration-300"
      />

      {/* Settings Side Board */}
      <motion.aside
        id="settings-panel"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed top-0 right-0 bottom-0 z-50 w-[320px] bg-[#fcf9f4] dark:bg-[#1c1c19] text-[#1c1c19] dark:text-[#ebe8e3] p-8 shadow-2xl border-l border-[#dbc1bc]/30 flex flex-col justify-between overflow-y-auto"
      >
        <div>
          {/* Header */}
          <div className="flex justify-between items-center mb-10">
            <h3 className="font-sans text-xl font-semibold text-[#9a4337] dark:text-[#ffb4a8] tracking-tight">
              閱讀偏好
            </h3>
            <button
              id="close-settings-btn"
              onClick={onClose}
              className="p-2 hover:bg-[#f6f3ee] dark:hover:bg-[#2c2b28] rounded-full transition-colors text-[#55423f] dark:text-[#ebe8e3]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-8">
            {/* Font Size */}
            <section className="space-y-3">
              <label className="font-sans text-xs font-semibold text-[#9a4337] dark:text-[#ffb4a8] uppercase tracking-wider block">
                字體大小
              </label>
              <div className="flex items-center justify-between bg-[#f6f3ee] dark:bg-[#2c2b28] p-2 rounded-full border border-[#dbc1bc]/20">
                <button
                  id="font-decrease-btn"
                  onClick={() => handleFontSizeChange(-2)}
                  className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#ebe8e3] dark:hover:bg-[#3d3c38] transition-colors"
                  title="減少字型大小"
                >
                  <Type className="w-4 h-4 transform scale-90" />
                </button>
                <span className="font-sans font-medium text-sm text-[#1c1c19] dark:text-[#ebe8e3]">
                  {settings.fontSize}px
                </span>
                <button
                  id="font-increase-btn"
                  onClick={() => handleFontSizeChange(2)}
                  className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#ebe8e3] dark:hover:bg-[#3d3c38] transition-colors"
                  title="增加字型大小"
                >
                  <Type className="w-5 h-5 text-lg" />
                </button>
              </div>
            </section>

            {/* Reading Theme */}
            <section className="space-y-3">
              <label className="font-sans text-xs font-semibold text-[#9a4337] dark:text-[#ffb4a8] uppercase tracking-wider block">
                閱讀主題
              </label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  id="theme-default-btn"
                  onClick={() => handleThemeChange('default')}
                  className={`flex flex-col items-center gap-2 rounded-xl transition-all ${
                    settings.theme === 'default'
                      ? 'ring-2 ring-[#9a4337] dark:ring-[#ffb4a8] scale-105'
                      : 'hover:scale-102 border border-[#dbc1bc]/30'
                  }`}
                >
                  <div className="w-full h-12 rounded-lg bg-[#fcf9f4] border border-[#dbc1bc]/30 flex items-center justify-center">
                    <span className="text-xs text-[#1c1c19] font-medium font-sans">預設</span>
                  </div>
                </button>

                <button
                  id="theme-sepia-btn"
                  onClick={() => handleThemeChange('sepia')}
                  className={`flex flex-col items-center gap-2 rounded-xl transition-all ${
                    settings.theme === 'sepia'
                      ? 'ring-2 ring-[#9a4337] dark:ring-[#ffb4a8] scale-105'
                      : 'hover:scale-102 border border-[#dbc1bc]/30'
                  }`}
                >
                  <div className="w-full h-12 rounded-lg bg-[#f4ecd8] border border-[#dbc1bc]/30 flex items-center justify-center">
                    <span className="text-xs text-[#433422] font-medium font-sans">羊皮紙</span>
                  </div>
                </button>

                <button
                  id="theme-dark-btn"
                  onClick={() => handleThemeChange('dark')}
                  className={`flex flex-col items-center gap-2 rounded-xl transition-all ${
                    settings.theme === 'dark'
                      ? 'ring-2 ring-[#ffb4a8] scale-105'
                      : 'hover:scale-102 border border-[#dbc1bc]/30'
                  }`}
                >
                  <div className="w-full h-12 rounded-lg bg-[#1c1c19] border border-[#3d3c38] flex items-center justify-center">
                    <span className="text-xs text-[#ebe8e3] font-medium font-sans">深夜</span>
                  </div>
                </button>
              </div>
            </section>

            {/* Brightness Adjustment */}
            <section className="space-y-3">
              <label className="font-sans text-xs font-semibold text-[#9a4337] dark:text-[#ffb4a8] uppercase tracking-wider block">
                亮度調節
              </label>
              <div className="flex items-center gap-4 bg-[#f6f3ee] dark:bg-[#2c2b28] p-3 rounded-xl border border-[#dbc1bc]/20">
                <Sun className="w-4 h-4 text-[#55423f] dark:text-[#9a9a95]" />
                <input
                  type="range"
                  min="30"
                  max="100"
                  value={settings.brightness}
                  onChange={handleBrightnessChange}
                  className="flex-grow accent-[#9a4337] h-1.5 bg-[#ebe8e3] dark:bg-[#3d3c38] rounded-full cursor-pointer"
                />
                <Sun className="w-5 h-5 text-[#9a4337] dark:text-[#ffb4a8] fill-current" />
              </div>
            </section>

            {/* Line Height Space */}
            <section className="space-y-3">
              <label className="font-sans text-xs font-semibold text-[#9a4337] dark:text-[#ffb4a8] uppercase tracking-wider block">
                行高間距
              </label>
              <div className="flex gap-2 bg-[#f6f3ee] dark:bg-[#2c2b28] p-1 rounded-xl border border-[#dbc1bc]/20">
                <button
                  id="lineheight-compact-btn"
                  onClick={() => handleLineHeightChange(1.4)}
                  className={`flex-1 py-2 text-xs rounded-lg font-sans font-medium transition-all ${
                    settings.lineHeight === 1.4
                      ? 'bg-[#9a4337] text-white shadow-sm'
                      : 'hover:bg-[#ebe8e3] dark:hover:bg-[#3d3c38] text-[#55423f] dark:text-[#ebe8e3]'
                  }`}
                >
                  緊湊
                </button>
                <button
                  id="lineheight-normal-btn"
                  onClick={() => handleLineHeightChange(1.8)}
                  className={`flex-1 py-2 text-xs rounded-lg font-sans font-medium transition-all ${
                    settings.lineHeight === 1.8
                      ? 'bg-[#9a4337] text-white shadow-sm'
                      : 'hover:bg-[#ebe8e3] dark:hover:bg-[#3d3c38] text-[#55423f] dark:text-[#ebe8e3]'
                  }`}
                >
                  標準
                </button>
                <button
                  id="lineheight-loose-btn"
                  onClick={() => handleLineHeightChange(2.2)}
                  className={`flex-1 py-2 text-xs rounded-lg font-sans font-medium transition-all ${
                    settings.lineHeight === 2.2
                      ? 'bg-[#9a4337] text-white shadow-sm'
                      : 'hover:bg-[#ebe8e3] dark:hover:bg-[#3d3c38] text-[#55423f] dark:text-[#ebe8e3]'
                  }`}
                >
                  寬鬆
                </button>
              </div>
            </section>
          </div>
        </div>

        <div className="pt-10 text-center border-t border-[#dbc1bc]/10">
          <p className="font-serif text-xs text-[#55423f] dark:text-[#bfbbb5] italic">
            墨香書室：讓閱讀成為一種溫暖的陪伴
          </p>
        </div>
      </motion.aside>
    </>
  );
}
