import type { AppState, SrsItem, TabId, Topic, TopicProgressRecord } from '../types';

export const TOTAL_WORKSPACE_TABS = 20;

export function emptyTopicProgress(): TopicProgressRecord {
  return {
    visitedTabs: [],
    solvedQuizKeys: [],
    solvedPyqIndexes: [],
    puzzleDone: false,
    trapDone: false,
    bossDone: false,
    wireDone: false,
  };
}

/**
 * Calculates chapter mastery percentage (0..100) deterministically from real user activity.
 * Breakdown:
 * - Manual "अध्याय मास्टर करें" flag -> 100%
 * - Visited tabs (out of 20) -> up to 35%
 * - Quizzes & PYQs solved -> up to 30%
 * - Interactive games (puzzle, trap, boss, wire) -> up to 25%
 * - Feynman summary saved -> 10%
 */
export function calculateChapterMastery(topic: Topic, state: AppState): number {
  if (state.masteredTopics.includes(topic.id)) {
    return 100;
  }

  const prog = state.topicProgress[topic.id] ?? emptyTopicProgress();

  const visitedRatio = Math.min(1, prog.visitedTabs.length / 10);
  const tabScore = visitedRatio * 35;

  const totalQuizCount =
    (topic.quiz.level1?.length || 0) +
    (topic.quiz.level2?.length || 0) +
    (topic.quiz.advance?.length || 0);
  const totalQ = totalQuizCount + (topic.pyqs?.length || 0);
  const solvedQ = prog.solvedQuizKeys.length + prog.solvedPyqIndexes.length;
  const questionScore = totalQ > 0 ? Math.min(1, solvedQ / totalQ) * 30 : 0;

  const gamesDone =
    (prog.puzzleDone ? 1 : 0) +
    (prog.trapDone ? 1 : 0) +
    (prog.bossDone ? 1 : 0) +
    (prog.wireDone ? 1 : 0);
  const gameScore = (gamesDone / 4) * 25;

  const feynmanDone = (state.feynmanNotes[topic.id] || '').trim().length >= 10 ? 10 : 0;

  return Math.min(100, Math.round(tabScore + questionScore + gameScore + feynmanDone));
}

export function markTabVisited(
  progressMap: Record<string, TopicProgressRecord>,
  topicId: string,
  tab: TabId
): Record<string, TopicProgressRecord> {
  const existing = progressMap[topicId] ?? emptyTopicProgress();
  if (existing.visitedTabs.includes(tab)) {
    return progressMap;
  }
  return {
    ...progressMap,
    [topicId]: {
      ...existing,
      visitedTabs: [...existing.visitedTabs, tab],
    },
  };
}

/**
 * Advances an SRS item through the 1 -> 3 -> 7 -> 21 spaced repetition buckets.
 * Returns null when a Day-21 item is completed (graduated/mastered).
 */
export function advanceSrsBucket(bucket: SrsItem['bucket']): SrsItem['bucket'] | null {
  if (bucket === 1) return 3;
  if (bucket === 3) return 7;
  if (bucket === 7) return 21;
  return null;
}

/**
 * Computes real daily streak based on YYYY-MM-DD calendar strings.
 */
export function computeDailyStreak(
  lastVisitDate: string,
  currentStreak: number,
  todayStr: string
): { streak: number; lastVisitDate: string } {
  if (!lastVisitDate) {
    return { streak: Math.max(1, currentStreak), lastVisitDate: todayStr };
  }
  if (lastVisitDate === todayStr) {
    return { streak: Math.max(1, currentStreak), lastVisitDate: todayStr };
  }

  const prev = new Date(`${lastVisitDate}T00:00:00Z`).getTime();
  const curr = new Date(`${todayStr}T00:00:00Z`).getTime();
  if (Number.isNaN(prev) || Number.isNaN(curr)) {
    return { streak: 1, lastVisitDate: todayStr };
  }

  const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) {
    return { streak: currentStreak + 1, lastVisitDate: todayStr };
  }
  if (diffDays > 1) {
    return { streak: 1, lastVisitDate: todayStr };
  }
  return { streak: Math.max(1, currentStreak), lastVisitDate: todayStr };
}

/**
 * Safely parses a JSON backup string and validates required structure.
 */
export function parseBackupJson(rawText: string, defaultState: AppState): AppState | null {
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    return {
      ...defaultState,
      ...parsed,
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : defaultState.xp,
      streak: typeof parsed.streak === 'number' && parsed.streak >= 1 ? parsed.streak : defaultState.streak,
      solvedCount: typeof parsed.solvedCount === 'number' && parsed.solvedCount >= 0 ? parsed.solvedCount : defaultState.solvedCount,
      rpgWins: typeof parsed.rpgWins === 'number' && parsed.rpgWins >= 0 ? parsed.rpgWins : defaultState.rpgWins,
      masteredTopics: Array.isArray(parsed.masteredTopics) ? parsed.masteredTopics : defaultState.masteredTopics,
      srsItems: Array.isArray(parsed.srsItems) ? parsed.srsItems : defaultState.srsItems,
      mistakeVault: Array.isArray(parsed.mistakeVault) ? parsed.mistakeVault : defaultState.mistakeVault,
      diaryItems: Array.isArray(parsed.diaryItems) ? parsed.diaryItems : defaultState.diaryItems,
      feynmanNotes:
        parsed.feynmanNotes && typeof parsed.feynmanNotes === 'object'
          ? parsed.feynmanNotes
          : defaultState.feynmanNotes,
      topicProgress:
        parsed.topicProgress && typeof parsed.topicProgress === 'object'
          ? parsed.topicProgress
          : defaultState.topicProgress,
    };
  } catch {
    return null;
  }
}
