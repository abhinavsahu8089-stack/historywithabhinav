import React, { useState } from 'react';
import type { ExamLevel, TopicFigureData } from '../types';
import { RichText } from './RichText';

interface VisualDecoderProps {
  figureData: TopicFigureData;
  level: ExamLevel;
  onOpenWiki: (wikiId: string) => void;
}

function DiagramSvg({ svgType }: { svgType: TopicFigureData['svgType'] }) {
  if (svgType === 'qutub_complex') {
    return (
      <svg viewBox="0 0 360 320" className="w-full h-full" aria-label="कुतुब मीनार परिसर आरेख">
        <defs>
          <linearGradient id="qutubSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        <rect width="360" height="320" rx="16" fill="url(#qutubSky)" />
        {/* Ground */}
        <rect x="0" y="275" width="360" height="45" fill="#1e1b18" />
        {/* Iron Pillar on right */}
        <rect x="274" y="205" width="12" height="70" rx="3" fill="#94a3b8" stroke="#cbd5e1" strokeWidth="1.5" />
        <rect x="266" y="198" width="28" height="8" rx="2" fill="#cbd5e1" />
        <text x="280" y="295" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="bold">लौह स्तंभ</text>
        {/* Quwwat Mosque arches on left */}
        <path d="M24 275V212h96v63z" fill="#7c2d12" stroke="#fdba74" strokeWidth="1.5" />
        <path d="M40 275v-38c0-14 22-14 22 0v38M76 275v-46c0-18 28-18 28 0v46" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
        <text x="72" y="295" textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="bold">कुव्वत-उल-इस्लाम</text>
        {/* Qutub Minar 5 tiers */}
        <polygon points="154,275 206,275 198,215 162,215" fill="#b45309" stroke="#fde68a" strokeWidth="1.5" />
        <polygon points="162,215 198,215 192,145 168,145" fill="#c2410c" stroke="#fde68a" strokeWidth="1.5" />
        <polygon points="168,145 192,145 188,95 172,95" fill="#d97706" stroke="#fde68a" strokeWidth="1.5" />
        <polygon points="172,95 188,95 185,42 175,42" fill="#f8fafc" stroke="#fbbf24" strokeWidth="1.5" />
        <rect x="158" y="212" width="44" height="5" rx="2" fill="#fbbf24" />
        <rect x="165" y="142" width="30" height="5" rx="2" fill="#fbbf24" />
        <rect x="170" y="92" width="20" height="4" rx="2" fill="#fbbf24" />
      </svg>
    );
  }

  if (svgType === 'iltutmish_coins') {
    return (
      <svg viewBox="0 0 360 320" className="w-full h-full" aria-label="इल्तुतमिश सिक्के और इक्ता आरेख">
        <rect width="360" height="320" rx="16" fill="#0f172a" />
        {/* Silver Tanka */}
        <circle cx="95" cy="95" r="52" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="3" />
        <circle cx="95" cy="95" r="44" fill="none" stroke="#334155" strokeDasharray="4 3" strokeWidth="1.5" />
        <text x="95" y="90" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="bold">चांदी का टंका</text>
        <text x="95" y="108" textAnchor="middle" fill="#1e293b" fontSize="10" fontWeight="bold">175 ग्रेन</text>
        {/* Copper Jital */}
        <circle cx="265" cy="95" r="44" fill="#b45309" stroke="#fbbf24" strokeWidth="3" />
        <circle cx="265" cy="95" r="36" fill="none" stroke="#fef3c7" strokeDasharray="3 3" strokeWidth="1.5" />
        <text x="265" y="92" textAnchor="middle" fill="#fef3c7" fontSize="12" fontWeight="bold">तांबे का जीतल</text>
        <text x="265" y="108" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="bold">1:48 अनुपात</text>
        {/* Iqta & Chahalgani */}
        <rect x="42" y="180" width="128" height="72" rx="12" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
        <text x="106" y="210" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="bold">इक्ता (भूमि) प्रणाली</text>
        <text x="106" y="230" textAnchor="middle" fill="#cbd5e1" fontSize="10">मुक्ता / इक्तादार</text>
        <rect x="190" y="180" width="128" height="72" rx="12" fill="#1e293b" stroke="#a855f7" strokeWidth="2" />
        <text x="254" y="210" textAnchor="middle" fill="#e9d5ff" fontSize="12" fontWeight="bold">चालीसा (चिहलगानी)</text>
        <text x="254" y="230" textAnchor="middle" fill="#cbd5e1" fontSize="10">40 तुर्क सरदार</text>
      </svg>
    );
  }

  if (svgType === 'razia_court') {
    return (
      <svg viewBox="0 0 360 320" className="w-full h-full" aria-label="रजिया सुल्तान दरबार आरेख">
        <rect width="360" height="320" rx="16" fill="#0f172a" />
        <path d="M40 280V90c0-40 280-40 280 0v190" fill="#1e1b4b" stroke="#818cf8" strokeWidth="2" />
        {/* Throne */}
        <rect x="140" y="140" width="80" height="68" rx="10" fill="#78350f" stroke="#fbbf24" strokeWidth="2.5" />
        <circle cx="180" cy="112" r="22" fill="#fde68a" stroke="#f59e0b" strokeWidth="2" />
        <path d="M162 96l8-12 10 8 10-8 8 12z" fill="#fbbf24" />
        <text x="180" y="178" textAnchor="middle" fill="#fef3c7" fontSize="11" fontWeight="bold">तख्त-ए-दिल्ली</text>
        {/* Two court pillars */}
        <rect x="52" y="160" width="76" height="60" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="90" y="194" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="bold">गैर-तुर्क गुट</text>
        <rect x="232" y="160" width="76" height="60" rx="10" fill="#0f172a" stroke="#fb7185" strokeWidth="1.5" />
        <text x="270" y="194" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="bold">भटिंडा / कैथल</text>
        <rect x="95" y="238" width="170" height="34" rx="8" fill="#1e293b" stroke="#34d399" strokeWidth="1.5" />
        <text x="180" y="259" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="bold">जमा मस्जिद • लाल वस्त्र न्याय</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 320" className="w-full h-full" aria-label="1857 की क्रांति आरेख">
      <rect width="360" height="320" rx="16" fill="#0f172a" />
      <rect x="20" y="20" width="320" height="280" rx="14" fill="#1e293b" stroke="#f43f5e" strokeWidth="2" strokeDasharray="6 4" />
      <path d="M90 120l90 45 90-55M180 165l40 60" stroke="#fbbf24" strokeWidth="3" fill="none" strokeDasharray="6 4" />
      <circle cx="90" cy="120" r="24" fill="#7f1d1d" stroke="#fda4af" strokeWidth="2" />
      <text x="90" y="124" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">मेरठ</text>
      <circle cx="180" cy="165" r="26" fill="#78350f" stroke="#fbbf24" strokeWidth="2" />
      <text x="180" y="169" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">दिल्ली</text>
      <circle cx="270" cy="110" r="24" fill="#312e81" stroke="#a5b4fc" strokeWidth="2" />
      <text x="270" y="114" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">लखनऊ</text>
      <circle cx="220" cy="235" r="24" fill="#064e3b" stroke="#6ee7b7" strokeWidth="2" />
      <text x="220" y="239" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">झाँसी</text>
    </svg>
  );
}

export const VisualDecoder: React.FC<VisualDecoderProps> = ({ figureData, level, onOpenWiki }) => {
  const [activeNum, setActiveNum] = useState<number>(figureData.hotspots[0]?.num ?? 1);
  const currentHotspot =
    figureData.hotspots.find((h) => h.num === activeNum) ?? figureData.hotspots[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-serif text-lg sm:text-xl font-bold text-amber-700 dark:text-amber-300">
            🖼️ {figureData.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{figureData.subtitle}</p>
        </div>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
          {figureData.hotspots.length} इंटरैक्टिव बिंदु
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive SVG Canvas */}
        <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-900 aspect-[360/320] shadow-lg">
          <DiagramSvg svgType={figureData.svgType} />

          {figureData.hotspots.map((spot) => {
            const isSelected = spot.num === currentHotspot?.num;
            const leftPct = (spot.x / 360) * 100;
            const topPct = (spot.y / 320) * 100;
            return (
              <button
                key={spot.num}
                type="button"
                aria-label={`बिंदु ${spot.num}: ${spot.label}`}
                aria-pressed={isSelected}
                onClick={() => setActiveNum(spot.num)}
                style={{ left: `${leftPct}%`, top: `${topPct}%`, transform: 'translate(-50%, -50%)' }}
                className={`absolute w-8 h-8 rounded-full font-extrabold text-xs flex items-center justify-center transition shadow-lg ${
                  isSelected
                    ? 'bg-amber-400 text-slate-950 ring-4 ring-amber-300/60 scale-110 z-20'
                    : 'bg-rose-600 hover:bg-amber-400 hover:text-slate-950 text-white border-2 border-white z-10'
                }`}
              >
                {!isSelected && (
                  <span
                    aria-hidden="true"
                    className="hotspot-pulse absolute -inset-1 rounded-full border-2 border-rose-400/70 pointer-events-none"
                  />
                )}
                <span className="relative z-10">{spot.num}</span>
              </button>
            );
          })}
        </div>

        {/* Hotspot Selector & Explanation */}
        <div className="lg:col-span-6 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {figureData.hotspots.map((spot) => {
              const isSelected = spot.num === currentHotspot?.num;
              return (
                <button
                  key={spot.num}
                  type="button"
                  onClick={() => setActiveNum(spot.num)}
                  className={`text-left px-3 py-2.5 rounded-xl border text-xs font-bold transition ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                  }`}
                >
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-900/20 dark:bg-black/40 mr-2 font-black">
                    {spot.num}
                  </span>
                  {spot.label}
                </button>
              );
            })}
          </div>

          {currentHotspot && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-100 dark:bg-slate-900/90 border border-amber-500/40 animate-pop space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded bg-amber-500 text-slate-950">
                  बिंदु #{currentHotspot.num}
                </span>
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {level === 'level1'
                    ? '🟢 Level-1 (SSC/NCERT)'
                    : level === 'level2'
                      ? '🟡 Level-2 (UPPSC)'
                      : '🔴 Advance (UPSC)'}
                </span>
              </div>
              <h4 className="font-serif text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {currentHotspot.label}
              </h4>
              <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                <RichText html={currentHotspot[level]} onOpenWiki={onOpenWiki} />
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
