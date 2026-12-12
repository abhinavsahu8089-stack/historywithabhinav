import React from 'react';
import type { AppState } from '../types';

interface HeaderProps {
  state: AppState;
  focusRunning: boolean;
  onGoHome: () => void;
  onToggleFocus: () => void;
  onQuickPassFocus: () => void;
  onToggleTheme: () => void;
  onOpenWikiIndex: () => void;
  onOpenRpgArena: () => void;
  onOpenReels: () => void;
  onOpenSrs: () => void;
  onOpenVault: () => void;
  onOpenDiary: () => void;
  onOpenBackup: () => void;
}

export function getRankLabel(xp: number): string {
  if (xp >= 1500) return 'महान इतिहासकार';
  if (xp >= 700) return 'चक्रवर्ती सम्राट';
  if (xp >= 250) return 'मनसबदार';
  return 'नव-साधक';
}

export function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const Header: React.FC<HeaderProps> = ({
  state,
  focusRunning,
  onGoHome,
  onToggleFocus,
  onQuickPassFocus,
  onToggleTheme,
  onOpenWikiIndex,
  onOpenRpgArena,
  onOpenReels,
  onOpenSrs,
  onOpenVault,
  onOpenDiary,
  onOpenBackup,
}) => {
  const rank = getRankLabel(state.xp);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#080D1A]/95 backdrop-blur-md">
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-left group"
          aria-label="इतिहास-मंथन मुख्य पृष्ठ पर जाएं"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 flex items-center justify-center text-white font-black text-lg shadow-md group-hover:scale-105 transition">
            🏛️
          </span>
          <span>
            <span className="block font-serif text-base sm:text-lg font-extrabold text-slate-900 dark:text-amber-400 leading-tight">
              इतिहास-मंथन ULTRA PRO
            </span>
            <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              ज्ञानकोश व हाइपरलिंक विकि एडिशन
            </span>
          </span>
        </button>

        {/* Right Telemetry + Focus Timer + Theme */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#11192E] border border-slate-200 dark:border-slate-700 text-xs font-bold">
            <span className="text-amber-600 dark:text-amber-300">{rank}</span>
            <span className="text-slate-300 dark:text-slate-600">•</span>
            <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">{state.xp} XP</span>
            <span className="text-slate-300 dark:text-slate-600">•</span>
            <span className="text-orange-600 dark:text-orange-400 tabular-nums" title="दैनिक स्ट्रीक">
              🔥 {state.streak} दिन
            </span>
          </div>

          <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-slate-100 dark:bg-[#11192E] border border-slate-200 dark:border-slate-700">
            <span className="text-xs font-extrabold text-slate-800 dark:text-amber-300 tabular-nums px-1">
              ⏱ {formatTimer(state.focusSeconds)}
            </span>
            <button
              type="button"
              onClick={onToggleFocus}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition ${
                focusRunning
                  ? 'bg-rose-600 text-white hover:bg-rose-500'
                  : 'bg-emerald-600 text-white hover:bg-emerald-500'
              }`}
            >
              {focusRunning ? 'रोकें' : 'शुरू'}
            </button>
            <button
              type="button"
              onClick={onQuickPassFocus}
              className="px-2 py-1 rounded-lg text-[11px] font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition"
              title="20 मिनट फोकस पूरा करके 10m रील पास अनलॉक करें"
            >
              ⚡ 20m पास
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={state.theme === 'dark' ? 'लाइट मोड चालू करें' : 'डार्क मोड चालू करें'}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#11192E] border border-slate-200 dark:border-slate-700 text-sm hover:border-amber-400 transition"
          >
            {state.theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </div>

      {/* Global Revision Dock */}
      <nav
        aria-label="वैश्विक अभ्यास उपकरण"
        className="border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/90 dark:bg-[#0B1122]/90"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-5 py-1.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={onOpenWikiIndex}
            className="shrink-0 px-3 py-1 rounded-lg text-xs font-extrabold bg-indigo-600 hover:bg-indigo-500 text-white transition"
          >
            🔗 हाइपरलिंक विकि (26 लेख)
          </button>
          <button
            type="button"
            onClick={onOpenRpgArena}
            className="shrink-0 px-3 py-1 rounded-lg text-xs font-extrabold bg-amber-500 hover:bg-amber-400 text-slate-950 transition"
          >
            🃏 किंग्स RPG एरिना
          </button>
          <button
            type="button"
            onClick={onOpenReels}
            className="shrink-0 px-3 py-1 rounded-lg text-xs font-bold bg-rose-600/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 hover:bg-rose-600 hover:text-white transition"
          >
            📱 रील्स स्वाइप
          </button>
          <button
            type="button"
            onClick={onOpenSrs}
            className="shrink-0 px-3 py-1 rounded-lg text-xs font-bold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white transition"
          >
            📅 1-3-7-21 रिवीज़न ({state.srsItems.length})
          </button>
          <button
            type="button"
            onClick={onOpenVault}
            className="shrink-0 px-3 py-1 rounded-lg text-xs font-bold bg-purple-600/15 text-purple-700 dark:text-purple-300 border border-purple-500/30 hover:bg-purple-600 hover:text-white transition"
          >
            🔐 मिस्टेक वॉल्ट ({state.mistakeVault.length})
          </button>
          <button
            type="button"
            onClick={onOpenDiary}
            className="shrink-0 px-3 py-1 rounded-lg text-xs font-bold bg-sky-600/15 text-sky-700 dark:text-sky-300 border border-sky-500/30 hover:bg-sky-600 hover:text-white transition"
          >
            📓 डायरी & PDF ({state.diaryItems.length})
          </button>
          <button
            type="button"
            onClick={onOpenBackup}
            className="shrink-0 px-3 py-1 rounded-lg text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition"
          >
            💾 बैकअप
          </button>
        </div>
      </nav>
    </header>
  );
};
