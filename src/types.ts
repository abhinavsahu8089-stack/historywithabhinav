export type ExamLevel = 'level1' | 'level2' | 'advance';

export type HighlightCategory = 'all' | 'date' | 'ruler' | 'arch' | 'war' | 'upsc';

export type TabId =
  | 'dynasty'
  | 'story'
  | 'notes'
  | 'facts'
  | 'rpg'
  | 'figures'
  | 'parallel'
  | 'map'
  | 'logic'
  | 'wire'
  | 'elim'
  | 'whatif'
  | 'mains'
  | 'feynman'
  | 'timeline'
  | 'confusion'
  | 'puzzle'
  | 'trap'
  | 'boss'
  | 'quiz'
  | 'pyq';

export interface SrsItem {
  id: string;
  bucket: 1 | 3 | 7 | 21;
  topic: string;
  text: string;
}

export interface MistakeItem {
  id: string;
  source: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface DiaryItem {
  id: string;
  topic: string;
  level: string;
  html: string;
}

export interface TopicProgressRecord {
  visitedTabs: TabId[];
  solvedQuizKeys: string[];
  solvedPyqIndexes: number[];
  puzzleDone: boolean;
  trapDone: boolean;
  bossDone: boolean;
  wireDone: boolean;
}

export interface AppState {
  theme: 'dark' | 'light';
  xp: number;
  streak: number;
  lastVisitDate: string;
  solvedCount: number;
  rpgWins: number;
  focusSeconds: number;
  masteredTopics: string[];
  feynmanNotes: Record<string, string>;
  topicProgress: Record<string, TopicProgressRecord>;
  srsItems: SrsItem[];
  mistakeVault: MistakeItem[];
  diaryItems: DiaryItem[];
}

export interface KingStats {
  military: number;
  admin: number;
  arch: number;
  expansion: number;
  diplomacy: number;
}

export interface KingRpg {
  id: string;
  topicId: string;
  name: string;
  reign: string;
  dynasty: string;
  rarity: 'MYTHIC' | 'LEGENDARY' | 'EPIC';
  capital: string;
  weapon: string;
  titles: string;
  color: string;
  emblemType: string;
  stats: KingStats;
  passive: Record<ExamLevel, string>;
  trap: string;
  compareFact: string;
}

export interface ReelCard {
  topic: string;
  q: string;
  a: string;
}

export interface FigureHotspot {
  num: number;
  x: number;
  y: number;
  label: string;
  level1: string;
  level2: string;
  advance: string;
}

export interface TopicFigureData {
  title: string;
  subtitle: string;
  svgType: 'qutub_complex' | 'iltutmish_coins' | 'razia_court' | 'revolt_1857';
  hotspots: FigureHotspot[];
}

export interface ParallelRow {
  period: string;
  north: string;
  south: string;
  global: string;
}

export interface MapStep {
  year: string;
  title: string;
  poly: string;
  route: string;
  activePin: string;
  summary: Record<ExamLevel, string>;
}

export interface MapPin {
  id: string;
  name: string;
  x: number;
  y: number;
  desc: string;
}

export interface TimelineItem {
  y: string;
  t: string;
  d: string;
}

export interface ConfusionItem {
  title: string;
  wrong: string;
  right: string;
}

export interface PuzzleItem {
  id: string;
  year: string;
  text: string;
}

export interface TrapItem {
  chips: string[];
  falseIdx: number;
  correction: string;
}

export interface QuestionItem {
  q: string;
  opts: string[];
  correct: number;
  exp: string;
}

export interface PyqItem extends QuestionItem {
  exam: string;
}

export interface WirePair {
  id: string;
  left: string;
  right: string;
}

export interface ElimOption {
  label: string;
  text: string;
  reason: string;
  isCorrect: boolean;
}

export interface ElimLabData {
  question: string;
  options: ElimOption[];
  conclusion: string;
}

export interface WhatIfData {
  scenario: string;
  outcomes: { title: string; detail: string }[];
}

export interface LogicChallenge {
  assertion: string;
  reason: string;
  correctCode: 'A' | 'B' | 'C' | 'D';
  exp: string;
}

export interface MainsPrompt {
  question: string;
  marks: string;
  wordLimit: string;
  intro: string;
  bodyPoints: string[];
  conclusion: string;
  keywords: string[];
}

export interface Topic {
  id: string;
  dynastyId?: string;
  periodLabel: string;
  title: string;
  subtitle: string;
  rpgIds: string[];
  sources: Record<ExamLevel, string>;
  story: Record<ExamLevel, string[]>;
  notes: Record<ExamLevel, string[]>;
  facts: Record<ExamLevel, string[]>;
  figureData: TopicFigureData;
  parallel: Record<ExamLevel, ParallelRow[]>;
  mapSteps: MapStep[];
  mapPins: MapPin[];
  timeline: Record<ExamLevel, TimelineItem[]>;
  confusions: ConfusionItem[];
  puzzle: PuzzleItem[];
  traps: TrapItem[];
  bossQuestions: QuestionItem[];
  quiz: Record<ExamLevel, QuestionItem[]>;
  pyqs: PyqItem[];
  wirePairs: WirePair[];
  elimLab: ElimLabData;
  whatIf: WhatIfData;
  logicChallenges?: LogicChallenge[];
  mainsPrompt?: MainsPrompt;
}

export interface WikiDimensions {
  literature: string;
  culture: string;
  economy: string;
  architecture: string;
  geography: string;
  politics: string;
}

export interface WikiSide {
  heading: string;
  commander: string;
  strengths: string;
  action: string;
  flaw: string;
  literaryEpic?: string;
  sourceText: string;
}

export interface WikiEntry {
  id: string;
  category: string;
  icon: string;
  title: string;
  subtitle: string;
  tags: string[];
  meta?: {
    date: string;
    place: string;
    result: string;
  };
  socialCondition?: string[];
  sideA?: WikiSide;
  sideB?: WikiSide;
  unescoBanner?: {
    status: string;
    category: string;
    detail: string;
  };
  constructionPhases?: {
    phase: string;
    ruler: string;
    desc: string;
  }[];
  complexHistory?: string[];
  dimensions: WikiDimensions;
  relatedLinks: string[];
  examTakeaways: string[];
}

export interface AutoLinkTerm {
  key: string;
  patterns: string[];
}

export interface DynastyRuler {
  order: number;
  name: string;
  reign: string;
  note: string;
  topicId?: string;
}

export interface DynastyInfo {
  id: string;
  name: string;
  period: string;
  founder: string;
  lastRuler: string;
  totalRulers: number;
  capital: string;
  badgeColor: 'amber' | 'rose' | 'emerald' | 'indigo';
  summary: string;
  keyHighlights: string[];
  rulers: DynastyRuler[];
}
