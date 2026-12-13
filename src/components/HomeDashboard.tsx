import React, { useState } from 'react';
import { DYNASTIES } from '../data/dynasties';
import { KINGS_RPG } from '../data/kingsRpg';
import type { AppState, Topic } from '../types';
import { calculateChapterMastery, TOTAL_WORKSPACE_TABS } from '../utils/mastery';

interface HomeDashboardProps {
  topics: Topic[];
  state: AppState;
  onSelectTopic: (topicId: string) => void;
  onOpenRpgArena: (kingId?: string) => void;
  onOpenWiki: (wikiId: string) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  topics,
  state,
  onSelectTopic,
  onOpenRpgArena,
  onOpenWiki,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({ slave: true, modern_1857: true, khilji: false });
  const [openOverview, setOpenOverview] = useState<Record<string, boolean>>({});
  const toggleFolder = (id: string) => setOpenFolders((p) => ({ ...p, [id]: !p[id] }));
  const toggleOverview = (id: string) => setOpenOverview((p) => ({ ...p, [id]: !p[id] }));

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTopics = normalizedQuery
    ? topics.filter(
        (t) =>
          t.title.toLowerCase().includes(normalizedQuery) ||
          t.subtitle.toLowerCase().includes(normalizedQuery) ||
          t.periodLabel.toLowerCase().includes(normalizedQuery)
      )
    : topics;

  return (
    <main className="max-w-7xl mx-auto px-3 sm:px-5 py-6 space-y-7">
      {/* Hero Banner */}
      <section className="rounded-3xl p-5 sm:p-8 bg-gradient-to-br from-amber-50 via-white to-indigo-50 dark:from-[#11192E] dark:via-[#0F172A] dark:to-[#1E1B4B] border border-amber-300/70 dark:border-amber-500/30 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40">
              ⚡ 20 टैब्स • 3 स्तर (SSC → UPPSC → UPSC) • हाइपरलिंक विकि
            </span>
            <h1 className="font-serif text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
              इतिहास को रटें नहीं — <span className="text-amber-600 dark:text-amber-400">मंथन</span> करें
            </h1>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              कहानी, मैप स्लाइडर, विज़ुअल डिकोडर, किंग्स RPG ट्रम्प कार्ड्स, क्लोज़ टेस्ट, बॉस बैटल और 26 इंटरलिंक्ड विकि लेखों के साथ संपूर्ण परीक्षा तैयारी।
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => onOpenRpgArena()}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-extrabold shadow transition"
              >
                ⚔️ किंग्स RPG ट्रम्प बैटल खेलें
              </button>
              <button
                type="button"
                onClick={() => onOpenWiki('qutubminar')}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold shadow transition"
              >
                🔗 विकि ज्ञानकोश खोलें
              </button>
            </div>
          </div>

          {/* Telemetry Stat Tiles */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
            <div className="p-3 sm:p-4 rounded-2xl bg-white/90 dark:bg-[#080D1A]/80 border border-slate-200 dark:border-slate-700 text-center">
              <div className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400 tabular-nums">
                {state.rpgWins}
              </div>
              <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 mt-0.5">
                RPG विजयी
              </div>
            </div>
            <div className="p-3 sm:p-4 rounded-2xl bg-white/90 dark:bg-[#080D1A]/80 border border-slate-200 dark:border-slate-700 text-center">
              <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                {state.masteredTopics.length}/{topics.length}
              </div>
              <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 mt-0.5">
                मास्टर्ड अध्याय
              </div>
            </div>
            <div className="p-3 sm:p-4 rounded-2xl bg-white/90 dark:bg-[#080D1A]/80 border border-slate-200 dark:border-slate-700 text-center">
              <div className="text-xl sm:text-2xl font-black text-sky-600 dark:text-sky-400 tabular-nums">
                {state.solvedCount}
              </div>
              <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 mt-0.5">
                सॉल्व्ड प्रश्न
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured RPG Strip */}
      <section aria-label="प्रमुख शासक RPG डेक" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg sm:text-xl font-bold text-slate-900 dark:text-amber-300">
            🃏 प्रमुख शासक RPG कार्ड्स (तुरंत तुलना व बैटल)
          </h2>
          <button
            type="button"
            onClick={() => onOpenRpgArena()}
            className="text-xs font-extrabold text-amber-700 dark:text-amber-400 hover:underline"
          >
            सभी 10 शासक देखें →
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
          {KINGS_RPG.slice(0, 5).map((king) => (
            <button
              key={king.id}
              type="button"
              onClick={() => onOpenRpgArena(king.id)}
              className="shrink-0 w-56 text-left p-3.5 rounded-2xl bg-white dark:bg-[#11192E] border border-slate-200 dark:border-slate-700 hover:border-amber-400 transition shadow-sm group"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300">
                  {king.rarity}
                </span>
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {king.reign}
                </span>
              </div>
              <div className="font-serif text-base font-bold text-slate-900 dark:text-white group-hover:text-amber-500 transition">
                {king.name}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                {king.titles}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Chapters Section + Search */}
      <section aria-label="अध्याय सूची" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            📚 पाठ्यक्रम अध्याय ({filteredTopics.length})
          </h2>
          <div className="relative w-full sm:w-80">
            <label htmlFor="chapter-search" className="sr-only">
              अध्याय खोजें
            </label>
            <input
              id="chapter-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="🔍 अध्याय, शासक या काल खोजें..."
              className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#11192E] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {filteredTopics.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-[#11192E] border border-slate-200 dark:border-slate-800 text-center space-y-2">
            <p className="text-base font-bold text-slate-700 dark:text-slate-300">
              "{searchQuery}" से संबंधित कोई अध्याय नहीं मिला।
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-extrabold"
            >
              खोज साफ़ करें
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {DYNASTIES.map((dyn) => {
              const dynTopics = filteredTopics.filter((t) => (t.dynastyId || 'other') === dyn.id);
              if (normalizedQuery && dynTopics.length === 0 && !dyn.name.toLowerCase().includes(normalizedQuery)) {
                return null;
              }
              const isOpen = normalizedQuery ? true : !!openFolders[dyn.id];
              const isOverviewOpen = !!openOverview[dyn.id];

              return (
                <div
                  key={dyn.id}
                  className="rounded-3xl bg-white dark:bg-[#0D1526] border-2 border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden"
                >
                  {/* Dynasty Folder Header */}
                  <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-500/10 via-indigo-500/5 to-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => toggleFolder(dyn.id)}
                      className="text-left flex items-start sm:items-center gap-3 flex-1"
                    >
                      <span className="text-2xl shrink-0">{isOpen ? '📂' : '📁'}</span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif text-lg sm:text-xl font-extrabold text-slate-900 dark:text-amber-300">
                            {dyn.name}
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30">
                            {dyn.period}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                            {dynTopics.length} अध्याय • कुल {dyn.totalRulers} शासक
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                          संस्थापक: <strong className="text-slate-800 dark:text-slate-200">{dyn.founder}</strong> • राजधानी: {dyn.capital}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleOverview(dyn.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                          isOverviewOpen
                            ? 'bg-amber-500 text-slate-950 border-amber-500'
                            : 'bg-white dark:bg-[#11192E] text-amber-700 dark:text-amber-300 border-amber-500/40 hover:border-amber-400'
                        }`}
                      >
                        👑 वंश परिचय ({dyn.totalRulers} शासक)
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFolder(dyn.id)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                      >
                        {isOpen ? 'छुपाएँ ▲' : 'खोलें ▼'}
                      </button>
                    </div>
                  </div>

                  {/* Extra Dynasty Overview Drawer */}
                  {isOverviewOpen && (
                    <div className="p-4 sm:p-5 border-t border-amber-500/25 bg-amber-50/40 dark:bg-[#080D1A]/75 space-y-4">
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {dyn.summary}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {dyn.rulers.map((r) => (
                          <div
                            key={r.order}
                            className="p-3 rounded-xl bg-white dark:bg-[#11192E] border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-1.5"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                                {r.order}. {r.name}
                              </span>
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                                {r.reign}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                              {r.note}
                            </p>
                            {r.topicId && (
                              <button
                                type="button"
                                onClick={() => onSelectTopic(r.topicId!)}
                                className="text-left text-[11px] font-extrabold text-amber-600 dark:text-amber-400 hover:underline mt-0.5"
                              >
                                अध्याय खोलें →
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Folder Topics Grid */}
                  {isOpen && (
                    <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800">
                      {dynTopics.length === 0 ? (
                        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#080D1A]/60 border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                          ⏳ इस वंश के अध्याय (जैसे जलालुद्दीन खिलजी, अलाउद्दीन खिलजी) जल्द जोड़े जाएंगे। ऊपर <strong>"👑 वंश परिचय"</strong> पर क्लिक कर संपूर्ण जानकारी देखें।
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                          {dynTopics.map((topic) => {
                            const mastery = calculateChapterMastery(topic, state);
                            return (
                              <button
                                key={topic.id}
                                type="button"
                                onClick={() => onSelectTopic(topic.id)}
                                data-testid={`chapter-card-${topic.id}`}
                                className="group w-full text-left rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0D1526] border-2 border-amber-500/45 hover:border-amber-400 shadow-lg hover:shadow-amber-500/10 transition flex flex-col justify-between gap-4"
                              >
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="px-3 py-1 rounded-lg text-xs font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/35">
                                      {topic.periodLabel}
                                    </span>
                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/35">
                                      {TOTAL_WORKSPACE_TABS}+1 टैब्स • 3 स्तर
                                    </span>
                                  </div>

                                  <div>
                                    <h3 className="font-serif text-xl sm:text-2xl font-extrabold text-amber-600 dark:text-amber-400 group-hover:text-amber-500 dark:group-hover:text-amber-300 transition leading-snug">
                                      {topic.title}
                                    </h3>
                                    <p className="text-sm text-slate-700 dark:text-slate-200 mt-1.5 leading-relaxed">
                                      {topic.subtitle}
                                    </p>
                                  </div>

                                  <div className="pt-1 space-y-1.5">
                                    <div className="flex items-center justify-between text-xs font-bold">
                                      <span className="text-slate-600 dark:text-slate-300">मास्टरी प्रगति</span>
                                      <span
                                        className="text-amber-600 dark:text-amber-400 font-extrabold tabular-nums"
                                        data-testid={`mastery-pct-${topic.id}`}
                                      >
                                        {mastery}%
                                      </span>
                                    </div>
                                    <div
                                      className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800/90 overflow-hidden"
                                      role="progressbar"
                                      aria-label={`${topic.title} मास्टरी प्रगति`}
                                      aria-valuenow={mastery}
                                      aria-valuemin={0}
                                      aria-valuemax={100}
                                    >
                                      <div
                                        className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 transition-all duration-500"
                                        style={{ width: `${mastery}%` }}
                                      />
                                    </div>
                                  </div>
                                </div>

                                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs font-bold">
                                  <span className="text-slate-700 dark:text-slate-300">
                                    🟢 SSC • 🟡 UPPSC • 🔴 UPSC
                                  </span>
                                  <span className="text-amber-600 dark:text-amber-400 font-extrabold group-hover:translate-x-0.5 transition-transform">
                                    अध्ययन शुरू करें →
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};
