import React, { useEffect, useRef, useState } from 'react';
import { KINGS_RPG } from '../data/kingsRpg';
import { getDynastyById } from '../data/dynasties';
import type {
  AppState,
  ExamLevel,
  HighlightCategory,
  MistakeItem,
  PuzzleItem,
  TabId,
  Topic,
} from '../types';
import { calculateChapterMastery, emptyTopicProgress } from '../utils/mastery';
import { stripHtmlTags } from '../utils/hyperlinks';
import { KingRpgCard } from './KingRpgCard';
import { RichText } from './RichText';
import { VisualDecoder } from './VisualDecoder';

interface TopicWorkspaceProps {
  topic: Topic;
  state: AppState;
  activeTab: TabId;
  activeLevel: ExamLevel;
  hlFilter: HighlightCategory;
  onBackHome: () => void;
  onChangeTab: (tab: TabId) => void;
  onChangeLevel: (level: ExamLevel) => void;
  onChangeHlFilter: (filter: HighlightCategory) => void;
  onToggleMastered: (topicId: string) => void;
  onOpenWiki: (wikiId: string) => void;
  onOpenRpgArena: (kingId?: string) => void;
  onAddSrsItem: (topicTitle: string, text: string) => void;
  onAddDiaryItem: (topicTitle: string, level: ExamLevel, html: string) => void;
  onSaveFeynman: (topicId: string, note: string) => void;
  onQuizAttempt: (
    topicId: string,
    key: string,
    isCorrect: boolean,
    mistake: Omit<MistakeItem, 'id'>
  ) => void;
  onPyqAttempt: (
    topicId: string,
    pyqIdx: number,
    isCorrect: boolean,
    mistake: Omit<MistakeItem, 'id'>
  ) => void;
  onCompleteGame: (
    topicId: string,
    game: 'puzzleDone' | 'trapDone' | 'bossDone' | 'wireDone',
    xpAmount: number,
    successMessage: string
  ) => void;
  onShowToast: (msg: string) => void;
}

const TABS_LIST: { id: TabId; label: string }[] = [
  { id: 'dynasty', label: '👑 वंश परिचय' },
  { id: 'story', label: '📜 कहानी' },
  { id: 'notes', label: '📝 स्मार्ट नोट्स' },
  { id: 'facts', label: '⚡ रैपिड फैक्ट्स' },
  { id: 'rpg', label: '⚔️ शासक RPG व ट्रम्प' },
  { id: 'figures', label: '🖼️ विज़ुअल डिकोडर' },
  { id: 'parallel', label: '🔀 समानांतर इतिहास' },
  { id: 'map', label: '🗺️ मैप स्लाइडर' },
  { id: 'logic', label: '🧠 तर्क व कारण' },
  { id: 'wire', label: '🔌 वायर-कनेक्ट' },
  { id: 'elim', label: '✂️ एलिमिनेशन लैब' },
  { id: 'whatif', label: '🔮 क्या होता यदि?' },
  { id: 'mains', label: '✍️ मेन्स उत्तर लेखन' },
  { id: 'feynman', label: '🗣️ फेनमैन सरल तकनीक' },
  { id: 'timeline', label: '⏳ टाइमलाइन' },
  { id: 'confusion', label: '⚠️ भ्रम निवारण' },
  { id: 'puzzle', label: '🧩 क्रोनोलॉजी पज़ल' },
  { id: 'trap', label: '🕵️ ट्रैप डिटेक्टर' },
  { id: 'boss', label: '👹 बॉस बैटल' },
  { id: 'quiz', label: '🎯 क्विज़' },
  { id: 'pyq', label: '🏆 विगत परीक्षा PYQs' },
];

const HL_FILTERS: { id: HighlightCategory; label: string; dot: string }[] = [
  { id: 'all', label: 'सभी रंग', dot: '🌈' },
  { id: 'date', label: 'तिथि', dot: '🟡' },
  { id: 'ruler', label: 'शासक', dot: '🔵' },
  { id: 'arch', label: 'स्थापत्य/स्थान', dot: '🟢' },
  { id: 'war', label: 'युद्ध', dot: '🔴' },
  { id: 'upsc', label: 'UPSC अवधारणा', dot: '🟣' },
];

const LOGIC_OPTIONS: { code: 'A' | 'B' | 'C' | 'D'; label: string }[] = [
  { code: 'A', label: '(A) और (R) दोनों सत्य हैं, तथा (R), (A) की सही व्याख्या करता है।' },
  { code: 'B', label: '(A) और (R) दोनों सत्य हैं, परंतु (R), (A) की सही व्याख्या नहीं करता।' },
  { code: 'C', label: '(A) सत्य है, परंतु (R) असत्य है।' },
  { code: 'D', label: '(A) और (R) दोनों असत्य हैं।' },
];

function shuffleDeterministic<T>(items: T[]): T[] {
  if (items.length <= 2) return [...items].reverse();
  const order = [2, 5, 0, 4, 1, 3, 6, 7];
  const used = new Set<number>();
  const result: T[] = [];
  for (const idx of order) {
    if (idx < items.length && !used.has(idx)) {
      result.push(items[idx]);
      used.add(idx);
    }
  }
  for (let i = 0; i < items.length; i += 1) {
    if (!used.has(i)) result.push(items[i]);
  }
  return result;
}

interface StoryScene {
  id: string;
  title: string;
  paragraphs: string[];
}

function groupStoryIntoScenes(items: string[]): StoryScene[] {
  const scenes: StoryScene[] = [];
  let current: StoryScene | null = null;

  items.forEach((raw, idx) => {
    const trimmed = raw.trim();
    if (trimmed.startsWith('🔶')) {
      current = {
        id: `story-scene-${scenes.length + 1}`,
        title: trimmed.replace(/^🔶\s*/, ''),
        paragraphs: [],
      };
      scenes.push(current);
    } else {
      if (!current) {
        current = {
          id: `story-scene-${scenes.length + 1}`,
          title: `अध्याय कथा भाग ${idx + 1}`,
          paragraphs: [],
        };
        scenes.push(current);
      }
      current.paragraphs.push(raw);
    }
  });

  return scenes;
}

export const TopicWorkspace: React.FC<TopicWorkspaceProps> = ({
  topic,
  state,
  activeTab,
  activeLevel,
  hlFilter,
  onBackHome,
  onChangeTab,
  onChangeLevel,
  onChangeHlFilter,
  onToggleMastered,
  onOpenWiki,
  onOpenRpgArena,
  onAddSrsItem,
  onAddDiaryItem,
  onSaveFeynman,
  onQuizAttempt,
  onPyqAttempt,
  onCompleteGame,
  onShowToast,
}) => {
  const mastery = calculateChapterMastery(topic, state);
  const isMastered = state.masteredTopics.includes(topic.id);
  const prog = state.topicProgress[topic.id] ?? emptyTopicProgress();
  const dynastyInfo = getDynastyById(topic.dynastyId);

  // Audio playback
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Notes Cloze & Facts Recall Blur
  const [clozeActive, setClozeActive] = useState(false);
  const [recallActive, setRecallActive] = useState(false);

  // Map Slider
  const [mapIdx, setMapIdx] = useState(0);
  const [selectedPinId, setSelectedPinId] = useState<string>(topic.mapPins[0]?.id ?? '');

  // Wire Connect
  const [wireSelectedLeft, setWireSelectedLeft] = useState<string | null>(null);
  const [wireMatched, setWireMatched] = useState<string[]>([]);
  const [wireTimeLeft, setWireTimeLeft] = useState<number>(45);
  const [wireRightOrder, setWireRightOrder] = useState(() =>
    shuffleDeterministic(topic.wirePairs)
  );

  // Logic Assertion-Reason & Elimination Lab
  const [logicAnswers, setLogicAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [elimChosen, setElimChosen] = useState<Record<number, boolean>>({});

  // Mains draft & model toggle
  const [mainsDraft, setMainsDraft] = useState('');
  const [showMainsModel, setShowMainsModel] = useState(false);

  // Feynman local draft
  const [feynmanDraft, setFeynmanDraft] = useState(state.feynmanNotes[topic.id] ?? '');

  // Chronology Puzzle
  const [puzzleOrder, setPuzzleOrder] = useState<PuzzleItem[]>(() =>
    shuffleDeterministic(topic.puzzle)
  );
  const [puzzleTimeLeft, setPuzzleTimeLeft] = useState<number>(60);
  const [puzzleResult, setPuzzleResult] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Trap Detector
  const [trapIdx, setTrapIdx] = useState(0);
  const [trapTimeLeft, setTrapTimeLeft] = useState(10);
  const [trapSelection, setTrapSelection] = useState<{ idx: number; isRight: boolean } | null>(null);

  // Boss Battle
  const [bossHp, setBossHp] = useState(100);
  const [playerLives, setPlayerLives] = useState(3);
  const [bossCombo, setBossCombo] = useState(0);
  const [bossQIdx, setBossQIdx] = useState(0);
  const [bossLastFeedback, setBossLastFeedback] = useState<{
    chosen: number;
    correct: number;
    exp: string;
  } | null>(null);

  // Quiz & PYQ instant selection state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [pyqAnswers, setPyqAnswers] = useState<Record<number, number>>({});
  const [pyqFilter, setPyqFilter] = useState<'ALL' | 'SSC' | 'UPPSC' | 'UPSC'>('ALL');

  const timerRef = useRef<number | null>(null);

  // Reset per-topic transient states whenever topic.id changes
  useEffect(() => {
    setMapIdx(0);
    setSelectedPinId(topic.mapPins[0]?.id ?? '');
    setWireSelectedLeft(null);
    setWireMatched([]);
    setWireTimeLeft(45);
    setWireRightOrder(shuffleDeterministic(topic.wirePairs));
    setLogicAnswers({});
    setElimChosen({});
    setMainsDraft('');
    setShowMainsModel(false);
    setFeynmanDraft(state.feynmanNotes[topic.id] ?? '');
    setPuzzleOrder(shuffleDeterministic(topic.puzzle));
    setPuzzleTimeLeft(60);
    setPuzzleResult('idle');
    setTrapIdx(0);
    setTrapTimeLeft(10);
    setTrapSelection(null);
    setBossHp(100);
    setPlayerLives(3);
    setBossCombo(0);
    setBossQIdx(0);
    setBossLastFeedback(null);
    setQuizAnswers({});
    setPyqAnswers({});
    setPyqFilter('ALL');
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [topic.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Timers for Wire (30s), Puzzle (60s), Trap (10s)
  useEffect(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (activeTab === 'wire' && wireMatched.length < topic.wirePairs.length && wireTimeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setWireTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    } else if (activeTab === 'puzzle' && puzzleResult !== 'correct' && puzzleTimeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setPuzzleTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    } else if (activeTab === 'trap' && trapSelection === null && trapTimeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTrapTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [activeTab, wireMatched.length, topic.wirePairs.length, wireTimeLeft, puzzleResult, puzzleTimeLeft, trapSelection, trapTimeLeft]);

  const speakText = (rawText: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onShowToast('आपके ब्राउज़र में ऑडियो स्पीच समर्थित नहीं है।');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(stripHtmlTags(rawText));
    utterance.lang = 'hi-IN';
    utterance.rate = speechRate;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const handleWireRightClick = (pairId: string) => {
    if (!wireSelectedLeft) {
      onShowToast('पहले बाईं ओर से एक बिंदु चुनें।');
      return;
    }
    if (wireTimeLeft === 0) {
      onShowToast('समय समाप्त! पुनः प्रयास करें दबाएँ।');
      return;
    }
    if (wireSelectedLeft === pairId) {
      const updated = [...wireMatched, pairId];
      setWireMatched(updated);
      setWireSelectedLeft(null);
      if (updated.length === topic.wirePairs.length) {
        onCompleteGame(topic.id, 'wireDone', 30, '🎉 सभी जोड़ियाँ सफलतापूर्वक जुड़ गईं! (+30 XP)');
      }
    } else {
      onShowToast('❌ गलत जोड़ी! ध्यान से पुनः मिलान करें।');
      setWireSelectedLeft(null);
    }
  };

  const movePuzzleItem = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= puzzleOrder.length) return;
    const copy = [...puzzleOrder];
    const tmp = copy[idx];
    copy[idx] = copy[targetIdx];
    copy[targetIdx] = tmp;
    setPuzzleOrder(copy);
    setPuzzleResult('idle');
  };

  const verifyPuzzle = () => {
    const isCorrect = puzzleOrder.every((item, idx) => item.id === topic.puzzle[idx]?.id);
    if (isCorrect) {
      setPuzzleResult('correct');
      onCompleteGame(topic.id, 'puzzleDone', 30, '🧩 सही कालानुक्रम! पज़ल हल हुई (+30 XP)');
    } else {
      setPuzzleResult('wrong');
      onShowToast('❌ क्रम अभी सही नहीं है — तिथियों के अनुसार पुनः व्यवस्थित करें।');
    }
  };

  const handleTrapChipClick = (idx: number) => {
    const currentTrap = topic.traps[trapIdx] ?? topic.traps[0];
    if (!currentTrap || trapSelection !== null) return;
    const isRight = idx === currentTrap.falseIdx;
    setTrapSelection({ idx, isRight });
    if (isRight) {
      onCompleteGame(topic.id, 'trapDone', 20, '🕵️ सटीक ट्रैप पकड़ा गया! (+20 XP)');
    } else {
      onShowToast('❌ यह हिस्सा सही है, गलत शब्द पहचानें!');
    }
  };

  const currentBossQuestions =
    topic.bossQuestions.length > 0 ? topic.bossQuestions : topic.quiz[activeLevel];
  const activeBossQ = currentBossQuestions[bossQIdx % currentBossQuestions.length];
  const bossDamagePerHit = Math.ceil(100 / Math.max(1, currentBossQuestions.length));

  const handleBossAnswer = (optIdx: number) => {
    if (bossHp <= 0 || playerLives <= 0 || bossLastFeedback !== null) return;
    const isCorrect = optIdx === activeBossQ.correct;
    setBossLastFeedback({ chosen: optIdx, correct: activeBossQ.correct, exp: activeBossQ.exp });
    if (isCorrect) {
      const nextCombo = bossCombo + 1;
      const dmg = bossDamagePerHit + (nextCombo >= 2 ? 15 : 0);
      const nextHp = Math.max(0, bossHp - dmg);
      setBossCombo(nextCombo);
      setBossHp(nextHp);
      if (nextHp === 0) {
        onCompleteGame(topic.id, 'bossDone', 50, '🏆 बॉस पराजित! आपने अध्याय बॉस बैटल जीता (+50 XP)');
      }
    } else {
      setBossCombo(0);
      setPlayerLives((prev) => Math.max(0, prev - 1));
    }
  };

  const restartBoss = () => {
    setBossHp(100);
    setPlayerLives(3);
    setBossCombo(0);
    setBossQIdx(0);
    setBossLastFeedback(null);
  };

  const topicKings = KINGS_RPG.filter((k) => topic.rpgIds.includes(k.id));
  const currentMapStep = topic.mapSteps[mapIdx] ?? topic.mapSteps[0];
  const currentPin =
    topic.mapPins.find((p) => p.id === selectedPinId) ??
    topic.mapPins.find((p) => p.id === currentMapStep?.activePin) ??
    topic.mapPins[0];

  const currentQuizList = topic.quiz[activeLevel] ?? [];
  const filteredPyqs =
    pyqFilter === 'ALL'
      ? topic.pyqs
      : topic.pyqs.filter((p) => p.exam.toUpperCase().includes(pyqFilter));

  return (
    <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5 space-y-5">
      {/* Workspace Header Card (non-sticky so it never collides on mobile) */}
      <section className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#11192E] border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-extrabold transition"
            >
              ← सभी अध्याय
            </button>
            <div>
              <h1 className="font-serif text-lg sm:text-2xl font-extrabold text-amber-700 dark:text-amber-400">
                {topic.title}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-300">{topic.sources[activeLevel]}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-extrabold text-amber-600 dark:text-amber-300 tabular-nums">
              मास्टरी: {mastery}%
            </span>
            <button
              type="button"
              onClick={() => onToggleMastered(topic.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                isMastered
                  ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              }`}
            >
              {isMastered ? '✅ अध्याय मास्टर्ड (हटाएँ)' : '✓ अध्याय मास्टर करें (+50 XP)'}
            </button>
          </div>
        </div>

        {/* 3-Level Switcher & Highlight Category Isolation */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="परीक्षा स्तर चुनें">
            {(
              [
                { id: 'level1', label: '🟢 Level-1 (SSC / NCERT)' },
                { id: 'level2', label: '🟡 Level-2 (UPPSC)' },
                { id: 'advance', label: '🔴 Advance (UPSC)' },
              ] as { id: ExamLevel; label: string }[]
            ).map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => onChangeLevel(lvl.id)}
                aria-pressed={activeLevel === lvl.id}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
                  activeLevel === lvl.id
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="रंग हाइलाइट फ़िल्टर">
            {HL_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onChangeHlFilter(f.id)}
                aria-pressed={hlFilter === f.id}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                  hlFilter === f.id
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {f.dot} {f.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* All 20 Tabs Navigation */}
      <div
        role="tablist"
        aria-label="अध्याय के 20 अध्ययन टैब"
        className="flex flex-wrap gap-1.5 p-2 rounded-2xl bg-white dark:bg-[#11192E] border border-slate-200 dark:border-slate-800"
      >
        {TABS_LIST.map((t) => {
          const isActive = activeTab === t.id;
          const isVisited = prog.visitedTabs.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-testid={`tab-${t.id}`}
              onClick={() => onChangeTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                isActive
                  ? 'bg-amber-500 text-slate-950 shadow font-extrabold'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <span>{t.label}</span>
              {isVisited && !isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Tab Content Panel */}
      <section
        role="tabpanel"
        className="rounded-2xl p-4 sm:p-6 bg-white dark:bg-[#11192E] border border-slate-200 dark:border-slate-800 shadow-lg min-h-[380px] text-slate-900 dark:text-slate-100"
      >
        {/* 0. DYNASTY OVERVIEW TAB */}
        {activeTab === 'dynasty' && (
          <div className="space-y-6">
            {dynastyInfo ? (
              <>
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-indigo-500/5 to-transparent border border-amber-500/35 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40">
                      👑 वंश परिचय (Dynasty Overview)
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/35">
                      कुल शासक: {dynastyInfo.totalRulers} • {dynastyInfo.period}
                    </span>
                  </div>
                  <h2 className="font-serif text-xl sm:text-2xl font-extrabold text-amber-700 dark:text-amber-300">
                    {dynastyInfo.name}
                  </h2>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {dynastyInfo.summary}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
                    <div className="p-3 rounded-xl bg-white/80 dark:bg-[#080D1A]/70 border border-slate-200 dark:border-slate-700">
                      <div className="text-slate-500 dark:text-slate-400 font-bold">संस्थापक</div>
                      <div className="font-extrabold text-slate-900 dark:text-white mt-0.5">{dynastyInfo.founder}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/80 dark:bg-[#080D1A]/70 border border-slate-200 dark:border-slate-700">
                      <div className="text-slate-500 dark:text-slate-400 font-bold">अंतिम शासक</div>
                      <div className="font-extrabold text-slate-900 dark:text-white mt-0.5">{dynastyInfo.lastRuler}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/80 dark:bg-[#080D1A]/70 border border-slate-200 dark:border-slate-700">
                      <div className="text-slate-500 dark:text-slate-400 font-bold">राजधानी</div>
                      <div className="font-extrabold text-slate-900 dark:text-white mt-0.5">{dynastyInfo.capital}</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-amber-300">
                    📌 वंश की प्रमुख परीक्षा-योग्य विशेषताएँ
                  </h3>
                  <ul className="space-y-2">
                    {dynastyInfo.keyHighlights.map((h, i) => (
                      <li key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-[#080D1A]/70 border border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200 flex gap-2.5">
                        <span className="font-black text-amber-600 dark:text-amber-400">{i + 1}.</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-amber-300">
                    📜 सभी {dynastyInfo.totalRulers} शासकों का संपूर्ण कालक्रम
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {dynastyInfo.rulers.map((r) => (
                      <div
                        key={r.order}
                        className={`p-3.5 rounded-xl border ${
                          r.topicId === topic.id
                            ? 'bg-amber-500/10 border-amber-500'
                            : 'bg-slate-50 dark:bg-[#080D1A]/70 border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                            {r.order}. {r.name}
                          </span>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                            {r.reign}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                          {r.note}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-500">इस अध्याय का वंश परिचय उपलब्ध नहीं है।</p>
            )}
          </div>
        )}

        {/* 1. STORY TAB */}
        {activeTab === 'story' && (() => {
          const scenes = groupStoryIntoScenes(topic.story[activeLevel] ?? []);
          return (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
                    📜 ऐतिहासिक कथा ({activeLevel === 'level1' ? 'Level-1' : activeLevel === 'level2' ? 'Level-2' : 'Advance'})
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {scenes.length} विस्तृत दृश्य • किसी भी रंगीन शब्द पर क्लिक कर विकि ज्ञानकोश खोलें
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                    {[0.8, 1.0, 1.25].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSpeechRate(r)}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          speechRate === r
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {r}x
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(topic.story[activeLevel].join(' '))}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    🔊 पूरी कथा सुनें
                  </button>
                  {isSpeaking && (
                    <button
                      type="button"
                      onClick={stopSpeech}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
                    >
                      ⏹ रोकें
                    </button>
                  )}
                </div>
              </div>

              {scenes.length > 1 && (
                <nav
                  aria-label="कथा दृश्य नेविगेशन"
                  className="flex flex-wrap items-center gap-1.5 pb-2"
                >
                  {scenes.map((scene, sIdx) => (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => {
                        document.getElementById(scene.id)?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold transition"
                    >
                      🔶 दृश्य {sIdx + 1}
                    </button>
                  ))}
                </nav>
              )}

              <div className="space-y-7">
                {scenes.map((scene) => (
                  <article
                    key={scene.id}
                    id={scene.id}
                    className="pb-6 border-b border-slate-200 dark:border-slate-800 last:border-b-0 last:pb-0 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-serif text-base sm:text-lg font-extrabold text-slate-900 dark:text-amber-300 flex items-start gap-2 leading-snug">
                        <span className="shrink-0 mt-0.5 text-amber-500" aria-hidden="true">
                          🔶
                        </span>
                        <span>{scene.title}</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => speakText(`${scene.title}. ${scene.paragraphs.join(' ')}`)}
                        className="shrink-0 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-300"
                      >
                        🔊 सुनें
                      </button>
                    </div>
                    <div className="space-y-3.5 text-[15px] sm:text-base leading-[1.9] text-slate-800 dark:text-slate-100">
                      {scene.paragraphs.map((para, pIdx) => (
                        <p key={pIdx}>
                          <RichText html={para} onOpenWiki={onOpenWiki} />
                        </p>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          );
        })()}

        {/* 2. SMART NOTES TAB */}
        {activeTab === 'notes' && (
          <div className={`space-y-4 ${clozeActive ? 'cloze-active' : ''}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
                  📝 स्मार्ट नोट्स व क्लोज़ रिकॉल टेस्ट ({topic.notes[activeLevel].length} बिंदु)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  क्लोज़ मोड चालू करने पर हाइलाइट किए गए मुख्य शब्द छिप जाते हैं — क्लिक करके उत्तर जांचें।
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setClozeActive((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                    clozeActive
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {clozeActive ? '👁️ क्लोज़ मोड बंद करें' : '🙈 क्लोज़ रिकॉल टेस्ट चालू करें'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAddDiaryItem(topic.title, activeLevel, topic.notes[activeLevel].join('<br/>'))
                  }
                  className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
                >
                  📓 डायरी में सेव करें
                </button>
              </div>
            </div>

            <ul className="space-y-3">
              {topic.notes[activeLevel].map((note, i) => (
                <li
                  key={i}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800 text-sm sm:text-base leading-relaxed"
                >
                  <RichText html={note} onOpenWiki={onOpenWiki} enableClozeToggle />
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 3. RAPID FACTS TAB */}
        {activeTab === 'facts' && (
          <div className={`space-y-4 ${recallActive ? 'recall-active' : ''}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
                  ⚡ रैपिड वन-लाइनर फैक्ट्स ({topic.facts[activeLevel].length} तथ्य)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  महत्वपूर्ण तथ्यों को 1-3-7-21 रिवीज़न प्रणाली में जोड़ें या एक्टिव रिकॉल ब्लर टेस्ट करें।
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRecallActive((v) => !v)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${
                  recallActive
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                }`}
              >
                {recallActive ? '👁️ सभी उत्तर दिखाएँ' : '🧠 एक्टिव रिकॉल ब्लर चालू करें'}
              </button>
            </div>

            <div className="space-y-2.5">
              {topic.facts[activeLevel].map((fact, i) => (
                <div
                  key={i}
                  className="recall-row flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800"
                >
                  <div className="text-sm sm:text-base leading-relaxed">
                    <RichText html={fact} onOpenWiki={onOpenWiki} enableRecallToggle />
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddSrsItem(topic.title, stripHtmlTags(fact))}
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    + 1-3-7-21 में जोड़ें
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. TOPIC RPG TAB (Fixed missing renderTopicRpgTab!) */}
        {activeTab === 'rpg' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
                  ⚔️ अध्याय शासक RPG कार्ड्स व तुलना
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {activeLevel === 'level1'
                    ? 'Level-1 प्रमुख शक्ति व उपाधियाँ'
                    : activeLevel === 'level2'
                      ? 'Level-2 कूटनीति व सैन्य संघर्ष'
                      : 'Advance संस्थागत एवं संप्रभुता विश्लेषण'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenRpgArena(topicKings[0]?.id)}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold shadow"
              >
                🎮 5-राउंड ट्रम्प बैटल शुरू करें →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {topicKings.map((king) => (
                <KingRpgCard key={king.id} king={king} level={activeLevel} />
              ))}
            </div>
          </div>
        )}

        {/* 5. FIGURES VISUAL DECODER TAB (Fixed missing renderFiguresTab!) */}
        {activeTab === 'figures' && (
          <VisualDecoder figureData={topic.figureData} level={activeLevel} onOpenWiki={onOpenWiki} />
        )}

        {/* 6. PARALLEL HISTORY TAB */}
        {activeTab === 'parallel' && (
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
              🔀 समानांतर इतिहास (उत्तर भारत • दक्षिण भारत • विश्व)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-amber-300">
                    <th className="p-3 border border-slate-200 dark:border-slate-700">कालखंड</th>
                    <th className="p-3 border border-slate-200 dark:border-slate-700">उत्तर भारत</th>
                    <th className="p-3 border border-slate-200 dark:border-slate-700">दक्षिण भारत</th>
                    <th className="p-3 border border-slate-200 dark:border-slate-700">विश्व परिदृश्य</th>
                  </tr>
                </thead>
                <tbody>
                  {topic.parallel[activeLevel].map((row, idx) => (
                    <tr key={idx} className="bg-slate-50 dark:bg-[#0B1222]">
                      <td className="p-3 border border-slate-200 dark:border-slate-700 font-bold text-amber-700 dark:text-amber-300 whitespace-nowrap">
                        {row.period}
                      </td>
                      <td className="p-3 border border-slate-200 dark:border-slate-700">
                        <RichText html={row.north} onOpenWiki={onOpenWiki} />
                      </td>
                      <td className="p-3 border border-slate-200 dark:border-slate-700">
                        <RichText html={row.south} onOpenWiki={onOpenWiki} />
                      </td>
                      <td className="p-3 border border-slate-200 dark:border-slate-700">
                        <RichText html={row.global} onOpenWiki={onOpenWiki} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 7. MAP SLIDER TAB */}
        {activeTab === 'map' && currentMapStep && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
                🗺️ ऐतिहासिक मानचित्र व अभियान टाइम-स्लाइडर
              </h2>
              <span className="px-3 py-1 rounded-full bg-amber-500 text-slate-950 text-xs font-extrabold">
                {currentMapStep.year} — {currentMapStep.title}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-700 aspect-[340/260]">
                <svg viewBox="0 0 340 260" className="w-full h-full" aria-label="ऐतिहासिक भारत मानचित्र">
                  <rect width="340" height="260" fill="#0b1325" />
                  {/* Stylized Indian subcontinent outline */}
                  <path
                    d="M75,45 L145,30 L215,50 L275,90 L265,135 L210,165 L180,238 L145,235 L110,175 L82,135 L65,85 Z"
                    fill="#162238"
                    stroke="#334155"
                    strokeWidth="2"
                  />
                  {/* Territory Polygon */}
                  <polygon
                    points={currentMapStep.poly}
                    fill="rgba(245, 158, 11, 0.28)"
                    stroke="#F59E0B"
                    strokeWidth="2"
                  />
                  {/* Campaign Route */}
                  <path
                    d={currentMapStep.route}
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="2.5"
                    className="campaign-route"
                  />
                  {/* Pins */}
                  {topic.mapPins.map((pin) => {
                    const isAct = pin.id === currentMapStep.activePin || pin.id === selectedPinId;
                    return (
                      <g
                        key={pin.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedPinId(pin.id)}
                      >
                        <circle
                          cx={pin.x}
                          cy={pin.y}
                          r={isAct ? 8 : 5.5}
                          fill={isAct ? '#FBBF24' : '#F43F5E'}
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                        <text
                          x={pin.x}
                          y={pin.y - 11}
                          textAnchor="middle"
                          fill="#F8FAFC"
                          fontSize="9"
                          fontWeight="bold"
                        >
                          {pin.name.split(' ')[0]}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700 space-y-2">
                  <label htmlFor="map-step-slider" className="block text-xs font-extrabold text-amber-600 dark:text-amber-300">
                    अभियान वर्ष बदलें ({mapIdx + 1} / {topic.mapSteps.length}):
                  </label>
                  <input
                    id="map-step-slider"
                    type="range"
                    min={0}
                    max={Math.max(0, topic.mapSteps.length - 1)}
                    value={mapIdx}
                    onChange={(e) => {
                      const idx = Number(e.target.value);
                      setMapIdx(idx);
                      const nextStep = topic.mapSteps[idx];
                      if (nextStep) setSelectedPinId(nextStep.activePin);
                    }}
                    className="w-full accent-amber-500"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {topic.mapSteps.map((s, idx) => (
                      <button
                        key={s.year}
                        type="button"
                        onClick={() => {
                          setMapIdx(idx);
                          setSelectedPinId(s.activePin);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                          mapIdx === idx
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {s.year}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 text-sm leading-relaxed">
                  <RichText html={currentMapStep.summary[activeLevel]} onOpenWiki={onOpenWiki} />
                </div>

                {/* Clickable Pin Cards */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-400">प्रमुख ऐतिहासिक केंद्र:</div>
                  <div className="flex flex-wrap gap-2">
                    {topic.mapPins.map((pin) => (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={() => setSelectedPinId(pin.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                          currentPin?.id === pin.id
                            ? 'bg-sky-600 text-white border-sky-500'
                            : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        📍 {pin.name}
                      </button>
                    ))}
                  </div>
                  {currentPin && (
                    <p className="text-xs sm:text-sm p-3 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800">
                      <strong>{currentPin.name}:</strong> {currentPin.desc}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 8. LOGIC TAB */}
        {activeTab === 'logic' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
                🧠 UPSC तर्क व कारण (कथन-कारण अभ्यास व विश्लेषण)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                कथन (A) और कारण (R) के बीच तार्किक संबंध परखें — गलत व्याख्या पहचानना UPSC Prelims की कुंजी है।
              </p>
            </div>

            {topic.logicChallenges && topic.logicChallenges.length > 0 && (
              <div className="space-y-4">
                {topic.logicChallenges.map((ch, cIdx) => {
                  const chosen = logicAnswers[cIdx];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={cIdx}
                      className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#0B1222] border border-indigo-500/35 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black px-2.5 py-0.5 rounded bg-indigo-600 text-white">
                          कथन-कारण अभ्यास #{cIdx + 1}
                        </span>
                        {answered && (
                          <span
                            className={`text-xs font-extrabold ${
                              chosen === ch.correctCode
                                ? 'text-emerald-600 dark:text-emerald-300'
                                : 'text-rose-600 dark:text-rose-300'
                            }`}
                          >
                            {chosen === ch.correctCode ? '✅ सटीक तर्क!' : `❌ सही कूट: ${ch.correctCode}`}
                          </span>
                        )}
                      </div>

                      <div className="space-y-2 text-sm sm:text-base">
                        <p className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold">
                          {ch.assertion}
                        </p>
                        <p className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 font-semibold">
                          {ch.reason}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {LOGIC_OPTIONS.map((opt) => {
                          const isRight = opt.code === ch.correctCode;
                          const isPicked = chosen === opt.code;
                          return (
                            <button
                              key={opt.code}
                              type="button"
                              disabled={answered}
                              onClick={() =>
                                setLogicAnswers((prev) => ({ ...prev, [cIdx]: opt.code }))
                              }
                              className={`text-left p-3 rounded-xl border text-xs sm:text-sm font-bold transition ${
                                answered
                                  ? isRight
                                    ? 'bg-emerald-600 text-white border-emerald-500'
                                    : isPicked
                                      ? 'bg-rose-600 text-white border-rose-500'
                                      : 'bg-slate-200/70 dark:bg-slate-900 border-slate-300 dark:border-slate-700 opacity-70'
                                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:border-amber-400'
                              }`}
                            >
                              <span className="font-black mr-1.5">{opt.code}.</span>
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      {answered && (
                        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs sm:text-sm">
                          <strong>तार्किक व्याख्या:</strong> {ch.exp}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {topic.confusions.map((c, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-indigo-500/35 space-y-2"
                >
                  <div className="text-xs font-black text-indigo-600 dark:text-indigo-300">तार्किक आधार #{idx + 1}</div>
                  <h3 className="font-serif font-bold text-base">{c.title}</h3>
                  <p className="text-sm text-rose-700 dark:text-rose-300">{c.wrong}</p>
                  <p className="text-sm text-emerald-700 dark:text-emerald-300 font-semibold">{c.right}</p>
                </div>
              ))}
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 space-y-2 md:col-span-2">
                <div className="text-xs font-black text-amber-700 dark:text-amber-300">निष्कर्ष सूत्र (UPSC Prelims Logic)</div>
                <p className="text-sm leading-relaxed">{topic.elimLab.conclusion}</p>
              </div>
            </div>
          </div>
        )}

        {/* 9. WIRE CONNECT TAB */}
        {activeTab === 'wire' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
                  🔌 वायर-कनेक्ट (सही जोड़ी मिलाएँ)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  पहले बाईं तरफ से एक बिंदु चुनें, फिर दाईं ओर उसके सही मिलान पर क्लिक करें ({wireMatched.length}/{topic.wirePairs.length} जुड़े)।
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-xl text-xs font-extrabold tabular-nums ${
                    wireTimeLeft <= 8
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-amber-300'
                  }`}
                >
                  ⏳ {wireTimeLeft}s
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setWireMatched([]);
                    setWireSelectedLeft(null);
                    setWireTimeLeft(45);
                  }}
                  className="px-3 py-1 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
                >
                  🔄 रीसेट
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2.5">
                {topic.wirePairs.map((pair) => {
                  const isDone = wireMatched.includes(pair.id);
                  const isSel = wireSelectedLeft === pair.id;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={isDone}
                      onClick={() => setWireSelectedLeft(pair.id)}
                      className={`w-full text-left p-3.5 rounded-xl border text-sm font-bold transition ${
                        isDone
                          ? 'bg-emerald-600/20 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                          : isSel
                            ? 'bg-amber-500 text-slate-950 border-amber-400'
                            : 'bg-slate-50 dark:bg-[#0B1222] border-slate-200 dark:border-slate-700 hover:border-amber-400'
                      }`}
                    >
                      {isDone ? '✅ ' : '🔘 '}
                      {pair.left}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                {wireRightOrder.map((pair) => {
                  const isDone = wireMatched.includes(pair.id);
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={isDone}
                      onClick={() => handleWireRightClick(pair.id)}
                      className={`w-full text-left p-3.5 rounded-xl border text-sm font-bold transition ${
                        isDone
                          ? 'bg-emerald-600/20 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-50 dark:bg-[#0B1222] border-slate-200 dark:border-slate-700 hover:border-sky-400'
                      }`}
                    >
                      {isDone ? '🔗 ' : '⚡ '}
                      {pair.right}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 10. ELIMINATION LAB TAB */}
        {activeTab === 'elim' && (
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
              ✂️ एलिमिनेशन लैब (गलत विकल्प काटें)
            </h2>
            <p className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700 font-bold text-sm sm:text-base">
              {topic.elimLab.question}
            </p>
            <div className="space-y-2.5">
              {topic.elimLab.options.map((opt, idx) => {
                const picked = elimChosen[idx];
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setElimChosen((prev) => ({ ...prev, [idx]: true }))}
                    className={`w-full text-left p-4 rounded-xl border transition ${
                      picked
                        ? opt.isCorrect
                          ? 'bg-emerald-600/15 border-emerald-500'
                          : 'bg-rose-600/15 border-rose-500'
                        : 'bg-slate-50 dark:bg-[#0B1222] border-slate-200 dark:border-slate-700 hover:border-amber-400'
                    }`}
                  >
                    <div className="font-bold text-sm sm:text-base">
                      {opt.label}: {opt.text}
                    </div>
                    {picked && (
                      <div
                        className={`mt-2 text-xs sm:text-sm font-semibold ${
                          opt.isCorrect ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {opt.reason}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 text-sm">
              <strong>सार:</strong> {topic.elimLab.conclusion}
            </div>
          </div>
        )}

        {/* 11. WHAT IF TAB */}
        {activeTab === 'whatif' && (
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
              🔮 वैकल्पिक इतिहास: क्या होता यदि?
            </h2>
            <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/35 text-sm sm:text-base font-bold">
              {topic.whatIf.scenario}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {topic.whatIf.outcomes.map((out, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700 space-y-1.5"
                >
                  <h3 className="font-serif font-bold text-amber-700 dark:text-amber-300">{out.title}</h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{out.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 12. MAINS WRITING TAB */}
        {activeTab === 'mains' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
                ✍️ UPSC / UPPSC मुख्य परीक्षा उत्तर लेखन फ्रेमवर्क
              </h2>
              {topic.mainsPrompt && (
                <button
                  type="button"
                  onClick={() => setShowMainsModel((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                    showMainsModel
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
                >
                  {showMainsModel ? '🙈 मॉडल उत्तर छिपाएँ' : '📄 मॉडल उत्तर संरचना देखें'}
                </button>
              )}
            </div>

            {topic.mainsPrompt && (
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/35 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                  <span className="px-2.5 py-0.5 rounded bg-amber-500 text-slate-950">
                    {topic.mainsPrompt.marks}
                  </span>
                  <span className="px-2.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                    शब्द सीमा: {topic.mainsPrompt.wordLimit}
                  </span>
                </div>
                <p className="font-serif font-bold text-sm sm:text-base leading-relaxed">
                  प्र. {topic.mainsPrompt.question}
                </p>

                {showMainsModel && (
                  <div className="pt-3 border-t border-amber-500/30 space-y-3 text-sm">
                    <div className="p-3 rounded-xl bg-white dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800">
                      <div className="font-extrabold text-amber-700 dark:text-amber-300 mb-1">
                        1. आदर्श भूमिका:
                      </div>
                      <p className="leading-relaxed">{topic.mainsPrompt.intro}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800">
                      <div className="font-extrabold text-sky-700 dark:text-sky-300 mb-1.5">
                        2. मुख्य विश्लेषणात्मक बिंदु:
                      </div>
                      <ul className="space-y-1.5 list-disc pl-5">
                        {topic.mainsPrompt.bodyPoints.map((pt, pIdx) => (
                          <li key={pIdx} className="leading-relaxed">
                            {pt}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800">
                      <div className="font-extrabold text-emerald-700 dark:text-emerald-300 mb-1">
                        3. संतुलित निष्कर्ष:
                      </div>
                      <p className="leading-relaxed">{topic.mainsPrompt.conclusion}</p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-400 mr-1">
                    अनिवार्य कीवर्ड्स:
                  </span>
                  {topic.mainsPrompt.keywords.map((kw, kIdx) => (
                    <span
                      key={kIdx}
                      className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700">
                <div className="font-extrabold text-amber-600 dark:text-amber-300 mb-1">1. भूमिका (25 शब्द)</div>
                <p>{topic.subtitle} का ऐतिहासिक संदर्भ व तिथि स्पष्ट करें।</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700">
                <div className="font-extrabold text-sky-600 dark:text-sky-300 mb-1">2. मुख्य भाग (100 शब्द)</div>
                <p>प्रशासनिक नीतियाँ, स्थापत्य योगदान व समकालीन चुनौतियाँ बिंदुओं में लिखें।</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700">
                <div className="font-extrabold text-emerald-600 dark:text-emerald-300 mb-1">3. निष्कर्ष (25 शब्द)</div>
                <p>दीर्घकालिक ऐतिहासिक प्रभाव एवं मूल्यांकन के साथ समाप्त करें।</p>
              </div>
            </div>
            <div>
              <label htmlFor="mains-practice" className="block text-xs font-bold mb-1.5">
                अभ्यास उत्तर यहाँ लिखें (150–200 शब्द मॉडल):
              </label>
              <textarea
                id="mains-practice"
                rows={5}
                value={mainsDraft}
                onChange={(e) => setMainsDraft(e.target.value)}
                placeholder="अपना मुख्य परीक्षा उत्तर यहाँ लिखें..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:border-amber-500"
              />
              <div className="flex justify-between items-center mt-2 text-xs text-slate-600 dark:text-slate-400">
                <span>शब्द संख्या: {mainsDraft.trim() ? mainsDraft.trim().split(/\s+/).length : 0}</span>
                <button
                  type="button"
                  onClick={() => {
                    if (!mainsDraft.trim()) {
                      onShowToast('कृपया पहले कुछ उत्तर लिखें।');
                      return;
                    }
                    onAddDiaryItem(topic.title, activeLevel, `<p>${mainsDraft.trim()}</p>`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-sky-600 text-white font-bold"
                >
                  📓 उत्तर डायरी में सेव करें
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 13. FEYNMAN TAB */}
        {activeTab === 'feynman' && (
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
              🗣️ फेनमैन सरल तकनीक (अपने शब्दों में सिखाएँ)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              किसी भी विषय को सरल भाषा में लिखकर समझाने से अवधारणा 100% पक्की हो जाती है और मास्टरी +10% बढ़ती है।
            </p>
            <textarea
              rows={5}
              value={feynmanDraft}
              onChange={(e) => setFeynmanDraft(e.target.value)}
              placeholder={`${topic.title} को 5 सरल वाक्यों में समझाइए...`}
              aria-label="फेनमैन सरल व्याख्या"
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:border-amber-500"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSaveFeynman(topic.id, feynmanDraft)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold"
              >
                💾 व्याख्या सेव करें (+15 XP)
              </button>
              <button
                type="button"
                onClick={() => speakText(feynmanDraft || topic.subtitle)}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold"
              >
                🔊 अपनी व्याख्या सुनें
              </button>
            </div>
          </div>
        )}

        {/* 14. TIMELINE TAB */}
        {activeTab === 'timeline' && (
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
              ⏳ प्रमुख घटनाक्रम (कालानुक्रम)
            </h2>
            <div className="space-y-3 border-l-2 border-amber-500 pl-4 ml-2">
              {topic.timeline[activeLevel].map((ev, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800"
                >
                  <span className="inline-block text-xs font-black px-2 py-0.5 rounded bg-amber-500 text-slate-950 mb-1">
                    {ev.y}
                  </span>
                  <h3 className="font-serif font-bold text-base">{ev.t}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{ev.d}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 15. CONFUSION BUSTER TAB */}
        {activeTab === 'confusion' && (
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
              ⚠️ परीक्षा भ्रम निवारण
            </h2>
            <div className="space-y-3">
              {topic.confusions.map((c, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700 space-y-2"
                >
                  <h3 className="font-serif font-bold text-base text-amber-700 dark:text-amber-300">{c.title}</h3>
                  <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-sm text-rose-800 dark:text-rose-300">
                    ❌ {c.wrong}
                  </div>
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-800 dark:text-emerald-300 font-semibold">
                    ✅ {c.right}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 16. CHRONOLOGY PUZZLE TAB */}
        {activeTab === 'puzzle' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
                  🧩 क्रोनोलॉजी पज़ल (तिथि के अनुसार ऊपर से नीचे सजाएँ)
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-extrabold tabular-nums">
                  ⏳ {puzzleTimeLeft}s
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPuzzleOrder(shuffleDeterministic(topic.puzzle));
                    setPuzzleTimeLeft(60);
                    setPuzzleResult('idle');
                  }}
                  className="px-3 py-1 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold"
                >
                  🔄 रीसेट
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {puzzleOrder.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700"
                >
                  <div className="text-sm font-bold">
                    <span className="text-amber-600 dark:text-amber-400 mr-2">#{idx + 1}</span>
                    {item.text}
                    {puzzleResult === 'correct' && (
                      <span className="ml-2 text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">
                        {item.year}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label={`${item.text} को ऊपर ले जाएं`}
                      onClick={() => movePuzzleItem(idx, -1)}
                      disabled={idx === 0}
                      className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 disabled:opacity-40 text-xs font-bold"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      aria-label={`${item.text} को नीचे ले जाएं`}
                      onClick={() => movePuzzleItem(idx, 1)}
                      disabled={idx === puzzleOrder.length - 1}
                      className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 disabled:opacity-40 text-xs font-bold"
                    >
                      ↓
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={verifyPuzzle}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-extrabold"
            >
              ✓ क्रम सत्यापित करें
            </button>
          </div>
        )}

        {/* 17. TRAP DETECTOR TAB */}
        {activeTab === 'trap' && topic.traps.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
                🕵️ एग्जाम ट्रैप डिटेक्टर (वाक्य में छिपा गलत शब्द पकड़ें)
              </h2>
              <span className="px-3 py-1 rounded-xl bg-rose-600 text-white text-xs font-extrabold tabular-nums">
                ⏳ {trapTimeLeft}s
              </span>
            </div>

            {(() => {
              const currentTrap = topic.traps[trapIdx] ?? topic.traps[0];
              return (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2 p-4 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700">
                    {currentTrap.chips.map((chip, cIdx) => {
                      const isFalseChip = cIdx === currentTrap.falseIdx;
                      const isPicked = trapSelection?.idx === cIdx;
                      return (
                        <button
                          key={cIdx}
                          type="button"
                          onClick={() => handleTrapChipClick(cIdx)}
                          className={`px-3.5 py-2 rounded-xl border text-sm font-bold transition ${
                            trapSelection
                              ? isFalseChip
                                ? 'bg-emerald-600 text-white border-emerald-500'
                                : isPicked
                                  ? 'bg-rose-600 text-white border-rose-500'
                                  : 'bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                              : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:border-amber-400'
                          }`}
                        >
                          {chip}
                        </button>
                      );
                    })}
                  </div>

                  {trapSelection && (
                    <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-sm space-y-2">
                      <div className="font-bold">
                        {trapSelection.isRight ? '✅ सटीक पहचान!' : '⚠️ सही सुधार देखें:'}
                      </div>
                      <p>{currentTrap.correction}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setTrapIdx((prev) => (prev + 1) % topic.traps.length);
                          setTrapTimeLeft(10);
                          setTrapSelection(null);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-extrabold"
                      >
                        अगला ट्रैप →
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* 18. BOSS BATTLE TAB */}
        {activeTab === 'boss' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-serif text-xl font-bold text-rose-600 dark:text-rose-400">
                👹 अध्याय बॉस बैटल
              </h2>
              <div className="flex items-center gap-3 text-xs font-extrabold">
                <span className="px-3 py-1 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-300 tabular-nums">
                  बॉस HP: {bossHp}%
                </span>
                <span className="px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                  जीवन: {'❤️'.repeat(playerLives) || '💀 0'}
                </span>
                {bossCombo > 1 && (
                  <span className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950">
                    🔥 {bossCombo}x कॉम्बो
                  </span>
                )}
              </div>
            </div>

            <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-600 to-amber-500 transition-all duration-300"
                style={{ width: `${bossHp}%` }}
              />
            </div>

            {bossHp <= 0 ? (
              <div className="p-6 rounded-2xl bg-emerald-500/15 border border-emerald-500 text-center space-y-3">
                <div className="text-2xl font-serif font-extrabold text-emerald-600 dark:text-emerald-300">
                  🏆 बॉस पराजित! शानदार विजय!
                </div>
                <button
                  type="button"
                  onClick={restartBoss}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
                >
                  🔄 पुनः बॉस बैटल खेलें
                </button>
              </div>
            ) : playerLives <= 0 ? (
              <div className="p-6 rounded-2xl bg-rose-500/15 border border-rose-500 text-center space-y-3">
                <div className="text-2xl font-serif font-extrabold text-rose-600 dark:text-rose-300">
                  💀 गेम ओवर! आपके सभी जीवन समाप्त हो गए
                </div>
                <button
                  type="button"
                  onClick={restartBoss}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
                >
                  🔄 पुनः प्रयास करें
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700 font-bold text-sm sm:text-base">
                  {activeBossQ.q}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeBossQ.opts.map((opt, idx) => {
                    const fb = bossLastFeedback;
                    const isPicked = fb?.chosen === idx;
                    const isRight = fb?.correct === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={fb !== null}
                        onClick={() => handleBossAnswer(idx)}
                        className={`p-3.5 rounded-xl border text-left text-sm font-bold transition ${
                          fb
                            ? isRight
                              ? 'bg-emerald-600 text-white border-emerald-500'
                              : isPicked
                                ? 'bg-rose-600 text-white border-rose-500'
                                : 'bg-slate-100 dark:bg-slate-900 border-slate-300 dark:border-slate-700 opacity-70'
                            : 'bg-slate-50 dark:bg-[#0B1222] border-slate-200 dark:border-slate-700 hover:border-amber-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {bossLastFeedback && (
                  <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/35 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm">{bossLastFeedback.exp}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setBossLastFeedback(null);
                        setBossQIdx((i) => i + 1);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-extrabold"
                    >
                      अगला वार →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 19. QUIZ TAB (No inline onclick bug, full Light/Dark contrast, Mistake Vault capture!) */}
        {activeTab === 'quiz' && (
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
              🎯 अभ्यास क्विज़ ({activeLevel === 'level1' ? 'Level-1' : activeLevel === 'level2' ? 'Level-2' : 'Advance'})
            </h2>
            <div className="space-y-4">
              {currentQuizList.map((qObj, qIdx) => {
                const qKey = `${activeLevel}_${qIdx}`;
                const chosen = quizAnswers[qKey];
                const answered = chosen !== undefined;
                return (
                  <div
                    key={qKey}
                    className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800 space-y-3"
                  >
                    <p className="font-bold text-sm sm:text-base">
                      प्र. {qIdx + 1}: {qObj.q}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {qObj.opts.map((opt, oIdx) => {
                        const isRight = oIdx === qObj.correct;
                        const isPicked = chosen === oIdx;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={answered}
                            onClick={() => {
                              setQuizAnswers((prev) => ({ ...prev, [qKey]: oIdx }));
                              onQuizAttempt(topic.id, qKey, isRight, {
                                source: `${topic.title} (${activeLevel})`,
                                question: qObj.q,
                                options: qObj.opts,
                                correct: qObj.correct,
                                explanation: qObj.exp,
                              });
                            }}
                            className={`text-left p-3 rounded-xl border text-sm font-bold transition ${
                              answered
                                ? isRight
                                  ? 'bg-emerald-600 text-white border-emerald-500'
                                  : isPicked
                                    ? 'bg-rose-600 text-white border-rose-500'
                                    : 'bg-slate-200/70 dark:bg-slate-900 border-slate-300 dark:border-slate-700 opacity-75'
                                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:border-amber-400'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs sm:text-sm">
                        <strong>व्याख्या:</strong> {qObj.exp}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 20. PYQ TAB (Exam Filter ALL/SSC/UPPSC/UPSC + Full contrast) */}
        {activeTab === 'pyq' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-serif text-xl font-bold text-amber-700 dark:text-amber-300">
                🏆 विगत परीक्षा प्रश्न (PYQs)
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(['ALL', 'SSC', 'UPPSC', 'UPSC'] as const).map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setPyqFilter(ex)}
                    className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                      pyqFilter === ex
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {ex === 'ALL' ? 'सभी परीक्षाएँ' : ex}
                  </button>
                ))}
              </div>
            </div>

            {filteredPyqs.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                इस श्रेणी ({pyqFilter}) के लिए कोई PYQ उपलब्ध नहीं है।
              </p>
            ) : (
              <div className="space-y-4">
                {filteredPyqs.map((pyq, idx) => {
                  const originalIdx = topic.pyqs.indexOf(pyq);
                  const chosen = pyqAnswers[originalIdx];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={idx}
                      className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black px-2.5 py-0.5 rounded bg-indigo-600 text-white">
                          {pyq.exam}
                        </span>
                      </div>
                      <p className="font-bold text-sm sm:text-base">{pyq.q}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {pyq.opts.map((opt, oIdx) => {
                          const isRight = oIdx === pyq.correct;
                          const isPicked = chosen === oIdx;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={answered}
                              onClick={() => {
                                setPyqAnswers((prev) => ({ ...prev, [originalIdx]: oIdx }));
                                onPyqAttempt(topic.id, originalIdx, isRight, {
                                  source: `${topic.title} (${pyq.exam})`,
                                  question: pyq.q,
                                  options: pyq.opts,
                                  correct: pyq.correct,
                                  explanation: pyq.exp,
                                });
                              }}
                              className={`text-left p-3 rounded-xl border text-sm font-bold transition ${
                                answered
                                  ? isRight
                                    ? 'bg-emerald-600 text-white border-emerald-500'
                                    : isPicked
                                      ? 'bg-rose-600 text-white border-rose-500'
                                      : 'bg-slate-200/70 dark:bg-slate-900 border-slate-300 dark:border-slate-700 opacity-75'
                                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:border-amber-400'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs sm:text-sm">
                          <strong>व्याख्या:</strong> {pyq.exp}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
};
