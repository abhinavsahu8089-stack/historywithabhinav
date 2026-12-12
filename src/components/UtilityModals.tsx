import React, { useState } from 'react';
import { REELS_DECK } from '../data/kingsRpg';
import type { AppState } from '../types';
import { advanceSrsBucket, parseBackupJson } from '../utils/mastery';

interface UtilityModalsProps {
  activeModal: 'reels' | 'srs' | 'vault' | 'diary' | 'backup' | 'reward' | null;
  state: AppState;
  defaultState: AppState;
  onClose: () => void;
  onAwardXp: (amount: number, msg: string) => void;
  onUpdateState: (updater: (prev: AppState) => AppState) => void;
  onShowToast: (msg: string) => void;
}

export const UtilityModals: React.FC<UtilityModalsProps> = ({
  activeModal,
  state,
  defaultState,
  onClose,
  onAwardXp,
  onUpdateState,
  onShowToast,
}) => {
  const [reelIdx, setReelIdx] = useState(0);
  const [reelFlipped, setReelFlipped] = useState(false);
  const [srsFilter, setSrsFilter] = useState<'ALL' | 1 | 3 | 7 | 21>('ALL');
  const [backupText, setBackupText] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  if (!activeModal) return null;

  const currentReel = REELS_DECK[reelIdx % REELS_DECK.length];
  const filteredSrs =
    srsFilter === 'ALL' ? state.srsItems : state.srsItems.filter((s) => s.bucket === srsFilter);

  const handleAdvanceSrs = (id: string) => {
    const item = state.srsItems.find((s) => s.id === id);
    if (!item) return;
    const nextBucket = advanceSrsBucket(item.bucket);
    onUpdateState((prev) => ({
      ...prev,
      xp: prev.xp + 15,
      srsItems:
        nextBucket === null
          ? prev.srsItems.filter((s) => s.id !== id)
          : prev.srsItems.map((s) => (s.id === id ? { ...s, bucket: nextBucket } : s)),
    }));
    onShowToast(
      nextBucket === null
        ? '🏆 Day-21 पूर्ण! यह तथ्य स्थायी रूप से मास्टर्ड हो गया (+15 XP)'
        : `✅ बहुत बढ़िया! अब यह तथ्य Day-${nextBucket} रिवीज़न बकेट में चला गया (+15 XP)`
    );
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `itihas-manthan-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('💾 बैकअप फ़ाइल डाउनलोड हो गई!');
  };

  const handleImportJson = () => {
    const parsed = parseBackupJson(backupText, defaultState);
    if (!parsed) {
      onShowToast('❌ अमान्य JSON प्रारूप! कृपया सही बैकअप टेक्स्ट पेस्ट करें।');
      return;
    }
    onUpdateState(() => parsed);
    setBackupText('');
    onShowToast('✅ बैकअप सफलतापूर्वक रीस्टोर हो गया!');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-3xl max-h-[90vh] rounded-2xl bg-white dark:bg-[#0D1526] border border-amber-500/40 shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-slate-100">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-[#11192E]">
          <h2 className="font-serif text-lg font-extrabold text-amber-700 dark:text-amber-400">
            {activeModal === 'reels' && '📱 रैपिड रील्स स्वाइप'}
            {activeModal === 'srs' && '📅 1-3-7-21 स्पेस्ड रिपीटिशन'}
            {activeModal === 'vault' && '🔐 मिस्टेक वॉल्ट (गलत प्रश्नों का संग्रह)'}
            {activeModal === 'diary' && '📓 व्यक्तिगत डायरी व प्रिंट पुस्तिका'}
            {activeModal === 'backup' && '💾 डेटा बैकअप व रीस्टोर'}
            {activeModal === 'reward' && '🎉 20 मिनट फोकस पूर्ण — 10m रील पास अनलॉक्ड!'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="मोडल बंद करें"
            className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold"
          >
            ✕ बंद करें
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {/* REELS */}
          {activeModal === 'reels' && (
            <div className="space-y-4 text-center">
              <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/15 via-slate-100 to-indigo-500/15 dark:from-amber-500/15 dark:via-[#11192E] dark:to-indigo-500/15 border border-amber-500/40 space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-bold">
                  रील {reelIdx + 1} / {REELS_DECK.length} • {currentReel.topic}
                </span>
                <p className="font-serif text-lg sm:text-xl font-bold leading-relaxed">
                  {currentReel.q}
                </p>
                {reelFlipped ? (
                  <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-sm sm:text-base font-bold text-emerald-800 dark:text-emerald-300 animate-pop">
                    💡 उत्तर: {currentReel.a}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setReelFlipped(true);
                      onAwardXp(5, '⚡ रील उत्तर देखा (+5 XP)');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-extrabold"
                  >
                    👁️ उत्तर देखें (+5 XP)
                  </button>
                )}
              </div>

              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setReelIdx((i) => (i - 1 + REELS_DECK.length) % REELS_DECK.length);
                    setReelFlipped(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-extrabold"
                >
                  ← पिछली रील
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReelIdx((i) => (i + 1) % REELS_DECK.length);
                    setReelFlipped(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
                >
                  अगली रील →
                </button>
              </div>
            </div>
          )}

          {/* SRS 1-3-7-21 */}
          {activeModal === 'srs' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(['ALL', 1, 3, 7, 21] as const).map((b) => (
                  <button
                    key={String(b)}
                    type="button"
                    onClick={() => setSrsFilter(b)}
                    className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                      srsFilter === b
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {b === 'ALL' ? `सभी (${state.srsItems.length})` : `Day-${b}`}
                  </button>
                ))}
              </div>

              {filteredSrs.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  इस बकेट में कोई तथ्य शेष नहीं है। रैपिड फैक्ट्स टैब से नए तथ्य जोड़ें!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {filteredSrs.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#11192E] border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <span className="inline-block text-[11px] font-extrabold px-2 py-0.5 rounded bg-emerald-600 text-white mb-1">
                          Day-{item.bucket} • {item.topic}
                        </span>
                        <p className="text-sm">{item.text}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAdvanceSrs(item.id)}
                        className="shrink-0 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold"
                      >
                        {item.bucket === 21 ? '🏆 मास्टर पूर्ण' : `दोहराया → Day-${advanceSrsBucket(item.bucket)}`}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MISTAKE VAULT */}
          {activeModal === 'vault' && (
            <div className="space-y-3">
              {state.mistakeVault.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  शानदार! अभी तक कोई गलत उत्तर मिस्टेक वॉल्ट में दर्ज नहीं है।
                </p>
              ) : (
                state.mistakeVault.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-[#11192E] border border-rose-500/35 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-rose-600 dark:text-rose-300">{m.source}</span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateState((prev) => ({
                            ...prev,
                            mistakeVault: prev.mistakeVault.filter((x) => x.id !== m.id),
                          }))
                        }
                        className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        ✓ सुधर गया (हटाएँ)
                      </button>
                    </div>
                    <p className="font-bold text-sm">{m.question}</p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
                      सही उत्तर: {m.options[m.correct]}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{m.explanation}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* DIARY & PRINT */}
          {activeModal === 'diary' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold"
                >
                  🖨️ PDF / प्रिंट पुस्तिका बनाएँ
                </button>
              </div>
              <div id="print-booklet-area" className="space-y-3">
                {state.diaryItems.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    डायरी अभी खाली है। नोट्स या मेन्स टैब से महत्वपूर्ण अंश सेव करें!
                  </p>
                ) : (
                  state.diaryItems.map((d) => (
                    <div
                      key={d.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-[#11192E] border border-slate-200 dark:border-slate-700 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
                          {d.topic} • {d.level}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateState((prev) => ({
                              ...prev,
                              diaryItems: prev.diaryItems.filter((x) => x.id !== d.id),
                            }))
                          }
                          className="text-xs font-bold text-rose-600 dark:text-rose-400"
                        >
                          हटाएँ
                        </button>
                      </div>
                      <div
                        className="text-sm leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: d.html }}
                      />
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* BACKUP */}
          {activeModal === 'backup' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold"
                >
                  ⬇️ JSON बैकअप डाउनलोड करें
                </button>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="px-4 py-2 rounded-xl bg-rose-600/15 text-rose-700 dark:text-rose-300 border border-rose-500/40 text-xs font-extrabold"
                  >
                    ⚠️ प्रगति रीसेट करें
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateState(() => defaultState);
                        setConfirmReset(false);
                        onShowToast('सभी डेटा प्रारंभिक स्थिति में रीसेट हो गया।');
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-extrabold"
                    >
                      हां, रीसेट की पुष्टि करें
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold"
                    >
                      रद्द करें
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="backup-json-input" className="block text-xs font-bold">
                  बैकअप JSON यहाँ पेस्ट करके रीस्टोर करें:
                </label>
                <textarea
                  id="backup-json-input"
                  rows={5}
                  value={backupText}
                  onChange={(e) => setBackupText(e.target.value)}
                  placeholder='{"xp": ...}'
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#11192E] border border-slate-300 dark:border-slate-700 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={handleImportJson}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
                >
                  ⬆️ JSON से रीस्टोर करें
                </button>
              </div>
            </div>
          )}

          {/* REWARD PASS */}
          {activeModal === 'reward' && (
            <div className="text-center space-y-4 py-4">
              <div className="text-5xl">🏆</div>
              <h3 className="font-serif text-2xl font-extrabold text-amber-600 dark:text-amber-300">
                शाबाश! 20 मिनट फोकस सत्र पूर्ण (+40 XP)
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                अब आप 10 मिनट का रैपिड रील्स ब्रेक ले सकते हैं या अगले अध्याय पर आगे बढ़ सकते हैं।
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-sm font-extrabold"
              >
                अध्ययन जारी रखें →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
