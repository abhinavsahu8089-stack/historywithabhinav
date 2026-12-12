import test from 'node:test';
import assert from 'node:assert/strict';
import { injectSmartHyperlinks } from './hyperlinks';
import {
  advanceSrsBucket,
  calculateChapterMastery,
  computeDailyStreak,
  markTabVisited,
  parseBackupJson,
} from './mastery';
import { AUTO_LINK_TERMS, HYPERLINK_DB } from '../data/wikiDb';
import { DEFAULT_STATE, TOPICS } from '../data/topics';

test('injectSmartHyperlinks never nests spans inside title attributes or existing smart-links', () => {
  const sample = 'कुतुबुद्दीन ऐबक ने मुहम्मद गोरी के साथ टंका और जीतल तथा तुर्कान-ए-चिहलगानी और अढ़ाई दिन का झोंपड़ा देखा।';
  const result = injectSmartHyperlinks(sample, HYPERLINK_DB, AUTO_LINK_TERMS);

  assert.equal(/title="[^"]*<span/.test(result), false, 'title attribute must never contain <span');
  assert.ok(result.includes('data-wiki-id="tankajeetal"'));
  assert.ok(result.includes('data-wiki-id="chahalgani"'));
  assert.ok(result.includes('data-wiki-id="adhai"'));
});

test('all wiki links inside HYPERLINK_DB resolve to valid entries including razia', () => {
  assert.equal(Object.keys(HYPERLINK_DB).length, 26);
  assert.ok(HYPERLINK_DB.razia, 'razia wiki entry must exist');

  for (const [id, entry] of Object.entries(HYPERLINK_DB)) {
    for (const rel of entry.relatedLinks) {
      assert.ok(HYPERLINK_DB[rel], `broken relatedLink ${rel} in ${id}`);
    }
  }
});

test('calculateChapterMastery computes 0..100% and hits 100% when mastered', () => {
  const aibak = TOPICS.find((t) => t.id === 'aibak')!;
  const razia = TOPICS.find((t) => t.id === 'razia')!;

  assert.equal(calculateChapterMastery(aibak, DEFAULT_STATE), 0);
  // Seeded razia progress: 6 tabs + 1 quiz out of 4 total questions => ~29%
  const raziaPct = calculateChapterMastery(razia, DEFAULT_STATE);
  assert.ok(raziaPct > 20 && raziaPct < 100);

  const masteredState = {
    ...DEFAULT_STATE,
    masteredTopics: ['aibak'],
  };
  assert.equal(calculateChapterMastery(aibak, masteredState), 100);

  const visited = markTabVisited(DEFAULT_STATE.topicProgress, 'aibak', 'story');
  assert.ok(visited.aibak.visitedTabs.includes('story'));
});

test('advanceSrsBucket progresses 1 -> 3 -> 7 -> 21 -> null', () => {
  assert.equal(advanceSrsBucket(1), 3);
  assert.equal(advanceSrsBucket(3), 7);
  assert.equal(advanceSrsBucket(7), 21);
  assert.equal(advanceSrsBucket(21), null);
});

test('computeDailyStreak increments on consecutive days and resets on gaps', () => {
  assert.deepEqual(computeDailyStreak('2026-12-10', 3, '2026-12-11'), {
    streak: 4,
    lastVisitDate: '2026-12-11',
  });
  assert.deepEqual(computeDailyStreak('2026-12-08', 5, '2026-12-11'), {
    streak: 1,
    lastVisitDate: '2026-12-11',
  });
});

test('parseBackupJson rejects invalid JSON safely without throwing', () => {
  assert.equal(parseBackupJson('{broken json', DEFAULT_STATE), null);
  const ok = parseBackupJson(JSON.stringify({ xp: 500 }), DEFAULT_STATE);
  assert.ok(ok);
  assert.equal(ok.xp, 500);
  assert.equal(ok.streak, DEFAULT_STATE.streak);
});

test('all four chapters provide deep multi-scene stories and rich interactive content', () => {
  assert.equal(TOPICS.length, 4);
  for (const topic of TOPICS) {
    const lvl1Scenes = topic.story.level1.filter((p) => p.trim().startsWith('🔶'));
    assert.ok(lvl1Scenes.length >= 7, `${topic.id} level1 must have >=7 scenes`);
    assert.ok(topic.notes.level1.length >= 8, `${topic.id} notes.level1 depth`);
    assert.ok(topic.facts.level1.length >= 8, `${topic.id} facts.level1 depth`);
    assert.ok(topic.quiz.level1.length >= 5, `${topic.id} quiz.level1 >= 5`);
    assert.ok(topic.quiz.level2.length >= 5, `${topic.id} quiz.level2 >= 5`);
    assert.ok(topic.quiz.advance.length >= 5, `${topic.id} quiz.advance >= 5`);
    assert.ok(topic.pyqs.length >= 6, `${topic.id} pyqs >= 6`);
    assert.ok(topic.wirePairs.length >= 6, `${topic.id} wirePairs >= 6`);
    assert.ok(topic.puzzle.length >= 6, `${topic.id} puzzle >= 6`);
    assert.ok(topic.bossQuestions.length >= 5, `${topic.id} bossQuestions >= 5`);
    assert.ok(topic.logicChallenges && topic.logicChallenges.length >= 3, `${topic.id} logicChallenges >= 3`);
    assert.ok(topic.mainsPrompt && topic.mainsPrompt.bodyPoints.length >= 3, `${topic.id} mainsPrompt complete`);
  }
});

