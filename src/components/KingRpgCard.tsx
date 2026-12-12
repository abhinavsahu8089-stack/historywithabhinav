import React from 'react';
import type { ExamLevel, KingRpg, KingStats } from '../types';

export const STAT_META: { key: keyof KingStats; label: string; shortLabel: string; colorClass: string }[] = [
  { key: 'military', label: 'सैन्य शक्ति', shortLabel: 'सैन्य', colorClass: 'bg-rose-500' },
  { key: 'admin', label: 'प्रशासन व न्याय', shortLabel: 'प्रशासन', colorClass: 'bg-sky-500' },
  { key: 'arch', label: 'स्थापत्य व कला', shortLabel: 'स्थापत्य', colorClass: 'bg-emerald-500' },
  { key: 'expansion', label: 'साम्राज्य विस्तार', shortLabel: 'विस्तार', colorClass: 'bg-amber-500' },
  { key: 'diplomacy', label: 'कूटनीति', shortLabel: 'कूटनीति', colorClass: 'bg-purple-500' },
];

export function KingEmblemSvg({ emblemType, color }: { emblemType: string; color: string }) {
  switch (emblemType) {
    case 'coin_scales':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="rgba(15,23,42,0.85)" stroke={color} strokeWidth="2.5" />
          <path d="M32 14v34M18 22h28M18 22l-6 14h12l-6-14zm28 0l-6 14h12l-6-14zM24 50h16" stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'sword_crown':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="rgba(15,23,42,0.85)" stroke={color} strokeWidth="2.5" />
          <path d="M18 24l6-9 8 7 8-7 6 9v6H18v-6z" fill={color} opacity="0.28" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M32 32v20M26 42h12" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'trident_chakra':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="rgba(15,23,42,0.85)" stroke={color} strokeWidth="2.5" />
          <circle cx="32" cy="34" r="14" stroke={color} strokeWidth="2.2" fill="none" />
          <path d="M32 14v36M22 22c0 6 4 10 10 10s10-4 10-10" stroke={color} strokeWidth="2.3" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'dharma_wheel':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="rgba(15,23,42,0.85)" stroke={color} strokeWidth="2.5" />
          <circle cx="32" cy="32" r="16" stroke={color} strokeWidth="2.4" fill="none" />
          <circle cx="32" cy="32" r="4" fill={color} />
          <path d="M32 16v32M16 32h32M21 21l22 22M43 21L21 43" stroke={color} strokeWidth="1.8" />
        </svg>
      );
    case 'rebel_banner':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="rgba(15,23,42,0.85)" stroke={color} strokeWidth="2.5" />
          <path d="M22 14v38M22 16l24 7-24 8" stroke={color} strokeWidth="2.6" fill={color} fillOpacity="0.22" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="rgba(15,23,42,0.85)" stroke={color} strokeWidth="2.5" />
          <path d="M16 40l4-16 12 8 12-8 4 16H16z" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="32" cy="18" r="3" fill={color} />
        </svg>
      );
  }
}

interface KingRpgCardProps {
  king: KingRpg;
  level: ExamLevel;
  hiddenStats?: boolean;
  selectableStatMode?: boolean;
  disabledStats?: boolean;
  onSelectStat?: (statKey: keyof KingStats) => void;
  onOpenChapter?: (topicId: string) => void;
  compact?: boolean;
}

export const KingRpgCard: React.FC<KingRpgCardProps> = ({
  king,
  level,
  hiddenStats = false,
  selectableStatMode = false,
  disabledStats = false,
  onSelectStat,
  onOpenChapter,
  compact = false,
}) => {
  const rarityClass =
    king.rarity === 'MYTHIC'
      ? 'rpg-mythic'
      : king.rarity === 'LEGENDARY'
        ? 'rpg-legendary'
        : 'rpg-epic';

  const rarityBadgeClass =
    king.rarity === 'MYTHIC'
      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
      : king.rarity === 'LEGENDARY'
        ? 'bg-purple-500/20 text-purple-300 border-purple-500/50'
        : 'bg-sky-500/20 text-sky-300 border-sky-500/50';

  return (
    <div className={`${rarityClass} rounded-2xl p-4 sm:p-5 text-slate-100 flex flex-col justify-between`}>
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-3">
            <KingEmblemSvg emblemType={king.emblemType} color={king.color} />
            <div>
              <span className={`inline-block text-[10px] font-black tracking-wider px-2 py-0.5 rounded border ${rarityBadgeClass}`}>
                {king.rarity}
              </span>
              <h4 className="font-serif text-lg sm:text-xl font-bold text-white leading-snug mt-0.5">
                {king.name}
              </h4>
              <p className="text-xs text-slate-300">
                {king.reign} • {king.dynasty}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-700 text-amber-300 shrink-0">
            राजधानी: {king.capital}
          </span>
        </div>

        <p className="text-xs text-amber-200/90 font-semibold mb-3 bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-700/70">
          👑 {king.titles}
        </p>

        {/* Stats */}
        <div className="space-y-2 mb-4">
          {STAT_META.map((st) => {
            const val = king.stats[st.key];
            if (selectableStatMode && onSelectStat) {
              return (
                <button
                  key={st.key}
                  type="button"
                  disabled={disabledStats}
                  onClick={() => onSelectStat(st.key)}
                  className="w-full text-left p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 transition disabled:opacity-50"
                >
                  <div className="flex items-center justify-between text-xs font-bold mb-1">
                    <span className="text-slate-100">⚔️ {st.label} से हमला करें</span>
                    <span className="text-amber-300 tabular-nums">{val}/100</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className={`h-full ${st.colorClass} rounded-full`} style={{ width: `${val}%` }} />
                  </div>
                </button>
              );
            }

            return (
              <div key={st.key}>
                <div className="flex items-center justify-between text-xs font-bold mb-0.5">
                  <span className="text-slate-300">{st.label}</span>
                  <span className="text-amber-300 tabular-nums">{hiddenStats ? '???' : val}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-900/90 overflow-hidden border border-slate-800">
                  <div
                    className={`h-full ${hiddenStats ? 'bg-slate-600' : st.colorClass} rounded-full transition-all duration-300`}
                    style={{ width: hiddenStats ? '50%' : `${val}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {!compact && (
        <div className="space-y-2 pt-3 border-t border-white/10">
          <div className="text-xs leading-relaxed bg-slate-900/75 p-2.5 rounded-xl border border-slate-700/70">
            <span className="font-bold text-emerald-400">विशेष शक्ति: </span>
            <span className="text-slate-200">{king.passive[level]}</span>
          </div>
          <div className="text-xs leading-relaxed bg-rose-950/60 p-2.5 rounded-xl border border-rose-500/30 text-rose-200">
            {king.trap}
          </div>
          {onOpenChapter && (
            <button
              type="button"
              onClick={() => onOpenChapter(king.topicId)}
              className="w-full mt-1 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition"
            >
              📖 संबंधित अध्याय खोलें →
            </button>
          )}
        </div>
      )}
    </div>
  );
};
