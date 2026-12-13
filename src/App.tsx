import { useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { HomeDashboard } from './components/HomeDashboard';
import { RpgArenaModal } from './components/RpgArenaModal';
import { TopicWorkspace } from './components/TopicWorkspace';
import { UtilityModals } from './components/UtilityModals';
import { WikiModal } from './components/WikiModal';
import { DEFAULT_STATE, STORAGE_KEY, TOPICS } from './data/topics';
import type {
  AppState,
  ExamLevel,
  HighlightCategory,
  MistakeItem,
  TabId,
} from './types';
import {
  computeDailyStreak,
  emptyTopicProgress,
  markTabVisited,
  parseBackupJson,
} from './utils/mastery';

function loadInitialState(): AppState {
  const todayStr = new Date().toISOString().slice(0, 10);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = parseBackupJson(raw, DEFAULT_STATE);
      if (parsed) {
        const streakInfo = computeDailyStreak(parsed.lastVisitDate, parsed.streak, todayStr);
        return {
          ...parsed,
          streak: streakInfo.streak,
          lastVisitDate: streakInfo.lastVisitDate,
        };
      }
    }
  } catch {
    // Ignore storage read errors in restricted iframes
  }
  return {
    ...DEFAULT_STATE,
    lastVisitDate: todayStr,
  };
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [activeTopicId, setActiveTopicId] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const topicParam = params.get('topic');
    if (topicParam && TOPICS.some((t) => t.id === topicParam)) {
      return topicParam;
    }
    if (params.get('autostart') === '1') {
      return TOPICS[0]?.id ?? null;
    }
    return null;
  });
  const [activeTab, setActiveTab] = useState<TabId>('story');
  const [activeLevel, setActiveLevel] = useState<ExamLevel>('level1');
  const [hlFilter, setHlFilter] = useState<HighlightCategory>('all');
  const [focusRunning, setFocusRunning] = useState(false);

  // Modals State
  const [wikiOpen, setWikiOpen] = useState(false);
  const [wikiTabs, setWikiTabs] = useState<string[]>(['tarain2']);
  const [activeWikiId, setActiveWikiId] = useState<string>('tarain2');
  const [wikiShowIndex, setWikiShowIndex] = useState(false);

  const [rpgOpen, setRpgOpen] = useState(false);
  const [rpgInitialKing, setRpgInitialKing] = useState<string | undefined>(undefined);

  const [utilityModal, setUtilityModal] = useState<
    'reels' | 'srs' | 'vault' | 'diary' | 'backup' | 'reward' | null
  >(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Mobile Hardware Back Button (popstate) + Double-Back-to-Exit Guard
  const tabHistoryRef = useRef<TabId[]>([]);
  const lastBackPressRef = useRef<number>(0);
  const isPoppingRef = useRef<boolean>(false);
  const guardArmedRef = useRef<boolean>(false);
  const navSnapshotRef = useRef({
    activeTopicId,
    activeTab,
    wikiOpen,
    rpgOpen,
    utilityModal,
  });
  navSnapshotRef.current = {
    activeTopicId,
    activeTab,
    wikiOpen,
    rpgOpen,
    utilityModal,
  };

  const pushNavGuard = () => {
    if (isPoppingRef.current) return;
    window.history.pushState({ itihasGuard: true, ts: Date.now() }, '');
    guardArmedRef.current = true;
  };

  useEffect(() => {
    window.history.replaceState({ itihasBase: true }, '');

    // Chrome Android requires User Activation before honoring pushState on Back press
    const armOnInteraction = () => {
      if (!guardArmedRef.current) {
        window.history.pushState({ itihasGuard: true, ts: Date.now() }, '');
        guardArmedRef.current = true;
      }
    };

    const onPopState = () => {
      const snap = navSnapshotRef.current;
      isPoppingRef.current = true;

      if (snap.utilityModal !== null) {
        setUtilityModal(null);
        window.history.pushState({ itihasGuard: true, ts: Date.now() }, '');
      } else if (snap.rpgOpen) {
        setRpgOpen(false);
        window.history.pushState({ itihasGuard: true, ts: Date.now() }, '');
      } else if (snap.wikiOpen) {
        setWikiOpen(false);
        window.history.pushState({ itihasGuard: true, ts: Date.now() }, '');
      } else if (snap.activeTopicId !== null) {
        if (tabHistoryRef.current.length > 0) {
          const prevTab = tabHistoryRef.current.pop()!;
          setActiveTab(prevTab);
        } else {
          setActiveTopicId(null);
        }
        window.history.pushState({ itihasGuard: true, ts: Date.now() }, '');
      } else {
        const now = Date.now();
        if (now - lastBackPressRef.current < 2500) {
          isPoppingRef.current = false;
          guardArmedRef.current = false;
          window.history.back();
          return;
        }
        lastBackPressRef.current = now;
        window.history.pushState({ itihasGuard: true, ts: Date.now() }, '');
        setToastMsg('⚠️ ऐप बंद करने के लिए एक बार फिर Back दबाएँ');
      }

      window.setTimeout(() => {
        isPoppingRef.current = false;
      }, 0);
    };

    window.addEventListener('pointerdown', armOnInteraction, { passive: true });
    window.addEventListener('keydown', armOnInteraction, { passive: true });
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('pointerdown', armOnInteraction);
      window.removeEventListener('keydown', armOnInteraction);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Sync Dark / Light class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state.theme]);

  // Sync Highlight isolation class on <body>
  useEffect(() => {
    const classes = ['hl-isolate-date', 'hl-isolate-ruler', 'hl-isolate-arch', 'hl-isolate-war', 'hl-isolate-upsc'];
    document.body.classList.remove(...classes);
    if (hlFilter !== 'all') {
      document.body.classList.add(`hl-isolate-${hlFilter}`);
    }
  }, [hlFilter]);

  // Focus Timer Loop
  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setState((prev) => {
        if (prev.focusSeconds <= 1) {
          setFocusRunning(false);
          setUtilityModal('reward');
          return {
            ...prev,
            focusSeconds: 20 * 60,
            xp: prev.xp + 40,
          };
        }
        return {
          ...prev,
          focusSeconds: prev.focusSeconds - 1,
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning]);

  const handleSelectTopic = (topicId: string) => {
    tabHistoryRef.current = [];
    if (!isPoppingRef.current) {
      window.history.pushState({ itihasNav: 'topic', topicId }, '');
    }
    setActiveTopicId(topicId);
    setActiveTab('story');
    setState((prev) => ({
      ...prev,
      topicProgress: markTabVisited(prev.topicProgress, topicId, 'story'),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeTab = (tab: TabId) => {
    if (tab !== activeTab && !isPoppingRef.current) {
      tabHistoryRef.current = [...tabHistoryRef.current, activeTab];
      window.history.pushState({ itihasNav: 'tab', tab }, '');
    }
    setActiveTab(tab);
    if (activeTopicId) {
      setState((prev) => ({
        ...prev,
        topicProgress: markTabVisited(prev.topicProgress, activeTopicId, tab),
      }));
    }
  };

  const handleToggleMastered = (topicId: string) => {
    setState((prev) => {
      const exists = prev.masteredTopics.includes(topicId);
      const nextMastered = exists
        ? prev.masteredTopics.filter((id) => id !== topicId)
        : [...prev.masteredTopics, topicId];
      return {
        ...prev,
        xp: exists ? prev.xp : prev.xp + 50,
        masteredTopics: nextMastered,
      };
    });
    const currentlyMastered = state.masteredTopics.includes(topicId);
    showToast(
      currentlyMastered
        ? 'अध्याय मास्टर्ड सूची से हटाया गया।'
        : '🎉 अध्याय सफलतापूर्वक मास्टर्ड! (+50 XP)'
    );
  };

  const handleOpenWiki = (wikiId: string) => {
    if (!wikiOpen) pushNavGuard();
    setWikiOpen(true);
    setWikiShowIndex(false);
    setActiveWikiId(wikiId);
    setWikiTabs((prev) => (prev.includes(wikiId) ? prev : [...prev, wikiId]));
  };

  const handleOpenWikiIndex = () => {
    if (!wikiOpen) pushNavGuard();
    setWikiOpen(true);
    setWikiShowIndex(true);
  };

  const handleCloseWikiTab = (wikiId: string) => {
    setWikiTabs((prev) => {
      const next = prev.filter((id) => id !== wikiId);
      if (activeWikiId === wikiId && next.length > 0) {
        setActiveWikiId(next[next.length - 1]);
      }
      return next;
    });
  };

  const handleAddSrsItem = (topicTitle: string, text: string) => {
    const exists = state.srsItems.some((item) => item.text === text);
    if (exists) {
      showToast('यह तथ्य पहले से 1-3-7-21 रिवीज़न सूची में जुड़ा हुआ है।');
      return;
    }
    setState((prev) => ({
      ...prev,
      srsItems: [
        {
          id: `srs_${Date.now()}`,
          bucket: 1,
          topic: topicTitle.split('(')[0].trim(),
          text,
        },
        ...prev.srsItems,
      ],
    }));
    showToast('✅ तथ्य Day-1 (1-3-7-21) रिवीज़न सूची में जोड़ दिया गया!');
  };

  const handleAddDiaryItem = (topicTitle: string, level: ExamLevel, html: string) => {
    const lvlName =
      level === 'level1' ? 'Level-1 (SSC)' : level === 'level2' ? 'Level-2 (UPPSC)' : 'Advance (UPSC)';
    setState((prev) => ({
      ...prev,
      diaryItems: [
        {
          id: `diary_${Date.now()}`,
          topic: topicTitle,
          level: lvlName,
          html,
        },
        ...prev.diaryItems,
      ],
    }));
    showToast('📓 मुख्य बिंदु आपकी डायरी में सेव हो गए!');
  };

  const handleSaveFeynman = (topicId: string, note: string) => {
    if (!note.trim()) {
      showToast('कृपया सेव करने से पहले कुछ वाक्य लिखें।');
      return;
    }
    const alreadyHad = (state.feynmanNotes[topicId] ?? '').trim().length >= 10;
    setState((prev) => ({
      ...prev,
      xp: alreadyHad ? prev.xp : prev.xp + 15,
      feynmanNotes: {
        ...prev.feynmanNotes,
        [topicId]: note.trim(),
      },
    }));
    showToast(alreadyHad ? '💾 फेनमैन व्याख्या अपडेट हुई!' : '💾 फेनमैन व्याख्या सेव हुई! (+15 XP)');
  };

  const handleQuizAttempt = (
    topicId: string,
    key: string,
    isCorrect: boolean,
    mistake: Omit<MistakeItem, 'id'>
  ) => {
    setState((prev) => {
      const prog = prev.topicProgress[topicId] ?? emptyTopicProgress();
      const alreadySolved = prog.solvedQuizKeys.includes(key);
      const nextSolvedKeys =
        isCorrect && !alreadySolved ? [...prog.solvedQuizKeys, key] : prog.solvedQuizKeys;

      const mistakeExists = prev.mistakeVault.some((m) => m.question === mistake.question);
      const nextVault =
        !isCorrect && !mistakeExists
          ? [{ ...mistake, id: `mv_${Date.now()}` }, ...prev.mistakeVault]
          : prev.mistakeVault;

      return {
        ...prev,
        xp: isCorrect && !alreadySolved ? prev.xp + 20 : prev.xp,
        solvedCount: prev.solvedCount + 1,
        mistakeVault: nextVault,
        topicProgress: {
          ...prev.topicProgress,
          [topicId]: {
            ...prog,
            solvedQuizKeys: nextSolvedKeys,
          },
        },
      };
    });

    showToast(
      isCorrect
        ? '✅ सही उत्तर! (+20 XP)'
        : '❌ गलत उत्तर — सही व्याख्या देखें; प्रश्न मिस्टेक वॉल्ट में जुड़ गया।'
    );
  };

  const handlePyqAttempt = (
    topicId: string,
    pyqIdx: number,
    isCorrect: boolean,
    mistake: Omit<MistakeItem, 'id'>
  ) => {
    setState((prev) => {
      const prog = prev.topicProgress[topicId] ?? emptyTopicProgress();
      const alreadySolved = prog.solvedPyqIndexes.includes(pyqIdx);
      const nextSolvedPyqs =
        isCorrect && !alreadySolved
          ? [...prog.solvedPyqIndexes, pyqIdx]
          : prog.solvedPyqIndexes;

      const mistakeExists = prev.mistakeVault.some((m) => m.question === mistake.question);
      const nextVault =
        !isCorrect && !mistakeExists
          ? [{ ...mistake, id: `mv_${Date.now()}` }, ...prev.mistakeVault]
          : prev.mistakeVault;

      return {
        ...prev,
        xp: isCorrect && !alreadySolved ? prev.xp + 25 : prev.xp,
        solvedCount: prev.solvedCount + 1,
        mistakeVault: nextVault,
        topicProgress: {
          ...prev.topicProgress,
          [topicId]: {
            ...prog,
            solvedPyqIndexes: nextSolvedPyqs,
          },
        },
      };
    });

    showToast(
      isCorrect
        ? '🏆 सटीक PYQ उत्तर! (+25 XP)'
        : '❌ गलत उत्तर — यह PYQ मिस्टेक वॉल्ट में सेव हो गया।'
    );
  };

  const handleCompleteGame = (
    topicId: string,
    game: 'puzzleDone' | 'trapDone' | 'bossDone' | 'wireDone',
    xpAmount: number,
    successMessage: string
  ) => {
    const existingProg = state.topicProgress[topicId] ?? emptyTopicProgress();
    const alreadyDone = existingProg[game];

    setState((prev) => {
      const prog = prev.topicProgress[topicId] ?? emptyTopicProgress();
      return {
        ...prev,
        xp: prog[game] ? prev.xp : prev.xp + xpAmount,
        topicProgress: {
          ...prev.topicProgress,
          [topicId]: {
            ...prog,
            [game]: true,
          },
        },
      };
    });

    showToast(alreadyDone ? `${successMessage.replace(/\(\+\d+ XP\)/, '(पूर्ण)')}` : successMessage);
  };

  const activeTopic = activeTopicId ? TOPICS.find((t) => t.id === activeTopicId) ?? null : null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#080D1A] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200 pb-10">
      <Header
        state={state}
        focusRunning={focusRunning}
        onGoHome={() => setActiveTopicId(null)}
        onToggleFocus={() => setFocusRunning((r) => !r)}
        onQuickPassFocus={() => {
          setFocusRunning(false);
          setState((prev) => ({
            ...prev,
            focusSeconds: 20 * 60,
            xp: prev.xp + 40,
          }));
          setUtilityModal('reward');
        }}
        onToggleTheme={() =>
          setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))
        }
        onOpenWikiIndex={handleOpenWikiIndex}
        onOpenRpgArena={() => {
          setRpgInitialKing(undefined);
          { pushNavGuard(); setRpgOpen(true); }
        }}
        onOpenReels={() => { pushNavGuard(); setUtilityModal('reels'); }}
        onOpenSrs={() => { pushNavGuard(); setUtilityModal('srs'); }}
        onOpenVault={() => { pushNavGuard(); setUtilityModal('vault'); }}
        onOpenDiary={() => { pushNavGuard(); setUtilityModal('diary'); }}
        onOpenBackup={() => { pushNavGuard(); setUtilityModal('backup'); }}
      />

      {activeTopic ? (
        <TopicWorkspace
          topic={activeTopic}
          state={state}
          activeTab={activeTab}
          activeLevel={activeLevel}
          hlFilter={hlFilter}
          onBackHome={() => setActiveTopicId(null)}
          onChangeTab={handleChangeTab}
          onChangeLevel={setActiveLevel}
          onChangeHlFilter={setHlFilter}
          onToggleMastered={handleToggleMastered}
          onOpenWiki={handleOpenWiki}
          onOpenRpgArena={(kingId) => {
            setRpgInitialKing(kingId);
            { pushNavGuard(); setRpgOpen(true); }
          }}
          onAddSrsItem={handleAddSrsItem}
          onAddDiaryItem={handleAddDiaryItem}
          onSaveFeynman={handleSaveFeynman}
          onQuizAttempt={handleQuizAttempt}
          onPyqAttempt={handlePyqAttempt}
          onCompleteGame={handleCompleteGame}
          onShowToast={showToast}
        />
      ) : (
        <HomeDashboard
          topics={TOPICS}
          state={state}
          onSelectTopic={handleSelectTopic}
          onOpenRpgArena={(kingId) => {
            setRpgInitialKing(kingId);
            { pushNavGuard(); setRpgOpen(true); }
          }}
          onOpenWiki={handleOpenWiki}
        />
      )}

      {/* Global Modals */}
      <WikiModal
        isOpen={wikiOpen}
        wikiTabs={wikiTabs}
        activeWikiId={activeWikiId}
        showIndex={wikiShowIndex}
        onClose={() => setWikiOpen(false)}
        onSelectWikiTab={(id) => {
          setWikiShowIndex(false);
          setActiveWikiId(id);
        }}
        onCloseWikiTab={handleCloseWikiTab}
        onOpenWiki={handleOpenWiki}
        onToggleIndex={() => setWikiShowIndex((v) => !v)}
      />

      <RpgArenaModal
        isOpen={rpgOpen}
        initialKingId={rpgInitialKing}
        onClose={() => setRpgOpen(false)}
        onOpenChapter={handleSelectTopic}
        onBattleWon={() => {
          setState((prev) => ({
            ...prev,
            xp: prev.xp + 60,
            rpgWins: prev.rpgWins + 1,
          }));
          showToast('🏆 आपने 5-राउंड RPG ट्रम्प बैटल जीत लिया! (+60 XP)');
        }}
      />

      <UtilityModals
        activeModal={utilityModal}
        state={state}
        defaultState={DEFAULT_STATE}
        onClose={() => setUtilityModal(null)}
        onAwardXp={(amt, msg) => {
          setState((prev) => ({ ...prev, xp: prev.xp + amt }));
          showToast(msg);
        }}
        onUpdateState={setState}
        onShowToast={showToast}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-[60] max-w-sm px-4 py-3 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs sm:text-sm font-extrabold shadow-2xl border border-amber-400 animate-pop"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
