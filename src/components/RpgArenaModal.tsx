import React, { useState } from 'react';
import { KINGS_RPG } from '../data/kingsRpg';
import type { ExamLevel, KingStats } from '../types';
import { KingRpgCard, STAT_META } from './KingRpgCard';

interface RpgArenaModalProps {
  isOpen: boolean;
  initialKingId?: string;
  onClose: () => void;
  onOpenChapter: (topicId: string) => void;
  onBattleWon: () => void;
}

export const RpgArenaModal: React.FC<RpgArenaModalProps> = ({
  isOpen,
  initialKingId,
  onClose,
  onOpenChapter,
  onBattleWon,
}) => {
  const [mode, setMode] = useState<'deck' | 'battle'>('deck');
  const [arenaLevel, setArenaLevel] = useState<ExamLevel>('level1');
  const [rarityFilter, setRarityFilter] = useState<'ALL' | 'MYTHIC' | 'LEGENDARY' | 'EPIC'>('ALL');

  // 5-Round Trump Battle State
  const [round, setRound] = useState(1);
  const [playerScore, setPlayerScore] = useState(0);
  const [cpuScore, setCpuScore] = useState(0);
  const [playerIdx, setPlayerIdx] = useState(() => {
    const found = initialKingId ? KINGS_RPG.findIndex((k) => k.id === initialKingId) : 0;
    return found >= 0 ? found : 0;
  });
  const [cpuIdx, setCpuIdx] = useState(1);
  const [roundOutcome, setRoundOutcome] = useState<{
    statLabel: string;
    pVal: number;
    cVal: number;
    resultText: string;
  } | null>(null);
  const [xpAwardedThisBattle, setXpAwardedThisBattle] = useState(false);

  if (!isOpen) return null;

  const filteredDeck =
    rarityFilter === 'ALL'
      ? KINGS_RPG
      : KINGS_RPG.filter((k) => k.rarity === rarityFilter);

  const playerKing = KINGS_RPG[playerIdx % KINGS_RPG.length];
  const cpuKing = KINGS_RPG[cpuIdx % KINGS_RPG.length];

  const startFreshBattle = () => {
    setMode('battle');
    setRound(1);
    setPlayerScore(0);
    setCpuScore(0);
    const p = initialKingId ? Math.max(0, KINGS_RPG.findIndex((k) => k.id === initialKingId)) : 0;
    setPlayerIdx(p);
    setCpuIdx((p + 1) % KINGS_RPG.length);
    setRoundOutcome(null);
    setXpAwardedThisBattle(false);
  };

  const handlePlayStat = (statKey: keyof KingStats) => {
    if (roundOutcome || round > 5) return;
    const meta = STAT_META.find((s) => s.key === statKey)!;
    const pVal = playerKing.stats[statKey];
    const cVal = cpuKing.stats[statKey];

    let nextP = playerScore;
    let nextC = cpuScore;
    let resultText = '🤝 बराबरी (Draw)!';
    if (pVal > cVal) {
      nextP += 1;
      resultText = `🏆 आप जीते! (${playerKing.name}: ${pVal} vs ${cpuKing.name}: ${cVal})`;
    } else if (cVal > pVal) {
      nextC += 1;
      resultText = `💥 प्रतिद्वंद्वी जीता! (${pVal} vs ${cVal})`;
    }

    setPlayerScore(nextP);
    setCpuScore(nextC);
    setRoundOutcome({ statLabel: meta.label, pVal, cVal, resultText });

    if (round === 5 && nextP > nextC && !xpAwardedThisBattle) {
      setXpAwardedThisBattle(true);
      onBattleWon();
    }
  };

  const nextRound = () => {
    if (round >= 5) {
      setRound(6);
      return;
    }
    const nextR = round + 1;
    setRound(nextR);
    setPlayerIdx((i) => (i + 2) % KINGS_RPG.length);
    setCpuIdx((i) => (i + 3) % KINGS_RPG.length);
    setRoundOutcome(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="किंग्स RPG एरिना"
    >
      <div className="w-full max-w-6xl max-h-[92vh] rounded-2xl bg-white dark:bg-[#0D1526] border border-amber-500/45 shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-slate-100">
        {/* Top Header */}
        <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-[#11192E]">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-serif text-lg sm:text-xl font-extrabold text-amber-700 dark:text-amber-400">
              🃏 किंग्स RPG एरिना व 5-राउंड ट्रम्प बैटल
            </h2>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setMode('deck')}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                  mode === 'deck'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                📚 10 शासक डेक
              </button>
              <button
                type="button"
                onClick={startFreshBattle}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                  mode === 'battle'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                ⚔️ ट्रम्प बैटल खेलें
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="RPG एरिना बंद करें"
            className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold"
          >
            ✕ बंद करें
          </button>
        </div>

        {/* Subcontrols */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-100/80 dark:bg-[#080D1A]">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'level1', label: '🟢 Level-1' },
                { id: 'level2', label: '🟡 Level-2' },
                { id: 'advance', label: '🔴 Advance' },
              ] as { id: ExamLevel; label: string }[]
            ).map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setArenaLevel(lvl.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition ${
                  arenaLevel === lvl.id
                    ? 'bg-emerald-600 text-white shadow'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>

          {mode === 'deck' && (
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'MYTHIC', 'LEGENDARY', 'EPIC'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRarityFilter(r)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    rarityFilter === r
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {r === 'ALL' ? 'सभी (10)' : r}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {mode === 'deck' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDeck.map((king) => (
                <KingRpgCard
                  key={king.id}
                  king={king}
                  level={arenaLevel}
                  onOpenChapter={(topicId) => {
                    onClose();
                    onOpenChapter(topicId);
                  }}
                />
              ))}
            </div>
          ) : round > 5 ? (
            <div className="max-w-xl mx-auto p-6 rounded-2xl bg-slate-50 dark:bg-[#11192E] border border-amber-500 text-center space-y-4">
              <div className="text-3xl">{playerScore > cpuScore ? '🏆' : playerScore === cpuScore ? '🤝' : '⚔️'}</div>
              <h3 className="font-serif text-2xl font-extrabold text-amber-700 dark:text-amber-300">
                {playerScore > cpuScore
                  ? 'बैटल विजयी! (+60 XP)'
                  : playerScore === cpuScore
                    ? 'रोमांचक बराबरी!'
                    : 'CPU विजयी — फिर से चुनौती दें!'}
              </h3>
              <p className="text-sm font-bold">
                अंतिम स्कोर — आप: {playerScore} • CPU: {cpuScore}
              </p>
              <button
                type="button"
                onClick={startFreshBattle}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-extrabold"
              >
                🔄 नया 5-राउंड बैटल शुरू करें
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-100 dark:bg-[#11192E] border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-extrabold">
                <span>राउंड {round} / 5</span>
                <span className="text-emerald-600 dark:text-emerald-400">आप: {playerScore}</span>
                <span className="text-rose-600 dark:text-rose-400">CPU: {cpuScore}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <div>
                  <div className="text-xs font-black text-emerald-600 dark:text-emerald-400 mb-1.5">
                    🛡️ आपका कार्ड (हमले के लिए गुण चुनें)
                  </div>
                  <KingRpgCard
                    king={playerKing}
                    level={arenaLevel}
                    selectableStatMode
                    disabledStats={roundOutcome !== null}
                    onSelectStat={handlePlayStat}
                    compact
                  />
                </div>

                <div>
                  <div className="text-xs font-black text-rose-600 dark:text-rose-400 mb-1.5">
                    👹 प्रतिद्वंद्वी (CPU) कार्ड
                  </div>
                  <KingRpgCard
                    king={cpuKing}
                    level={arenaLevel}
                    hiddenStats={roundOutcome === null}
                    compact
                  />
                </div>
              </div>

              {roundOutcome && (
                <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-500 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm font-bold">
                    <span className="text-amber-700 dark:text-amber-300">[{roundOutcome.statLabel}] </span>
                    {roundOutcome.resultText}
                  </div>
                  <button
                    type="button"
                    onClick={nextRound}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold"
                  >
                    {round === 5 ? 'अंतिम परिणाम देखें →' : 'अगला राउंड →'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
