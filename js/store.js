// 本地持久化状态管理（单设备 localStorage）
const STORAGE_KEY = 'moyun_shici_v1';

const defaultState = {
  // 每个实词的学习记录：{ [wordId]: { learned: bool, modernDone: bool, storyDone: bool, passagesDone: { [qId]: { value, correct } } } }
  words: {},
  // 虚词 01 之 归类：{ [sentenceId]: bucketId }
  zhiAssignments: {},
  zhiChecked: false,
  // 文化常识 01 已翻阅/掌握：{ [itemId]: true }
  cultureMastered: {},
  cultureQuizBest: 0,
  // 错题本：[{ id, wordChar, sourceLabel, prompt, userAnswer, correctAnswer, methodTag, analysis, timestamp }]
  mistakes: [],
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
    };
  } catch {
    return structuredClone(defaultState);
  }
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
    if (!w) return { doneSteps: 0, totalSteps: word.storyPractice ? 4 : 3, pct: 0 };
    const totalSteps = word.storyPractice ? 4 : 3;
    let done = 0;
    if (w.learned) done++;
    if (w.modernChecked) done++;
    if (word.storyPractice && w.storyChecked) done++;
    const allQIds = word.passages.flatMap((p) => p.questions.map((q) => q.id));
    const answeredCount = allQIds.filter((id) => w.passageAnswers && w.passageAnswers[id]).length;
    if (answeredCount === allQIds.length && allQIds.length > 0) done++;
    return { doneSteps: done, totalSteps, pct: Math.round((done / totalSteps) * 100) };
  },

  getDay1Summary(words) {
    let totalPct = 0;
    let masteredWords = 0;
    words.forEach((word) => {
      const c = this.getWordCompletion(word);
      totalPct += c.pct;
      if (c.pct === 100) masteredWords++;
    });
    const avgPct = Math.round(totalPct / words.length);
    return { avgPct, masteredWords, totalWords: words.length };
  },

  resetAll() {
    this.state = structuredClone(defaultState);
    this.save();
  },
};
