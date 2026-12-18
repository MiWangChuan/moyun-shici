// 本地持久化状态管理（单设备 localStorage · 全量 120 实词 / 12 虚词 / 10 文化常识）
const STORAGE_KEY = 'moyun_shici_v2';
const LEGACY_KEY = 'moyun_shici_v1';

const defaultState = {
  currentDay: 1,
  // { [wordId]: { learned, modernAnswers, modernChecked, storyBlanks, storyChecked, passageAnswers } }
  words: {},
  // 12 个虚词各自归类：{ [fwCode]: { assignments: { [sId]: bucketId }, checked: bool } }
  fwProgress: {},
  // 10 组文化常识掌握：{ [itemId]: true }
  cultureMastered: {},
  // 错题本
  mistakes: [],
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...structuredClone(defaultState), ...JSON.parse(raw) };
    }
    // 温和迁移 v1 Day 1 体验版进度
    const legacyRaw = localStorage.getItem(LEGACY_KEY);
    if (legacyRaw) {
      const old = JSON.parse(legacyRaw);
      const migrated = structuredClone(defaultState);
      migrated.words = old.words || {};
      migrated.cultureMastered = old.cultureMastered || {};
      migrated.mistakes = old.mistakes || [];
      if (old.zhiAssignments && Object.keys(old.zhiAssignments).length) {
        migrated.fwProgress['01'] = {
          assignments: old.zhiAssignments,
          checked: Boolean(old.zhiChecked),
        };
      }
      return migrated;
    }
  } catch {
    // ignore
  }
  return structuredClone(defaultState);
}

export const store = {
  state: loadState(),

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('localStorage save failed:', e);
    }
  },

  setCurrentDay(day) {
    this.state.currentDay = Math.max(1, Math.min(40, Number(day) || 1));
    this.save();
  },

  ensureWord(wordId) {
    if (!this.state.words[wordId]) {
      this.state.words[wordId] = {
        learned: false,
        modernAnswers: {},
        modernChecked: false,
        storyBlanks: {},
        storyChecked: false,
        passageAnswers: {},
      };
    }
    return this.state.words[wordId];
  },

  ensureFw(code) {
    if (!this.state.fwProgress[code]) {
      this.state.fwProgress[code] = { assignments: {}, checked: false };
    }
    return this.state.fwProgress[code];
  },

  markLearned(wordId) {
    const w = this.ensureWord(wordId);
    w.learned = true;
    this.save();
  },

  saveModernResult(wordId, answers, allCorrect) {
    const w = this.ensureWord(wordId);
    w.modernAnswers = answers;
    w.modernChecked = true;
    if (allCorrect) w.modernMastered = true;
    this.save();
  },

  saveStoryResult(wordId, blanks, allCorrect) {
    const w = this.ensureWord(wordId);
    w.storyBlanks = blanks;
    w.storyChecked = true;
    if (allCorrect) w.storyMastered = true;
    this.save();
  },

  savePassageAnswer(wordId, qId, payload) {
    const w = this.ensureWord(wordId);
    w.passageAnswers[qId] = payload;
    this.save();
  },

  addMistake(item) {
    const idx = this.state.mistakes.findIndex((m) => m.id === item.id);
    if (idx >= 0) {
      this.state.mistakes[idx] = { ...item, timestamp: Date.now() };
    } else {
      this.state.mistakes.unshift({ ...item, timestamp: Date.now() });
    }
    this.save();
  },

  removeMistake(id) {
    this.state.mistakes = this.state.mistakes.filter((m) => m.id !== id);
    this.save();
  },

  getWordCompletion(word) {
    const w = this.state.words[word.id];
    const hasStory = Boolean(word.storyPractice && word.storyPractice.segments && word.storyPractice.segments.length);
    const hasModern = Boolean(word.modernPractice && word.modernPractice.length);
    const hasPassages = Boolean(word.passages && word.passages.length);
    const totalSteps = 1 + (hasModern ? 1 : 0) + (hasStory ? 1 : 0) + (hasPassages ? 1 : 0);
    if (!w) return { doneSteps: 0, totalSteps, pct: 0 };

    let done = 0;
    if (w.learned) done++;
    if (hasModern && w.modernChecked) done++;
    if (hasStory && w.storyChecked) done++;
    if (hasPassages) {
      const allQIds = word.passages.flatMap((p) => (p.questions || []).map((q) => q.id));
      const answeredCount = allQIds.filter((id) => w.passageAnswers && w.passageAnswers[id]).length;
      if (answeredCount === allQIds.length && allQIds.length > 0) done++;
    }
    return { doneSteps: done, totalSteps, pct: Math.round((done / totalSteps) * 100) };
  },

  getDaySummary(wordsInDay) {
    if (!wordsInDay.length) return { avgPct: 0, masteredWords: 0, totalWords: 0 };
    let totalPct = 0;
    let masteredWords = 0;
    wordsInDay.forEach((word) => {
      const c = this.getWordCompletion(word);
      totalPct += c.pct;
      if (c.pct === 100) masteredWords++;
    });
    return {
      avgPct: Math.round(totalPct / wordsInDay.length),
      masteredWords,
      totalWords: wordsInDay.length,
    };
  },

  getGlobalSummary(allWords) {
    let mastered = 0;
    let inProgress = 0;
    allWords.forEach((w) => {
      const c = this.getWordCompletion(w);
      if (c.pct === 100) mastered++;
      else if (c.pct > 0) inProgress++;
    });
    return {
      mastered,
      inProgress,
      total: allWords.length,
      pct: allWords.length ? Math.round((mastered / allWords.length) * 100) : 0,
    };
  },

  getTotalFwAssigned() {
    let total = 0;
    Object.values(this.state.fwProgress).forEach((fp) => {
      total += Object.keys(fp.assignments || {}).length;
    });
    return total;
  },

  resetAll() {
    this.state = structuredClone(defaultState);
    this.save();
  },
};
