import React, { useState } from 'react';
import { HYPERLINK_DB } from '../data/wikiDb';
import type { WikiEntry } from '../types';
import { RichText } from './RichText';

interface WikiModalProps {
  isOpen: boolean;
  wikiTabs: string[];
  activeWikiId: string;
  showIndex: boolean;
  onClose: () => void;
  onSelectWikiTab: (wikiId: string) => void;
  onCloseWikiTab: (wikiId: string) => void;
  onOpenWiki: (wikiId: string) => void;
  onToggleIndex: () => void;
}

const WIKI_CATEGORIES = ['ALL', 'युद्ध', 'साहित्य', 'स्थापत्य', 'अर्थव्यवस्था', 'भूगोल', 'संस्कृति', 'राजनीति'];

export const WikiModal: React.FC<WikiModalProps> = ({
  isOpen,
  wikiTabs,
  activeWikiId,
  showIndex,
  onClose,
  onSelectWikiTab,
  onCloseWikiTab,
  onOpenWiki,
  onToggleIndex,
}) => {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');

  if (!isOpen) return null;

  const entry: WikiEntry | undefined = HYPERLINK_DB[activeWikiId] ?? HYPERLINK_DB.tarain2;
  const allEntries = Object.values(HYPERLINK_DB);

  const filteredEntries = allEntries.filter((item) => {
    const matchesCat =
      catFilter === 'ALL' || item.category.includes(catFilter) || item.tags.some((t) => t.includes(catFilter));
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="हाइपरलिंक विकि ज्ञानकोश"
    >
      <div className="w-full max-w-5xl max-h-[92vh] rounded-2xl bg-white dark:bg-[#0D1526] border border-amber-500/40 shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-slate-100">
        {/* Modal Top Bar */}
        <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-[#11192E]">
          <div className="flex items-center gap-2">
            <span className="text-lg">🔗</span>
            <h2 className="font-serif text-base sm:text-lg font-extrabold text-amber-700 dark:text-amber-400">
              हाइपरलिंक विकि ज्ञानकोश ({allEntries.length} लेख)
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleIndex}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
            >
              {showIndex ? '📖 लेख देखें' : '📚 सभी 26 लेख सूची'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="विकि मोडल बंद करें"
              className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold"
            >
              ✕ बंद करें
            </button>
          </div>
        </div>

        {/* Open Multi-Tabs Bar */}
        {wikiTabs.length > 0 && (
          <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-slate-100 dark:bg-[#080D1A]">
            {wikiTabs.map((tabId) => {
              const item = HYPERLINK_DB[tabId];
              if (!item) return null;
              const isAct = tabId === activeWikiId && !showIndex;
              return (
                <div
                  key={tabId}
                  className={`shrink-0 flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold border ${
                    isAct
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-white dark:bg-[#11192E] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <button type="button" onClick={() => onSelectWikiTab(tabId)}>
                    {item.icon} {item.title.split('(')[0].trim()}
                  </button>
                  {wikiTabs.length > 1 && (
                    <button
                      type="button"
                      aria-label={`${item.title} टैब बंद करें`}
                      onClick={() => onCloseWikiTab(tabId)}
                      className="ml-1 opacity-75 hover:opacity-100"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {showIndex ? (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="🔍 विकि लेख खोजें (जैसे: रजिया, तराइन, इक्ता)..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#11192E] border border-slate-300 dark:border-slate-700 text-sm"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {WIKI_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      catFilter === cat
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {cat === 'ALL' ? 'सभी श्रेणियाँ' : cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredEntries.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenWiki(item.id)}
                    className="text-left p-3.5 rounded-xl bg-slate-50 dark:bg-[#11192E] border border-slate-200 dark:border-slate-700 hover:border-amber-400 transition space-y-1"
                  >
                    <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
                      {item.icon} {item.category}
                    </div>
                    <div className="font-serif font-bold text-sm text-slate-900 dark:text-white">
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {item.subtitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : entry ? (
            <div className="space-y-5">
              {/* Article Title & Tags */}
              <div className="space-y-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded bg-indigo-600 text-white">
                    {entry.icon} {entry.category}
                  </span>
                  {entry.tags.map((tg, i) => (
                    <span
                      key={i}
                      className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    >
                      #{tg}
                    </span>
                  ))}
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-extrabold text-amber-700 dark:text-amber-400">
                  {entry.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">{entry.subtitle}</p>
              </div>

              {/* Meta Box */}
              {entry.meta && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#11192E] border border-slate-200 dark:border-slate-800">
                    <span className="font-bold text-amber-600 dark:text-amber-300">तिथि: </span>
                    {entry.meta.date}
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#11192E] border border-slate-200 dark:border-slate-800">
                    <span className="font-bold text-sky-600 dark:text-sky-300">स्थान: </span>
                    {entry.meta.place}
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#11192E] border border-slate-200 dark:border-slate-800">
                    <span className="font-bold text-emerald-600 dark:text-emerald-300">परिणाम: </span>
                    {entry.meta.result}
                  </div>
                </div>
              )}

              {/* UNESCO Banner */}
              {entry.unescoBanner && (
                <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 space-y-1">
                  <div className="text-xs font-black text-emerald-700 dark:text-emerald-300">
                    🌍 {entry.unescoBanner.status} • {entry.unescoBanner.category}
                  </div>
                  <p className="text-sm">{entry.unescoBanner.detail}</p>
                </div>
              )}

              {/* Construction Phases */}
              {entry.constructionPhases && entry.constructionPhases.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-base text-amber-700 dark:text-amber-300">
                    🏗️ निर्माण चरण
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {entry.constructionPhases.map((cp, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-[#11192E] border border-slate-200 dark:border-slate-800 text-xs sm:text-sm space-y-1"
                      >
                        <div className="font-extrabold text-amber-700 dark:text-amber-300">
                          {cp.phase} ({cp.ruler})
                        </div>
                        <p>{cp.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Side A vs Side B */}
              {entry.sideA && entry.sideB && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[entry.sideA, entry.sideB].map((side, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-[#11192E] border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs sm:text-sm"
                    >
                      <h4 className="font-serif font-bold text-base text-amber-700 dark:text-amber-300">
                        {side.heading}
                      </h4>
                      <p><strong>नेतृत्व:</strong> {side.commander}</p>
                      <p><strong>ताकत:</strong> {side.strengths}</p>
                      <p><strong>रणनीति:</strong> {side.action}</p>
                      <p><strong>कमज़ोरी:</strong> {side.flaw}</p>
                      <p className="text-indigo-700 dark:text-indigo-300 font-semibold">
                        📖 {side.sourceText}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Social Condition / Complex History */}
              {entry.socialCondition && entry.socialCondition.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="font-serif font-bold text-base text-amber-700 dark:text-amber-300">
                    📌 प्रमुख पृष्ठभूमि व विश्लेषण
                  </h4>
                  <ul className="space-y-1.5 text-sm list-disc pl-5">
                    {entry.socialCondition.map((sc, i) => (
                      <li key={i}>
                        <RichText html={sc} onOpenWiki={onOpenWiki} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {entry.complexHistory && entry.complexHistory.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="font-serif font-bold text-base text-amber-700 dark:text-amber-300">
                    🏛️ परिसर व ऐतिहासिक संदर्भ
                  </h4>
                  <ul className="space-y-1.5 text-sm list-disc pl-5">
                    {entry.complexHistory.map((ch, i) => (
                      <li key={i}>
                        <RichText html={ch} onOpenWiki={onOpenWiki} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 6 Dimensions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { k: 'literature', label: '📚 साहित्य', val: entry.dimensions.literature },
                  { k: 'culture', label: '🎭 संस्कृति', val: entry.dimensions.culture },
                  { k: 'economy', label: '💰 अर्थव्यवस्था', val: entry.dimensions.economy },
                  { k: 'architecture', label: '🏛️ स्थापत्य', val: entry.dimensions.architecture },
                  { k: 'geography', label: '🗺️ भूगोल', val: entry.dimensions.geography },
                  { k: 'politics', label: '⚖️ राजनीति', val: entry.dimensions.politics },
                ].map((d) => (
                  <div
                    key={d.k}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#11192E] border border-slate-200 dark:border-slate-800 text-xs sm:text-sm space-y-1"
                  >
                    <div className="font-extrabold text-amber-700 dark:text-amber-300">{d.label}</div>
                    <p className="leading-relaxed">
                      <RichText html={d.val} onOpenWiki={onOpenWiki} />
                    </p>
                  </div>
                ))}
              </div>

              {/* Exam Takeaways */}
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 space-y-1.5">
                <div className="text-xs font-black text-amber-700 dark:text-amber-300">🎯 परीक्षा संक्षेप</div>
                <ul className="space-y-1 text-sm list-disc pl-5">
                  {entry.examTakeaways.map((et, i) => (
                    <li key={i}>
                      <RichText html={et} onOpenWiki={onOpenWiki} />
                    </li>
                  ))}
                </ul>
              </div>

              {/* Related Wiki Links */}
              {entry.relatedLinks.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-400">संबंधित लेख:</span>
                  {entry.relatedLinks.map((relId) => {
                    const rel = HYPERLINK_DB[relId];
                    if (!rel) return null;
                    return (
                      <button
                        key={relId}
                        type="button"
                        onClick={() => onOpenWiki(relId)}
                        className="px-3 py-1 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/35 text-xs font-bold hover:bg-indigo-600 hover:text-white transition"
                      >
                        {rel.icon} {rel.title.split('(')[0].trim()}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
