import { FULL_CATALOG, EIGHT_METHODS } from '../data/catalog.js';
import { store } from './store.js';
import { renderClassical, renderTranslation, checkFillAnswer, showToast, escapeHtml, speakText, stopSpeaking } from './utils.js';

// 全量题库（启动时并行拉取 JSON）
let WORDS_DATA = [];
let FUNCTION_WORDS = [];
let CULTURE_TOPICS = [];

// 统一极简线框 SVG 图标集（1.8px stroke, Apple / Lucide 质感）
const ICONS = {
  volume: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  book: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  bulb: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>`,
  eye: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>`,
  cards: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="14" height="16" rx="2"/><path d="M7 5V3a1 1 0 0 1 1-1h11a2 2 0 0 1 2 2v13a1 1 0 0 1-1 1h-3"/></svg>`,
  bolt: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
};

// 常见文言多音字单字朗读映射（确保多音胶囊读出准确音节）
const POLYPHONE_SPEAK_MAP = {
  '被|pī': '披',
  '行|háng': '航',
  '好|hào': '号',
  '度|duó': '夺',
  '间|jiàn': '见',
  '见|xiàn': '现',
  '将|jiàng': '匠',
  '少|shào': '哨',
  '舍|shè': '社',
  '说|shuì': '税',
  '说|yuè': '悦',
  '数|shǔ': '暑',
  '数|shuò': '硕',
  '属|zhǔ': '嘱',
  '相|xiàng': '象',
  '遗|wèi': '位',
  '语|yù': '玉',
  '鲜|xiǎn': '显',
  '胜|shēng': '生',
  '率|shuài': '帅',
  '称|chèn': '衬',
  '比|bì': '必',
  '塞|sài': '赛',
  '传|zhuàn': '撰',
  '强|qiǎng': '抢',
  '亡|wú': '无',
  '为|wèi': '位',
};

function renderWordPronounceBtns(word) {
  const readings = String(word.pinyin || '')
    .split(/[；;、,，/]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!readings.length) return '';
  return readings
    .map((py, idx) => {
      const speakChar = POLYPHONE_SPEAK_MAP[`${word.char}|${py}`] || word.char;
      return `<button type="button" class="speak-btn" data-speak="${escapeHtml(speakChar)}" data-speak-rate="0.82" data-speak-key="word-${word.id}-${idx}" title="点击听「${word.char} (${py})」标准读音">${ICONS.volume}<span>${escapeHtml(py)}</span></button>`;
    })
    .join('');
}

// 运行时 UI 状态
const ui = {
  loaded: false,
  route: 'dashboard', // 'dashboard' | 'word' | 'catalog' | 'zhi' | 'culture' | 'mistakes'
  activeWordId: 1,
  activeStep: 'learn',
  activePassageIdx: 0,
  maskMode: false,
  revealedMasks: new Set(),
  expandedTreeNodes: new Set(),
  treeExpandAll: true,
  activeStoryBlank: 0,
  openedHints: new Set(),
  // 120 墙搜索
  wallQuery: '',
  // 虚词实验室（01 之 ~ 12 焉）
  activeFwCode: '01',
  selectedZhiSentence: null,
  zhiGradeFilter: 'all',
  // 文化常识（01 ~ 10）
  activeCultureCode: '01',
  cultureMode: 'cards',
  flippedCards: new Set(),
  quizIndex: 0,
  quizScore: 0,
  quizAnswered: null,
  quizList: [],
  drawerOpen: false,
};

const CATALOG_MAP = Object.fromEntries(FULL_CATALOG.map((c) => [c.id, c]));

function getSortedWords(mode = store.state.sortMode) {
  const arr = [...WORDS_DATA];
  if (mode === 'freq') {
    arr.sort((a, b) => (b.freq || 0) - (a.freq || 0) || a.id - b.id);
  } else if (mode === 'grade') {
    arr.sort((a, b) => (a.gradeLevel || 7) - (b.gradeLevel || 7) || (b.freq || 0) - (a.freq || 0) || a.id - b.id);
  } else {
    // 按音序 A-Z
    arr.sort((a, b) => {
      const la = (CATALOG_MAP[a.id] && CATALOG_MAP[a.id].letter) || 'Z';
      const lb = (CATALOG_MAP[b.id] && CATALOG_MAP[b.id].letter) || 'Z';
      return la.localeCompare(lb) || a.id - b.id;
    });
  }
  return arr;
}

function getTodayWords(forceRefresh = false) {
  const count = store.state.dailyCount || 3;
  const sorted = getSortedWords(store.state.sortMode);

  if (!forceRefresh && Array.isArray(store.state.todayIds) && store.state.todayIds.length === count) {
    const mapped = store.state.todayIds
      .map((id) => WORDS_DATA.find((w) => w.id === id))
      .filter(Boolean);
    if (mapped.length === count) return mapped;
  }

  // 优先按当前排序抽取尚未过关的词；如果未过关的不足 count 个，补足其余词
  const unmastered = sorted.filter((w) => !store.getWordCompletion(w).mastered);
  const picked = unmastered.slice(0, count);
  if (picked.length < count) {
    for (const w of sorted) {
      if (!picked.some((p) => p.id === w.id)) {
        picked.push(w);
        if (picked.length >= count) break;
      }
    }
  }
  store.setTodayIds(picked.map((w) => w.id));
  return picked;
}

function getActiveWord() {
  return WORDS_DATA.find((w) => w.id === ui.activeWordId) || WORDS_DATA[0];
}

function getActiveFw() {
  return FUNCTION_WORDS.find((f) => f.code === ui.activeFwCode) || FUNCTION_WORDS[0];
}

function getActiveCulture() {
  return CULTURE_TOPICS.find((c) => c.code === ui.activeCultureCode) || CULTURE_TOPICS[0];
}

// ============================================================================
// 顶部通栏导航渲染（上下结构）
// ============================================================================
function renderTopbar() {
  const topbar = document.getElementById('topbar');
  const globalSum = store.getGlobalSummary(WORDS_DATA);
  const mistakeCount = store.state.mistakes.length;
  const totalFwSentences = FUNCTION_WORDS.reduce((acc, f) => acc + (f.sentences ? f.sentences.length : 0), 0);
  const fwDoneCount = store.getTotalFwAssigned();
  const totalCultureItems = CULTURE_TOPICS.reduce((acc, c) => acc + (c.items ? c.items.length : 0), 0);
  const cultureDoneCount = Object.keys(store.state.cultureMastered).length;

  const todayWords = getTodayWords(false);
  const todaySum = store.getBatchSummary(todayWords);

  const navItems = [
    { id: 'dashboard', label: '今日书案', badge: `${todaySum.masteredWords}/${todaySum.totalWords}` },
    { id: 'word', label: '实词精研', badge: `${globalSum.mastered}/120` },
    { id: 'catalog', label: '120 实词墙', badge: '' },
    { id: 'zhi', label: '12 虚词', badge: `${fwDoneCount}/${totalFwSentences}` },
    { id: 'culture', label: '文化常识', badge: `${cultureDoneCount}/${totalCultureItems}` },
    { id: 'mistakes', label: '错题札记', badge: mistakeCount ? `${mistakeCount}` : '', alert: mistakeCount > 0 },
  ];

  topbar.innerHTML = `
    <div class="topbar-inner">
      <div class="topbar-brand" data-nav="dashboard">
        <div class="brand-seal">墨</div>
        <div class="brand-titles">
          <h1>墨韵实词</h1>
          <p>中考文言文精研书房</p>
        </div>
      </div>

      <nav class="topbar-nav" aria-label="主导航">
        ${navItems
          .map(
            (item) => `
          <button class="top-nav-item ${ui.route === item.id ? 'active' : ''}" data-nav="${item.id}">
            <span>${item.label}</span>
            ${item.badge ? `<span class="top-nav-badge ${item.alert ? 'alert' : ''}">${item.badge}</span>` : ''}
          </button>
        `
          )
          .join('')}
      </nav>

      <div class="topbar-actions">
        <div class="topbar-progress-pill" title="全书 120 实词精通进度">
          <span>全书</span>
          <div class="mini-progress-track">
            <div class="mini-progress-fill" style="width:${globalSum.pct}%"></div>
          </div>
          <span style="color:var(--celadon);font-variant-numeric:tabular-nums;">${globalSum.pct}%</span>
        </div>
        <button class="topbar-method-btn" id="open-methods-drawer">
          ${ICONS.book}<span>8 大推断法</span>
        </button>
      </div>
    </div>
  `;
}

// ============================================================================
// 视图 1：今日书案（自由设定今日学几个 + 三维排序 + 过关变色）
// ============================================================================
function renderDashboard() {
  const todayWords = getTodayWords(false);
  const todaySum = store.getBatchSummary(todayWords);
  const globalSum = store.getGlobalSummary(WORDS_DATA);
  const watermark = todayWords.slice(0, 3).map((w) => w.char).join('');
  const sortMode = store.state.sortMode;
  const dailyCount = store.state.dailyCount;
  const sortLabelMap = { freq: '按考频优先', grade: '按课本年级', letter: '按音序 A–Z' };
  const presets = [1, 2, 3, 5, 8];

  return `
    <div class="page-container">
      <section class="hero-banner" data-watermark="${escapeHtml(watermark)}">
        <div>
          <div class="hero-controls-row">
            <div class="hero-pill-group" role="group" aria-label="排序方式">
              <span class="hero-pill-label">排序</span>
              <button type="button" class="hero-pill-btn ${sortMode === 'freq' ? 'active' : ''}" data-set-sort="freq">按考频</button>
              <button type="button" class="hero-pill-btn ${sortMode === 'grade' ? 'active' : ''}" data-set-sort="grade">按课本年级</button>
              <button type="button" class="hero-pill-btn ${sortMode === 'letter' ? 'active' : ''}" data-set-sort="letter">按音序</button>
            </div>

            <div class="hero-pill-group" role="group" aria-label="今日学习数量">
              <span class="hero-pill-label">今天学</span>
              ${presets
                .map(
                  (n) =>
                    `<button type="button" class="hero-pill-btn ${dailyCount === n ? 'active' : ''}" data-set-daily="${n}">${n}个</button>`
                )
                .join('')}
              <input
                type="number"
                min="1"
                max="20"
                id="custom-daily-input"
                class="hero-custom-num"
                placeholder="自定"
                value="${presets.includes(dailyCount) ? '' : dailyCount}"
                title="输入 1-20 自定义今日学习个数"
              />
            </div>

            <button type="button" class="hero-refresh-btn" id="btn-refresh-batch" title="按当前排序重新抽取未过关的新词">↻ 换一批未过关</button>
          </div>

          <h2 class="hero-title">先解字源本义，再入语境迁移</h2>
          <p class="hero-desc">当前按「${sortLabelMap[sortMode]}」为你安排了 ${todayWords.length} 个实词。刷过关的词会自动变色点亮，也可随时调整今天想学的数量。</p>
        </div>

        <div class="hero-stats">
          <div class="hero-stat-box">
            <div class="hero-stat-num">${todaySum.masteredWords}<span style="font-size:14px;opacity:0.65">/${todaySum.totalWords}</span></div>
            <div class="hero-stat-label">今日已过关</div>
          </div>
          <div class="hero-stat-box">
            <div class="hero-stat-num">${globalSum.mastered}<span style="font-size:14px;opacity:0.65">/120</span></div>
            <div class="hero-stat-label">全书已过关</div>
          </div>
          <div class="hero-stat-box">
            <div class="hero-stat-num">${store.state.mistakes.length}</div>
            <div class="hero-stat-label">待攻克错题</div>
          </div>
        </div>
      </section>

      <div class="section-heading">
        <h2>今日实词队列 · 共 ${todayWords.length} 个</h2>
        <span>过关变黛青绿 · 进行中变琥珀金 · 点击任意卡片开始精研</span>
      </div>

      <div class="day-words-grid">
        ${todayWords
          .map((word) => {
            const comp = store.getWordCompletion(word);
            const highItem = (word.senses || []).flatMap((s) => s.items || []).find((i) => i.highFreq)
              || (word.senses && word.senses[0] && word.senses[0].items && word.senses[0].items[0]);
            const cardCls = comp.mastered ? 'mastered' : comp.pct > 0 ? 'in-progress' : '';
            const statusClass = comp.mastered ? 'done' : comp.pct > 0 ? 'progress' : '';
            const statusText = comp.mastered ? '已过关' : comp.pct > 0 ? `已完成 ${comp.doneSteps}/${comp.totalSteps} 步` : '尚未开始';
            return `
            <article class="word-entry-card ${cardCls}" data-open-word="${word.id}">
              <div class="word-entry-top">
                <div class="word-entry-glyph">
                  <div class="word-big-char">${word.char}</div>
                  <div class="word-meta-col">
                    <span class="word-code">NO.${word.code} · ${escapeHtml(word.gradeLabel || '')}</span>
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px;">
                      ${renderWordPronounceBtns(word)}
                    </div>
                  </div>
                </div>
                ${
                  comp.mastered
                    ? `<span class="mastered-ribbon">✓ 已过关</span>`
                    : `<span class="word-freq-pill">考频 ${word.freq} 次</span>`
                }
              </div>
              <p class="word-entry-origin">${escapeHtml(word.etymology.type || '汉字')} · ${escapeHtml(word.etymology.originalMeaning || word.etymology.originDesc || '')}</p>
              ${
                highItem
                  ? `<div class="word-high-sense"><span class="seal-tag ${highItem.highFreq ? 'high-freq' : 'idiom'}">${highItem.highFreq ? '高频' : '常考'}</span><span>${escapeHtml(highItem.meaning)}</span></div>`
                  : ''
              }
              <div class="word-entry-footer">
                <span class="word-progress-label"><span class="status-dot ${statusClass}"></span>${statusText}</span>
                <span class="word-start-link">${comp.mastered ? '复盘回顾' : comp.pct > 0 ? '继续精研' : '开始学习'} →</span>
              </div>
            </article>
          `;
          })
          .join('')}
      </div>

      <div class="section-heading">
        <h2>全书附录专题 · 12 虚词与 10 大文化常识</h2>
        <span>随时穿插练习，打通课外文言文读懂障碍</span>
      </div>

      <div class="bonus-grid">
        <article class="bonus-card" data-nav="zhi">
          <div style="display:flex;align-items:center;gap:18px;">
            <div class="bonus-char-box zhi">之</div>
            <div class="bonus-info">
              <h3>附录 1 · 中考常考虚词 12 个</h3>
              <p>完整收录「之、其、而、以、于、虽、乃、为、且、则、然、焉」，173 句教材原句拖拽/点选归类。</p>
            </div>
          </div>
          <span class="word-start-link">进入 →</span>
        </article>

        <article class="bonus-card" data-nav="culture">
          <div style="display:flex;align-items:center;gap:18px;">
            <div class="bonus-char-box culture">官</div>
            <div class="bonus-info">
              <h3>附录 2 · 常见文化常识 10 大专题</h3>
              <p>涵盖官职升迁贬谪、谦敬称谓、古代礼仪、年龄称谓、行政区划与借代共 87 条，附 3D 闪卡与速测。</p>
            </div>
          </div>
          <span class="word-start-link">进入 →</span>
        </article>
      </div>
    </div>
  `;
}

// ============================================================================
// 视图 2：实词精研工作台（Word Studio）
// ============================================================================
function renderTreeNode(node, isRoot = false) {
  if (!node) return '';
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = ui.treeExpandAll || ui.expandedTreeNodes.has(node.id);
  return `
    <div>
      ${node.relation ? `<span class="tree-relation-pill">↳ ${escapeHtml(node.relation)}</span>` : ''}
      <div class="tree-node ${isRoot ? 'root-node' : ''}" data-toggle-node="${escapeHtml(node.id || '')}">
        <div class="tree-node-top">
          <div class="tree-node-title">
            <span class="seal-tag ${isRoot ? 'idiom' : 'neutral'}">${escapeHtml(node.badge || '引申')}</span>
            ${node.pos ? `<span class="seal-tag pos">${escapeHtml(node.pos)}</span>` : ''}
          </div>
          ${node.modernExample ? `<span class="tree-node-example">例：${escapeHtml(node.modernExample)}</span>` : ''}
        </div>
        <div class="tree-node-meaning">${escapeHtml(node.meaning || '')}</div>
      </div>
      ${
        hasChildren
          ? isExpanded
            ? `<div class="tree-children">${node.children.map((c) => renderTreeNode(c, false)).join('')}</div>`
            : `<button class="tree-collapsed-hint" data-toggle-node="${escapeHtml(node.id || '')}">＋ 展开 ${node.children.length} 条引申脉络</button>`
          : ''
      }
    </div>
  `;
}

function renderWordStepLearn(word) {
  const tree = word.etymology.tree;
  const rootId = tree.root.id || `w${word.id}_root`;
  const rootExpanded = ui.treeExpandAll || ui.expandedTreeNodes.has(rootId);
  const wordState = store.ensureWord(word.id);
  const hasModern = word.modernPractice && word.modernPractice.length > 0;
  const hasStory = word.storyPractice && word.storyPractice.segments && word.storyPractice.segments.length > 0;
  const nextStep = hasModern ? 'modern' : hasStory ? 'story' : 'passage';
  const nextLabel = hasModern ? '现代汉语助记' : hasStory ? '小故事大练兵' : '课外语段迁移练';

  return `
    <div class="learn-split">
      <section class="card etymology-card">
        <div class="etymology-hero">
          <div class="char-stamp">${word.char}</div>
          <div class="char-detail-meta">
            <h2>
              <span>${word.code} ${word.char}</span>
              <span style="display:inline-flex;gap:6px;flex-wrap:wrap;">${renderWordPronounceBtns(word)}</span>
              <span class="seal-tag neutral">教材 ${word.freq} 次</span>
            </h2>
            <p><strong>${escapeHtml(word.etymology.type || '')}</strong>${word.etymology.formula ? ` · ${escapeHtml(word.etymology.formula)}` : ''}</p>
            <p>${escapeHtml(word.etymology.originDesc || '')}${word.etymology.originalMeaning ? ` 造字本义：<strong>${escapeHtml(word.etymology.originalMeaning)}</strong>` : ''}</p>
          </div>
        </div>

        ${
          word.glyphImage
            ? `
          <div class="glyph-evolution-box">
            <img src="${word.glyphImage}" alt="${word.char} 字形演变" loading="lazy" />
            <div class="glyph-caption">原书高清古文字形演变拓片（说文解字）</div>
          </div>
        `
            : ''
        }

        <div class="tree-header">
          <h3>词义引申脉络图</h3>
          <button class="tree-toggle-btn" id="toggle-tree-mode">
            ${ui.treeExpandAll ? '切换为逐步推演' : '全部展开'}
          </button>
        </div>

        <div class="tree-root-wrap">
          <div class="tree-node root-node" data-toggle-node="${escapeHtml(rootId)}">
            <div class="tree-node-top">
              <div class="tree-node-title">
                <span class="seal-tag idiom">${escapeHtml(tree.root.badge || '① 本义')}</span>
                ${tree.root.pos ? `<span class="seal-tag pos">${escapeHtml(tree.root.pos)}</span>` : ''}
              </div>
              ${tree.root.modernExample ? `<span class="tree-node-example">例：${escapeHtml(tree.root.modernExample)}</span>` : ''}
            </div>
            <div class="tree-node-meaning">${escapeHtml(tree.root.meaning || '')}</div>
          </div>
          ${
            tree.branches && tree.branches.length
              ? rootExpanded
                ? `<div class="tree-children">${tree.branches.map((b) => renderTreeNode(b, false)).join('')}</div>`
                : `<button class="tree-collapsed-hint" data-toggle-node="${escapeHtml(rootId)}">＋ 点击从本义推演 ${tree.branches.length} 条引申分支</button>`
              : ''
          }
        </div>
      </section>

      <section class="card senses-card">
        <div class="senses-header">
          <h3>中考常考义项归纳</h3>
          <button class="mask-toggle ${ui.maskMode ? 'active' : ''}" id="toggle-mask-mode">
            ${ui.maskMode ? `${ICONS.eye}<span>退出遮罩背诵</span>` : `${ICONS.eyeOff}<span>开启遮罩自测</span>`}
          </button>
        </div>

        ${(word.senses || [])
          .map(
            (group, gIdx) => `
            <div class="sense-group">
              <div class="sense-group-head">
                <span class="sense-num">${escapeHtml(group.index || '')}</span>
                ${group.pos ? `<span class="seal-tag pos">${escapeHtml(group.pos)}</span>` : ''}
                ${group.pinyin && String(word.pinyin || '').includes('；') ? `<span style="font-size:13px;color:var(--celadon);font-weight:600;">${escapeHtml(group.pinyin)}</span>` : ''}
                ${group.supplement ? `<span class="seal-tag neutral">重要义项补充</span>` : ''}
              </div>
              ${(group.items || [])
                .map((item, iIdx) => {
                  const maskKey = `${word.id}-${gIdx}-${iIdx}`;
                  const isMasked = ui.maskMode && !ui.revealedMasks.has(maskKey);
                  return `
                  <div class="sense-item-row">
                    <div class="sense-meaning-line">
                      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                        ${item.label ? `<span style="font-size:12px;color:var(--ink-tertiary);font-weight:600;">${escapeHtml(item.label)}</span>` : ''}
                        <span class="sense-meaning-text ${isMasked ? 'masked' : ''}" data-reveal-mask="${maskKey}">${escapeHtml(item.meaning || '')}</span>
                      </div>
                      <div style="display:flex;gap:5px;">
                        ${item.highFreq ? `<span class="seal-tag high-freq">高频</span>` : ''}
                      </div>
                    </div>
                    ${(item.examples || [])
                      .map(
                        (ex, eIdx) => `
                      <div class="sense-example-line">
                        <span style="display:inline-flex;align-items:center;gap:6px;">
                          <button type="button" class="speak-btn-inline" data-speak="${escapeHtml(ex.text)}" data-speak-rate="0.86" data-speak-key="ex-${word.id}-${gIdx}-${iIdx}-${eIdx}" title="朗读例句">${ICONS.volume}</button>
                          <span class="classical-text">${renderClassical(ex.text)}</span>
                        </span>
                        <span class="sense-source">
                          ${ex.isRealExam ? '<span class="seal-tag real-exam" style="margin-right:4px;">真题</span>' : ''}
                          ${ex.isIdiom ? '<span class="seal-tag idiom" style="margin-right:4px;">成语</span>' : ''}
                          ${escapeHtml(ex.source || '')}
                        </span>
                      </div>
                    `
                      )
                      .join('')}
                  </div>
                `;
                })
                .join('')}
            </div>
          `
          )
          .join('')}

        <div style="margin-top:22px;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12.5px;color:var(--ink-tertiary);">
            ${wordState.learned ? '✓ 已完成本词义项精读' : '读完引申脉络与高频义项后进入演练'}
          </span>
          <button class="btn btn-primary" id="btn-complete-learn" data-next-step="${nextStep}">
            ${wordState.learned ? `进入下一步：${nextLabel} →` : `我已理解，进入${nextLabel} →`}
          </button>
        </div>
      </section>
    </div>
  `;
}

function renderWordStepModern(word) {
  const wState = store.ensureWord(word.id);
  const checked = wState.modernChecked;
  const hasStory = word.storyPractice && word.storyPractice.segments && word.storyPractice.segments.length > 0;

  return `
    <section class="card practice-card-lg">
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:22px;">
        <div>
          <span class="seal-tag idiom" style="margin-bottom:8px;">STEP 2 · 以熟记古</span>
          <h2 style="font-family:var(--font-serif);font-size:22px;">现代汉语助记</h2>
          <p style="font-size:13.5px;color:var(--ink-secondary);margin-top:4px;">写出下列现代常用词语中加点「${word.char}」字的意思（支持近义表达智能判分）。</p>
        </div>
        ${checked ? `<button class="btn btn-secondary btn-sm" id="btn-retry-modern">重新作答</button>` : ''}
      </div>

      ${(word.modernPractice || [])
        .map((item, idx) => {
          const val = wState.modernAnswers[item.id] || '';
          const isCorrect = checked ? checkFillAnswer(val, item.accept) : null;
          return `
          <div class="modern-item ${checked ? (isCorrect ? 'correct' : 'wrong') : ''}">
            <div class="modern-phrase">
              <span style="color:var(--ink-tertiary);font-size:14px;margin-right:6px;">(${idx + 1})</span>
              ${renderClassical(item.phrase)}
            </div>
            <div>
              <input
                type="text"
                class="clean-input modern-input"
                data-modern-id="${escapeHtml(item.id)}"
                placeholder="输入加点字词义…"
                value="${escapeHtml(val)}"
                ${checked ? 'disabled' : ''}
              />
              ${
                checked && !isCorrect
                  ? `<div style="font-size:12.5px;color:var(--cinnabar);margin-top:6px;">参考答案：<strong>${escapeHtml(item.answer)}</strong></div>`
                  : checked && isCorrect
                  ? `<div style="font-size:12.5px;color:var(--celadon);margin-top:6px;">✓ 正确（参考：${escapeHtml(item.answer)}）</div>`
                  : ''
              }
            </div>
            <div>
              ${
                checked
                  ? isCorrect
                    ? '<span class="seal-tag idiom">✓ 掌握</span>'
                    : '<span class="seal-tag high-freq">已入错题本</span>'
                  : ''
              }
            </div>
          </div>
        `;
        })
        .join('')}

      <div style="margin-top:24px;display:flex;justify-content:space-between;align-items:center;">
        <button class="btn btn-ghost" data-switch-step="learn">← 返回说文与义项</button>
        <div style="display:flex;gap:10px;">
          ${
            !checked
              ? `<button class="btn btn-primary" id="btn-check-modern">提交核对</button>`
              : `<button class="btn btn-primary" data-switch-step="${hasStory ? 'story' : 'passage'}">
                  下一步：${hasStory ? '小故事大练兵' : '课外语段迁移练'} →
                </button>`
          }
        </div>
      </div>
    </section>
  `;
}

function renderWordStepStory(word) {
  const sp = word.storyPractice;
  if (!sp || !sp.segments) return '';
  const wState = store.ensureWord(word.id);
  const blanks = wState.storyBlanks || {};
  const checked = wState.storyChecked;
  const usedValues = Object.values(blanks);

  const storyHtml = sp.segments
    .map((seg) => {
      if (typeof seg === 'string') {
        return renderClassical(seg, sp.notes || []);
      }
      const val = blanks[seg.blank] || '';
      let cls = 'story-blank-slot';
      if (!checked && ui.activeStoryBlank === seg.blank) cls += ' active';
      if (val) cls += ' filled';
      if (checked) {
        cls += checkFillAnswer(val, seg.accept || [seg.answer]) ? ' correct' : ' wrong';
      }
      return `<button type="button" class="${cls}" data-story-slot="${seg.blank}">${val ? escapeHtml(val) : `第 ${seg.blank + 1} 空`}</button>`;
    })
    .join('');

  const speakStoryText = sp.segments.map((s) => (typeof s === 'string' ? s : '')).join('').replace(/[（）()]/g, '');

  return `
    <section class="card practice-card-lg">
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:18px;gap:12px;">
        <div>
          <span class="seal-tag idiom" style="margin-bottom:8px;">STEP 3 · 语境串联</span>
          <h2 style="font-family:var(--font-serif);font-size:22px;">小故事大练兵</h2>
          <p style="font-size:13.5px;color:var(--ink-secondary);margin-top:4px;">一段微文言串起「${word.char}」的核心义项。点击故事中的空位，再点击下方义项胶囊即可填入。</p>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="speak-btn" data-speak="${escapeHtml(speakStoryText)}" data-speak-rate="0.85" data-speak-key="story-${word.id}">${ICONS.volume}<span>朗读故事</span></button>
          ${checked ? `<button class="btn btn-secondary btn-sm" id="btn-retry-story">重新演练</button>` : ''}
        </div>
      </div>

      <div class="story-scroll-box">
        ${storyHtml}
        ${
          sp.notes && sp.notes.length
            ? `<div style="margin-top:14px;font-family:var(--font-sans);font-size:13px;color:var(--ink-secondary);">
                ${sp.notes.map((n) => `<span><strong style="color:var(--celadon);">${escapeHtml(n.mark)}${escapeHtml(n.term)}</strong>：${escapeHtml(n.desc)}</span>`).join(' &nbsp; ')}
              </div>`
            : ''
        }
      </div>

      ${
        !checked
          ? `
        <div style="margin-bottom:10px;font-size:12.5px;color:var(--ink-tertiary);font-weight:600;">义项词库（点击填入当前高亮空位，点击已填空位可清空）：</div>
        <div class="word-bank">
          ${(sp.wordBank || [])
            .map((chip) => {
              const isUsed = usedValues.includes(chip);
              return `<button type="button" class="bank-chip ${isUsed ? 'used' : ''}" data-story-chip="${escapeHtml(chip)}">${escapeHtml(chip)}</button>`;
            })
            .join('')}
        </div>
      `
          : `
        <div class="translation-reveal-box">
          <h4>标准答案与故事白话译文</h4>
          <p style="margin-bottom:10px;font-size:13.5px;color:var(--celadon-deep);">
            <strong>依次应填：</strong>${sp.segments.filter((s) => typeof s !== 'string').map((s, i) => `(${i + 1}) ${escapeHtml(s.answer)}`).join(' ； ')}
          </p>
          <p>${escapeHtml(sp.translation || '')}</p>
        </div>
      `
      }

      <div style="margin-top:24px;display:flex;justify-content:space-between;align-items:center;">
        <button class="btn btn-ghost" data-switch-step="modern">← 返回现代汉语助记</button>
        ${
          !checked
            ? `<button class="btn btn-primary" id="btn-check-story">核对故事填空</button>`
            : `<button class="btn btn-primary" data-switch-step="passage">下一步：课外语段迁移练 →</button>`
        }
      </div>
    </section>
  `;
}

function renderWordStepPassage(word) {
  const passages = word.passages || [];
  if (!passages.length) {
    return `<section class="card practice-card-lg" style="text-align:center;">本词暂无课外语段迁移练。</section>`;
  }
  if (ui.activePassageIdx >= passages.length) ui.activePassageIdx = 0;
  const p = passages[ui.activePassageIdx];
  const wState = store.ensureWord(word.id);

  const allAnswered = (p.questions || []).every((q) => Boolean(wState.passageAnswers[q.id]));
  const sortedAll = getSortedWords(store.state.sortMode);
  const curIdxInSorted = sortedAll.findIndex((w) => w.id === word.id);
  const nextWord = curIdxInSorted >= 0 && curIdxInSorted < sortedAll.length - 1 ? sortedAll[curIdxInSorted + 1] : null;
  const hasStory = word.storyPractice && word.storyPractice.segments && word.storyPractice.segments.length > 0;

  return `
    <div>
      <div class="passage-tabs">
        ${passages
          .map((item, idx) => {
            const done = (item.questions || []).every((q) => Boolean(wState.passageAnswers[q.id]));
            return `
            <button class="passage-tab-btn ${idx === ui.activePassageIdx ? 'active' : ''}" data-passage-idx="${idx}">
              <span>语段 ${idx + 1} · ${escapeHtml(item.category || '课外文言')}</span>
              ${done ? '<span>✓</span>' : ''}
            </button>
          `;
          })
          .join('')}
      </div>

      <div class="passage-split">
        <section class="card passage-book-card">
          <div class="passage-meta-bar">
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="seal-tag idiom">${escapeHtml(p.category || '课外语段')}</span>
              <span style="font-size:12.5px;color:var(--ink-tertiary);">${escapeHtml(p.source || '')}</span>
            </div>
            <button type="button" class="speak-btn" data-speak="${escapeHtml(p.text)}" data-speak-rate="0.85" data-speak-key="passage-${p.id}">${ICONS.volume}<span>朗读语段</span></button>
          </div>

          <div class="passage-body">
            ${renderClassical(p.text, p.notes || [])}
          </div>

          ${
            p.notes && p.notes.length > 0
              ? `
            <div style="margin-top:16px;font-size:12px;color:var(--ink-tertiary);display:flex;align-items:center;gap:6px;">
              <span class="seal-tag idiom" style="font-size:10.5px;">气泡注释</span>
              <span>悬停或轻点文中 ①② 角标，即可直接浮现字词释义</span>
            </div>
          `
              : ''
          }

          ${
            allAnswered
              ? `
            <div class="translation-reveal-box">
              <h4>参考译文对照（关键词高亮）</h4>
              <p>${renderTranslation(p.translation || '（本语段为简短句，结合解析理解即可）')}</p>
            </div>
          `
              : `
            <div style="margin-top:20px;font-size:12.5px;color:var(--ink-muted);text-align:center;padding:12px;border-top:1px dashed var(--border-hairline);">
              完成右侧试题后，自动展开全文白话参考译文与关键词对照
            </div>
          `
          }
        </section>

        <div>
          ${(p.questions || [])
            .map((q) => {
              const saved = wState.passageAnswers[q.id];
              const hintOpen = ui.openedHints.has(q.id);
              return `
              <section class="card question-card">
                <div class="question-prompt">${renderClassical(q.prompt || '')}</div>

                ${
                  q.type === 'choice' && q.options && q.options.length
                    ? `
                  <div class="choice-list">
                    ${q.options
                      .map((opt) => {
                        let cls = 'choice-option';
                        if (saved) {
                          if (opt.key === q.answer) cls += ' correct';
                          else if (opt.key === saved.value && !saved.correct) cls += ' wrong';
                        }
                        return `
                        <button type="button" class="${cls}" data-choice-q="${escapeHtml(q.id)}" data-choice-val="${escapeHtml(opt.key)}" ${saved ? 'disabled' : ''}>
                          <span class="choice-key">${escapeHtml(opt.key)}</span>
                          <span class="classical-text">${renderClassical(opt.text)}</span>
                        </button>
                      `;
                      })
                      .join('')}
                  </div>
                `
                    : `
                  <div style="display:flex;gap:10px;margin-bottom:14px;">
                    <input
                      type="text"
                      class="clean-input passage-fill-input"
                      data-fill-q="${escapeHtml(q.id)}"
                      placeholder="输入你推断出的词义…"
                      value="${saved ? escapeHtml(saved.value) : ''}"
                      ${saved ? 'disabled' : ''}
                    />
                    ${
                      !saved
                        ? `<button type="button" class="btn btn-primary" data-submit-fill="${escapeHtml(q.id)}">提交</button>`
                        : ''
                    }
                  </div>
                `
                }

                ${
                  q.hint
                    ? `
                  <div class="hint-scaffold">
                    <button type="button" class="hint-trigger-btn" data-toggle-hint="${escapeHtml(q.id)}">
                      ${ICONS.bulb}<span>${hintOpen ? '收起方法点拨' : `卡壳了？查看「${escapeHtml(q.methodTag || '方法点拨')}」提示`}</span>
                    </button>
                    ${
                      hintOpen
                        ? `<div class="hint-box"><strong style="color:var(--ochre);">${escapeHtml(q.methodTag || '推断提示')}：</strong>${escapeHtml(q.hint)}</div>`
                        : ''
                    }
                  </div>
                `
                    : ''
                }

                ${
                  saved
                    ? `
                  <div class="feedback-banner ${saved.correct ? 'correct' : 'wrong'}">
                    <div style="font-weight:700;margin-bottom:4px;">
                      ${saved.correct ? '✓ 推断准确！' : `✗ 参考答案：${escapeHtml(q.answer)}（已收录至错题札记）`}
                    </div>
                    ${q.analysis ? `<div><strong>解析：</strong>${escapeHtml(q.analysis)}</div>` : ''}
                  </div>
                `
                    : ''
                }
              </section>
            `;
            })
            .join('')}

          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;">
            <button class="btn btn-ghost" data-switch-step="${hasStory ? 'story' : 'modern'}">← 上一步</button>
            ${
              ui.activePassageIdx < passages.length - 1
                ? `<button class="btn btn-primary" data-passage-idx="${ui.activePassageIdx + 1}">下一篇课外语段 →</button>`
                : nextWord
                ? `<button class="btn btn-primary" data-open-word="${nextWord.id}">完成本词！进入「${nextWord.code} ${nextWord.char}」→</button>`
                : `<button class="btn btn-primary" data-nav="zhi">120 实词全通关！前往虚词实验室 →</button>`
            }
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderWordStudio() {
  const word = getActiveWord();
  const wState = store.ensureWord(word.id);
  const comp = store.getWordCompletion(word);
  const sortedAll = getSortedWords(store.state.sortMode);
  const curIdx = sortedAll.findIndex((w) => w.id === word.id);
  const prevWord = curIdx > 0 ? sortedAll[curIdx - 1] : null;
  const nextWord = curIdx >= 0 && curIdx < sortedAll.length - 1 ? sortedAll[curIdx + 1] : null;
  const todayWords = getTodayWords(false);
  const pillWords = todayWords.some((w) => w.id === word.id)
    ? todayWords
    : [word, ...todayWords.slice(0, 4)];

  const hasModern = word.modernPractice && word.modernPractice.length > 0;
  const hasStory = word.storyPractice && word.storyPractice.segments && word.storyPractice.segments.length > 0;
  const allPassagesDone = (word.passages || [])
    .flatMap((p) => p.questions || [])
    .every((q) => Boolean(wState.passageAnswers[q.id]));

  const steps = [{ id: 'learn', label: '① 说文与义项', done: wState.learned }];
  let stepNo = 2;
  const circled = ['', '①', '②', '③', '④'];
  if (hasModern) steps.push({ id: 'modern', label: `${circled[stepNo++]} 现代助记`, done: wState.modernChecked });
  if (hasStory) steps.push({ id: 'story', label: `${circled[stepNo++]} 小故事练兵`, done: wState.storyChecked });
  steps.push({ id: 'passage', label: `${circled[stepNo++]} 课外迁移练`, done: allPassagesDone });

  if (!steps.some((s) => s.id === ui.activeStep)) {
    ui.activeStep = 'learn';
  }

  let bodyHtml = '';
  if (ui.activeStep === 'learn') bodyHtml = renderWordStepLearn(word);
  else if (ui.activeStep === 'modern') bodyHtml = renderWordStepModern(word);
  else if (ui.activeStep === 'story') bodyHtml = renderWordStepStory(word);
  else bodyHtml = renderWordStepPassage(word);

  return `
    <div class="page-container">
      <div class="studio-topbar" style="flex-wrap:wrap;">
        <div class="studio-word-switcher" style="flex-wrap:wrap;">
          <button class="word-pill-btn" ${prevWord ? `data-open-word="${prevWord.id}"` : 'disabled style="opacity:0.35;cursor:default;"'} title="上一个实词">‹</button>
          ${pillWords
            .map((w) => {
              const c = store.getWordCompletion(w);
              return `
            <button class="word-pill-btn ${w.id === word.id ? 'active' : ''} ${c.mastered ? 'mastered' : ''}" data-open-word="${w.id}">
              ${c.mastered ? '✓ ' : ''}${w.code} ${w.char}
            </button>
          `;
            })
            .join('')}
          <button class="word-pill-btn" ${nextWord ? `data-open-word="${nextWord.id}"` : 'disabled style="opacity:0.35;cursor:default;"'} title="下一个实词">›</button>
          <button class="word-pill-btn ${comp.mastered ? 'mastered active' : ''}" id="btn-toggle-mastered" style="margin-left:4px;" title="手动标记或取消本词过关状态">
            ${comp.mastered ? '✓ 已过关' : '标记已过关'}
          </button>
        </div>

        <div class="studio-steps">
          ${steps
            .map(
              (s) => `
            <button class="studio-step-tab ${ui.activeStep === s.id ? 'active' : ''}" data-switch-step="${s.id}">
              <span>${s.label}</span>
              ${s.done ? '<span class="step-check">✓</span>' : ''}
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      ${bodyHtml}
    </div>
  `;
}

// ============================================================================
// 视图 3：120 实词点亮墙（按考频 / 按课本年级 / 按音序 + 过关变色）
// ============================================================================
function renderCatalogWall() {
  const mode = store.state.sortMode;
  let list = getSortedWords(mode);
  const q = ui.wallQuery.trim().toLowerCase();
  if (q) {
    list = list.filter((item) => {
      const cat = CATALOG_MAP[item.id] || {};
      return (
        item.char.includes(q) ||
        (cat.letter && cat.letter.toLowerCase() === q) ||
        String(item.id) === q ||
        (item.gradeLabel && item.gradeLabel.includes(q))
      );
    });
  }

  const globalSum = store.getGlobalSummary(WORDS_DATA);

  return `
    <div class="page-container">
      <div class="wall-controls">
        <div>
          <h2 style="font-family:var(--font-serif);font-size:24px;">中考常考 120 实词点亮墙</h2>
          <div class="wall-legend">
            <span class="legend-item"><span class="legend-swatch mastered"></span>已过关 (${globalSum.mastered})</span>
            <span class="legend-item"><span class="legend-swatch progress"></span>学习中 (${globalSum.inProgress})</span>
            <span class="legend-item"><span class="legend-swatch todo"></span>未开始 (${120 - globalSum.mastered - globalSum.inProgress})</span>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <input
            type="text"
            id="wall-search-input"
            class="wall-search-input"
            placeholder="搜汉字 / 年级 / 字母 / 序号…"
            value="${escapeHtml(ui.wallQuery)}"
          />
          <div class="studio-steps">
            <button class="studio-step-tab ${mode === 'freq' ? 'active' : ''}" data-set-sort="freq">按考频</button>
            <button class="studio-step-tab ${mode === 'grade' ? 'active' : ''}" data-set-sort="grade">按课本年级</button>
            <button class="studio-step-tab ${mode === 'letter' ? 'active' : ''}" data-set-sort="letter">按音序</button>
          </div>
        </div>
      </div>

      <div class="wall-grid">
        ${list
          .map((item) => {
            const cat = CATALOG_MAP[item.id] || {};
            const comp = store.getWordCompletion(item);
            const isMastered = comp.mastered;
            const isProg = !isMastered && comp.pct > 0;
            const cls = isMastered
              ? 'wall-tile ready mastered'
              : isProg
              ? 'wall-tile ready in-progress'
              : 'wall-tile ready';
            const subLabel = isMastered
              ? '已过关'
              : mode === 'grade'
              ? `${item.gradeLabel || ''} · ${item.freq}次`
              : mode === 'letter'
              ? `${cat.letter || ''} · ${item.freq}次`
              : `考频 ${item.freq}次`;
            return `
            <button type="button" class="${cls}" data-open-word="${item.id}" title="${item.gradeLabel || ''} · 教材考频 ${item.freq} 次">
              <span class="wall-tile-id">${String(item.id).padStart(2, '0')}</span>
              ${isMastered ? '<span class="wall-tile-check">✓</span>' : ''}
              <span class="wall-tile-char">${item.char}</span>
              <span class="wall-tile-freq">${subLabel}</span>
            </button>
          `;
          })
          .join('')}
      </div>
    </div>
  `;
}

// ============================================================================
// 视图 4：虚词归类实验室（12 个虚词全量切换）
// ============================================================================
function renderZhiLab() {
  const z = getActiveFw();
  const fwState = store.ensureFw(z.code);
  const assigns = fwState.assignments || {};
  const checked = fwState.checked;

  const sentences = z.sentences || [];
  const filteredSentences =
    ui.zhiGradeFilter === 'all' ? sentences : sentences.filter((s) => s.grade === ui.zhiGradeFilter);

  const totalAssigned = Object.keys(assigns).length;
  let correctCount = 0;
  if (checked) {
    sentences.forEach((s) => {
      if (assigns[s.id] === s.bucketId) correctCount++;
    });
  }

  return `
    <div class="page-container">
      <!-- 12 虚词切换条 -->
      <div class="topic-strip">
        ${FUNCTION_WORDS.map((fw) => {
          const st = store.ensureFw(fw.code);
          const doneN = Object.keys(st.assignments || {}).length;
          const totalN = (fw.sentences || []).length;
          return `
            <button type="button" class="topic-pill ${fw.code === z.code ? 'active' : ''}" data-select-fw="${fw.code}">
              <span style="font-family:var(--font-serif);font-size:15px;">${fw.code} ${fw.char}</span>
              <span style="font-size:11px;opacity:0.72;">${doneN}/${totalN}</span>
            </button>
          `;
        }).join('')}
      </div>

      <section class="card zhi-header-card">
        <div>
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
            <span class="seal-tag idiom">附录 1 · 虚词 ${z.code}</span>
            <h2 style="font-family:var(--font-serif);font-size:24px;">${z.char}</h2>
            <button type="button" class="speak-btn" data-speak="${escapeHtml(z.char)}" data-speak-rate="0.8" data-speak-key="fw-char-${z.code}">${ICONS.volume}<span>${escapeHtml(z.pinyin || '')}</span></button>
          </div>
          <p style="font-size:13.5px;color:var(--ink-secondary);line-height:1.65;margin-bottom:12px;">${escapeHtml(z.tip || '')}</p>
          ${
            z.mnemonic
              ? `<div style="padding:11px 14px;border-radius:10px;background:var(--ochre-soft);border:1px solid var(--ochre-border);font-size:13.5px;color:var(--ink-primary);">
                  <strong>速记口诀：</strong>${escapeHtml(z.mnemonic)}
                </div>`
              : ''
          }
        </div>
        <div style="background:#FAF7F0;padding:16px 18px;border-radius:14px;border:1px solid var(--border-hairline);">
          <div style="font-size:12px;font-weight:700;color:var(--celadon);margin-bottom:8px;">教材典范例句</div>
          ${(z.classicExamples || [])
            .map(
              (ex) => `
            <div style="margin-bottom:8px;font-size:13.5px;">
              <div class="classical-text" style="font-weight:600;">${renderClassical(ex.text)}</div>
              <div style="font-size:12px;color:var(--ink-tertiary);">→ ${escapeHtml(ex.usage)}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </section>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:12px;">
        <div class="studio-steps">
          ${['all', '七年级', '八年级', '九年级']
            .map(
              (g) => `
            <button class="studio-step-tab ${ui.zhiGradeFilter === g ? 'active' : ''}" data-zhi-grade="${g}">
              ${g === 'all' ? `全部 ${sentences.length} 句` : g}
            </button>
          `
            )
            .join('')}
        </div>

        <div style="display:flex;align-items:center;gap:10px;">
          ${
            checked
              ? `<span class="seal-tag idiom" style="padding:6px 12px;font-size:13px;">归类得分：${correctCount} / ${sentences.length}</span>`
              : `<span style="font-size:13px;color:var(--ink-tertiary);">已归类 ${totalAssigned} / ${sentences.length} 句（点击句子再点右侧桶，或直接拖拽）</span>`
          }
          <button class="btn btn-secondary btn-sm" id="btn-reset-zhi">清空重置</button>
          <button class="btn btn-primary btn-sm" id="btn-check-zhi">${checked ? '重新核对' : '一键核对归类'}</button>
        </div>
      </div>

      <div class="zhi-lab-grid">
        <section class="card sentence-pool-card">
          <div style="font-family:var(--font-serif);font-size:16px;font-weight:700;">教材原句池</div>
          <div class="sentence-chip-list">
            ${filteredSentences
              .map((s) => {
                const isSelected = ui.selectedZhiSentence === s.id;
                const isAssigned = Boolean(assigns[s.id]);
                return `
                <button
                  type="button"
                  draggable="true"
                  class="sentence-chip ${isSelected ? 'selected' : ''} ${isAssigned ? 'assigned' : ''}"
                  data-zhi-sentence="${s.id}"
                >
                  <span class="classical-text" style="font-size:15px;display:inline-flex;align-items:center;gap:5px;">
                    <span class="speak-btn-inline" data-speak="${escapeHtml(s.text)}" data-speak-rate="0.86" data-speak-key="fw-${z.code}-s-${s.id}" title="朗读此句">${ICONS.volume}</span>
                    <strong style="color:var(--celadon);">${escapeHtml(s.num)}</strong>${renderClassical(s.text)}
                  </span>
                  <span style="font-size:11.5px;color:var(--ink-tertiary);white-space:nowrap;">${escapeHtml(s.source || '')}</span>
                </button>
              `;
              })
              .join('')}
          </div>
        </section>

        <section class="bucket-grid">
          ${(z.buckets || [])
            .map((b) => {
              const itemsInBucket = sentences.filter((s) => assigns[s.id] === b.id);
              return `
              <div class="bucket-card" data-zhi-bucket="${b.id}">
                <div class="bucket-title">${b.id}. ${escapeHtml(b.title)}</div>
                <div class="bucket-desc">${escapeHtml(b.desc)}</div>
                <div class="bucket-items">
                  ${
                    itemsInBucket.length === 0
                      ? `<span style="font-size:12px;color:var(--ink-muted);">点击或拖入对应句子</span>`
                      : itemsInBucket
                          .map((s) => {
                            let pCls = 'bucket-pill';
                            if (checked) pCls += s.bucketId === b.id ? ' correct' : ' wrong';
                            return `<span class="${pCls}" data-remove-zhi="${s.id}" title="点击移出">${escapeHtml(s.num)} ${escapeHtml(s.text.replace(/\[|\]/g, ''))} ×</span>`;
                          })
                          .join('')
                  }
                </div>
              </div>
            `;
            })
            .join('')}
        </section>
      </div>
    </div>
  `;
}

// ============================================================================
// 视图 5：文化常识馆（10 大专题全量切换）
// ============================================================================
function startCultureQuiz() {
  const topic = getActiveCulture();
  const items = topic.items || [];
  ui.quizList = items.map((item) => {
    const ex = item.examples && item.examples.length ? item.examples[0] : null;
    const pool = items.length >= 4 ? items : CULTURE_TOPICS.flatMap((t) => t.items || []);
    const distractors = pool
      .filter((other) => other.id !== item.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const options = [item, ...distractors].sort(() => Math.random() - 0.5);
    return { item, ex, options };
  });
  ui.quizIndex = 0;
  ui.quizScore = 0;
  ui.quizAnswered = null;
  ui.cultureMode = 'quiz';
}

function renderCultureView() {
  const topic = getActiveCulture();
  const mastered = store.state.cultureMastered;
  const items = topic.items || [];

  let contentHtml = '';
  if (ui.cultureMode === 'cards') {
    contentHtml = `
      <div class="culture-cards-grid">
        ${items
          .map((item) => {
            const isFlipped = ui.flippedCards.has(item.id);
            const isMastered = Boolean(mastered[item.id]);
            const firstEx = item.examples && item.examples.length ? item.examples[0] : null;
            return `
            <div class="flip-card ${isFlipped ? 'flipped' : ''}" data-flip-culture="${escapeHtml(item.id)}">
              <div class="flip-card-inner">
                <div class="flip-face flip-front">
                  <div class="flip-front-top">
                    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                      <span class="flip-term" style="${item.term.length > 2 ? 'font-size:26px;' : ''}">${escapeHtml(item.term)}</span>
                      ${
                        item.pinyin
                          ? `<button type="button" class="speak-btn" data-speak="${escapeHtml(item.term)}" data-speak-rate="0.8" data-speak-key="cul-${escapeHtml(item.id)}" title="听读音">${ICONS.volume}<span>${escapeHtml(item.pinyin)}</span></button>`
                          : ''
                      }
                    </div>
                    <span class="seal-tag ${(item.tag || '').includes('易错') ? 'high-freq' : 'real-exam'}">${escapeHtml(item.tag || topic.title)}</span>
                  </div>
                  <div style="margin:8px 0;">
                    ${
                      firstEx
                        ? `<div class="classical-text" style="font-size:15.5px;">${renderClassical(firstEx.text)}</div>
                           <div style="font-size:12px;color:var(--ink-tertiary);margin-top:2px;">${escapeHtml(firstEx.source || '')}</div>`
                        : `<div style="font-size:13.5px;color:var(--ink-tertiary);">点击翻转查看该文化常识的准确含义</div>`
                    }
                  </div>
                  <div class="flip-hint-footer">
                    <span>点击翻转查看释义</span>
                    <span>${isMastered ? '✓ 已翻阅掌握' : ''}</span>
                  </div>
                </div>

                <div class="flip-face flip-back">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-family:var(--font-serif);font-size:18px;font-weight:700;">${escapeHtml(item.term)}${item.pinyin ? `（${escapeHtml(item.pinyin)}）` : ''}</span>
                    <span style="font-size:11.5px;opacity:0.8;">${escapeHtml(item.tag || '')}</span>
                  </div>
                  <div class="flip-meaning">${escapeHtml(item.meaning || '')}</div>
                  ${
                    item.examples && item.examples.length
                      ? `<div style="font-size:12px;opacity:0.88;">
                          ${item.examples.slice(0, 2).map((e) => `<div>· ${escapeHtml(e.text.replace(/\[|\]/g, ''))}${e.source ? `（${escapeHtml(e.source)}）` : ''}</div>`).join('')}
                        </div>`
                      : ''
                  }
                  <div class="flip-hint-footer">
                    <span>再次点击翻回正面</span>
                    <span>✓ 已计入掌握</span>
                  </div>
                </div>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;
  } else {
    if (ui.quizIndex >= ui.quizList.length) {
      contentHtml = `
        <section class="card practice-card-lg" style="text-align:center;">
          <div style="font-family:var(--font-serif);font-size:44px;color:var(--celadon);margin-bottom:10px;">善</div>
          <h3 style="font-family:var(--font-serif);font-size:26px;margin-bottom:8px;">「${escapeHtml(topic.title)}」速测完成！</h3>
          <p style="font-size:16px;color:var(--ink-secondary);margin-bottom:22px;">
            本次得分：<strong style="color:var(--celadon);font-size:24px;">${ui.quizScore} / ${ui.quizList.length}</strong>
          </p>
          <div style="display:flex;justify-content:center;gap:12px;">
            <button class="btn btn-secondary" data-culture-mode="cards">返回闪卡复习</button>
            <button class="btn btn-primary" id="btn-restart-quiz">再来一轮挑战</button>
          </div>
        </section>
      `;
    } else {
      const q = ui.quizList[ui.quizIndex];
      contentHtml = `
        <section class="card practice-card-lg">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
            <span class="seal-tag idiom">第 ${ui.quizIndex + 1} / ${ui.quizList.length} 题</span>
            <span style="font-size:13px;color:var(--ink-tertiary);">当前得分：${ui.quizScore}</span>
          </div>
          <p style="font-size:14px;color:var(--ink-secondary);margin-bottom:8px;">
            ${q.ex ? `根据下列古文例句，选出「${escapeHtml(q.item.term)}」的准确含义：` : `请选出文化常识「${escapeHtml(q.item.term)}」的准确含义：`}
          </p>
          <div style="padding:20px 24px;border-radius:14px;background:#FAF7F0;margin-bottom:20px;">
            <div class="classical-text" style="font-size:22px;font-weight:700;">
              ${q.ex ? renderClassical(q.ex.text) : escapeHtml(q.item.term)}
            </div>
            ${q.ex && q.ex.source ? `<div style="font-size:12.5px;color:var(--ink-tertiary);margin-top:6px;">${escapeHtml(q.ex.source)}</div>` : ''}
          </div>
          <div class="choice-list">
            ${q.options
              .map((opt, idx) => {
                const key = ['A', 'B', 'C', 'D'][idx];
                let cls = 'choice-option';
                if (ui.quizAnswered) {
                  if (opt.id === q.item.id) cls += ' correct';
                  else if (opt.id === ui.quizAnswered) cls += ' wrong';
                }
                return `
                <button type="button" class="${cls}" data-quiz-opt="${escapeHtml(opt.id)}" ${ui.quizAnswered ? 'disabled' : ''}>
                  <span class="choice-key">${key}</span>
                  <span>${escapeHtml(opt.meaning)}</span>
                </button>
              `;
              })
              .join('')}
          </div>
          ${
            ui.quizAnswered
              ? `<div style="text-align:right;margin-top:16px;"><button class="btn btn-primary" id="btn-next-quiz">下一题 →</button></div>`
              : ''
          }
        </section>
      `;
    }
  }

  return `
    <div class="page-container">
      <!-- 10 大文化常识专题切换条 -->
      <div class="topic-strip">
        ${CULTURE_TOPICS.map(
          (t) => `
          <button type="button" class="topic-pill ${t.code === topic.code ? 'active' : ''}" data-select-culture="${t.code}">
            <span>${t.code} ${escapeHtml(t.title)}</span>
          </button>
        `
        ).join('')}
      </div>

      <div class="wall-controls">
        <div>
          <span class="seal-tag real-exam" style="margin-bottom:6px;">附录 2 · 专题 ${topic.code}</span>
          <h2 style="font-family:var(--font-serif);font-size:24px;">${escapeHtml(topic.title)}</h2>
          <p style="font-size:13.5px;color:var(--ink-secondary);margin-top:4px;">${escapeHtml(topic.intro || '')}</p>
        </div>
        <div class="studio-steps">
          <button class="studio-step-tab ${ui.cultureMode === 'cards' ? 'active' : ''}" data-culture-mode="cards">${ICONS.cards}<span>3D 精读闪卡</span></button>
          <button class="studio-step-tab ${ui.cultureMode === 'quiz' ? 'active' : ''}" data-culture-mode="quiz">${ICONS.bolt}<span>本专题速测（${items.length} 题）</span></button>
        </div>
      </div>

      ${contentHtml}
    </div>
  `;
}

// ============================================================================
// 视图 6：错题札记
// ============================================================================
function renderMistakesView() {
  const list = store.state.mistakes;
  return `
    <div class="page-container">
      <div class="wall-controls">
        <div>
          <h2 style="font-family:var(--font-serif);font-size:24px;">错题札记</h2>
          <p style="font-size:13.5px;color:var(--ink-secondary);margin-top:4px;">做错的题目与薄弱推断方法会自动沉淀在这里，攻克后可移出。</p>
        </div>
        <button class="btn btn-secondary btn-sm" id="btn-reset-all">重置全部学习数据</button>
      </div>

      ${
        list.length === 0
          ? `
        <section class="card practice-card-lg" style="text-align:center;padding:56px 24px;">
          <div style="font-family:var(--font-serif);font-size:42px;color:var(--celadon);margin-bottom:12px;">净</div>
          <h3 style="font-family:var(--font-serif);font-size:20px;margin-bottom:6px;">当前错题札记空空如也</h3>
          <p style="font-size:13.5px;color:var(--ink-tertiary);">去实词精研台挑战课外语段迁移练，错题会自动归档到这里。</p>
        </section>
      `
          : list
              .map(
                (m) => `
        <section class="card" style="padding:22px 26px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="seal-tag high-freq">实词 · ${escapeHtml(m.wordChar)}</span>
              <span class="seal-tag neutral">${escapeHtml(m.sourceLabel)}</span>
              ${m.methodTag ? `<span class="seal-tag real-exam">${escapeHtml(m.methodTag)}</span>` : ''}
            </div>
            <button class="btn btn-secondary btn-sm" data-remove-mistake="${escapeHtml(m.id)}">✓ 我已攻克</button>
          </div>
          <div style="font-size:15.5px;font-weight:600;margin-bottom:10px;">${renderClassical(m.prompt)}</div>
          <div style="display:flex;gap:20px;font-size:13.5px;margin-bottom:8px;">
            <span style="color:var(--cinnabar);">你的作答：${escapeHtml(m.userAnswer || '（未填）')}</span>
            <span style="color:var(--celadon);font-weight:700;">参考答案：${escapeHtml(m.correctAnswer)}</span>
          </div>
          ${m.analysis ? `<div style="font-size:13px;color:var(--ink-secondary);background:#FAF7F0;padding:10px 14px;border-radius:10px;">${escapeHtml(m.analysis)}</div>` : ''}
        </section>
      `
              )
              .join('')
      }
    </div>
  `;
}

// ============================================================================
// 8 大推断法抽屉
// ============================================================================
function renderDrawer() {
  const root = document.getElementById('drawer-root');
  if (!ui.drawerOpen) {
    root.innerHTML = '';
    return;
  }
  root.innerHTML = `
    <div class="drawer-backdrop" id="drawer-backdrop">
      <div class="drawer-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid var(--border-hairline);">
          <div>
            <h2 style="font-family:var(--font-serif);font-size:20px;">文言实词 8 大推断方法</h2>
            <p style="font-size:12.5px;color:var(--ink-tertiary);margin-top:2px;">万唯原书方法点拨 · 随时翻阅</p>
          </div>
          <button class="btn btn-ghost btn-sm" id="close-drawer">关闭 ✕</button>
        </div>
        ${EIGHT_METHODS.map(
          (m, idx) => `
          <div class="method-card-item">
            <h4>方法 ${idx + 1} · ${m.name}</h4>
            <p>${m.desc}</p>
          </div>
        `
        ).join('')}
      </div>
    </div>
  `;
}

// ============================================================================
// 总渲染调度
// ============================================================================
function render() {
  if (!ui.loaded) return;
  renderTopbar();
  const main = document.getElementById('main-canvas');
  if (ui.route === 'dashboard') main.innerHTML = renderDashboard();
  else if (ui.route === 'word') main.innerHTML = renderWordStudio();
  else if (ui.route === 'catalog') main.innerHTML = renderCatalogWall();
  else if (ui.route === 'zhi') main.innerHTML = renderZhiLab();
  else if (ui.route === 'culture') main.innerHTML = renderCultureView();
  else if (ui.route === 'mistakes') main.innerHTML = renderMistakesView();
  renderDrawer();
}

// ============================================================================
// 全局事件委托
// ============================================================================
document.addEventListener('click', (e) => {
  const target = e.target;

  // 语音朗读（最优先拦截）
  const speakBtn = target.closest('[data-speak]');
  if (speakBtn) {
    e.stopPropagation();
    const text = speakBtn.dataset.speak;
    const rate = Number(speakBtn.dataset.speakRate) || 0.88;
    const key = speakBtn.dataset.speakKey || text;
    speakText(text, { rate, key, btnEl: speakBtn });
    return;
  }

  // 点击气泡注释角标：切换气泡固定展开（适配 iPad 触控），点空白处自动关闭
  const noteTrigger = target.closest('.note-trigger');
  if (noteTrigger) {
    e.stopPropagation();
    const anchor = noteTrigger.closest('.note-anchor');
    const wasOpen = anchor.classList.contains('open');
    document.querySelectorAll('.note-anchor.open').forEach((el) => el.classList.remove('open'));
    if (!wasOpen) anchor.classList.add('open');
    return;
  }
  if (!target.closest('.note-popover')) {
    document.querySelectorAll('.note-anchor.open').forEach((el) => el.classList.remove('open'));
  }

  // 导航切换
  const navBtn = target.closest('[data-nav]');
  if (navBtn) {
    stopSpeaking();
    ui.route = navBtn.dataset.nav;
    document.getElementById('main-canvas').scrollTop = 0;
    render();
    return;
  }

  // 三维排序切换（按考频 / 按课本年级 / 按音序）
  const setSortBtn = target.closest('[data-set-sort]');
  if (setSortBtn) {
    store.setSortMode(setSortBtn.dataset.setSort);
    getTodayWords(true);
    render();
    return;
  }

  // 自由设定今天学几个实词
  const setDailyBtn = target.closest('[data-set-daily]');
  if (setDailyBtn) {
    store.setDailyCount(Number(setDailyBtn.dataset.setDaily));
    getTodayWords(true);
    showToast(`已将今日学习目标调整为 ${store.state.dailyCount} 个实词`);
    render();
    return;
  }

  // 换一批未过关新词
  if (target.closest('#btn-refresh-batch')) {
    getTodayWords(true);
    showToast('已为你重新抽取未过关的实词');
    render();
    return;
  }

  // 手动一键标记/取消已过关
  if (target.closest('#btn-toggle-mastered')) {
    const word = getActiveWord();
    const nowMastered = store.toggleManualMastered(word.id);
    showToast(nowMastered ? `「${word.char}」已标记过关并点亮变色！` : `已取消「${word.char}」的过关标记`);
    render();
    return;
  }

  // 打开某个实词
  const openWordEl = target.closest('[data-open-word]');
  if (openWordEl) {
    stopSpeaking();
    const wid = Number(openWordEl.dataset.openWord);
    const wObj = WORDS_DATA.find((w) => w.id === wid);
    if (wObj) {
      ui.activeWordId = wid;
      ui.route = 'word';
      ui.activeStep = 'learn';
      ui.activePassageIdx = 0;
      ui.activeStoryBlank = 0;
      document.getElementById('main-canvas').scrollTop = 0;
      render();
    }
    return;
  }

  // 8 大方法抽屉
  if (target.closest('#open-methods-drawer')) {
    ui.drawerOpen = true;
    renderDrawer();
    return;
  }
  if (target.closest('#close-drawer') || target.id === 'drawer-backdrop') {
    ui.drawerOpen = false;
    renderDrawer();
    return;
  }

  // 实词精研台：切换步骤
  const stepBtn = target.closest('[data-switch-step]');
  if (stepBtn) {
    ui.activeStep = stepBtn.dataset.switchStep;
    document.getElementById('main-canvas').scrollTop = 0;
    render();
    return;
  }

  if (target.closest('#toggle-tree-mode')) {
    ui.treeExpandAll = !ui.treeExpandAll;
    render();
    return;
  }

  const treeNode = target.closest('[data-toggle-node]');
  if (treeNode && !ui.treeExpandAll) {
    const id = treeNode.dataset.toggleNode;
    if (ui.expandedTreeNodes.has(id)) ui.expandedTreeNodes.delete(id);
    else ui.expandedTreeNodes.add(id);
    render();
    return;
  }

  if (target.closest('#toggle-mask-mode')) {
    ui.maskMode = !ui.maskMode;
    ui.revealedMasks.clear();
    render();
    return;
  }

  const maskEl = target.closest('[data-reveal-mask]');
  if (maskEl && ui.maskMode) {
    const k = maskEl.dataset.revealMask;
    if (ui.revealedMasks.has(k)) ui.revealedMasks.delete(k);
    else ui.revealedMasks.add(k);
    render();
    return;
  }

  const completeLearnBtn = target.closest('#btn-complete-learn');
  if (completeLearnBtn) {
    const word = getActiveWord();
    store.markLearned(word.id);
    ui.activeStep = completeLearnBtn.dataset.nextStep || 'modern';
    showToast(`已完成「${word.char}」说文与义项精读`);
    document.getElementById('main-canvas').scrollTop = 0;
    render();
    return;
  }

  // Step 2: 核对现代汉语助记
  if (target.closest('#btn-check-modern')) {
    const word = getActiveWord();
    const inputs = document.querySelectorAll('.modern-input');
    const answers = {};
    let allCorrect = true;
    inputs.forEach((inp) => {
      const id = inp.dataset.modernId;
      const val = inp.value.trim();
      answers[id] = val;
      const item = (word.modernPractice || []).find((m) => m.id === id);
      if (!item) return;
      const ok = checkFillAnswer(val, item.accept || [item.answer]);
      if (!ok) {
        allCorrect = false;
        store.addMistake({
          id: item.id,
          wordChar: word.char,
          sourceLabel: '现代汉语助记',
          prompt: `解释加点字：${item.phrase}`,
          userAnswer: val,
          correctAnswer: item.answer,
          methodTag: '联系词语法',
          analysis: `在“${item.phrase.replace(/\[|\]/g, '')}”中，“${word.char}”的意思是「${item.answer}」。`,
        });
      }
    });
    store.saveModernResult(word.id, answers, allCorrect);
    showToast(allCorrect ? '全部答对！漂亮！' : '已核对，错题已自动收录至错题札记');
    render();
    return;
  }

  if (target.closest('#btn-retry-modern')) {
    const word = getActiveWord();
    const wState = store.ensureWord(word.id);
    wState.modernChecked = false;
    wState.modernAnswers = {};
    store.save();
    render();
    return;
  }

  // Step 3: 小故事
  const slotBtn = target.closest('[data-story-slot]');
  if (slotBtn) {
    const word = getActiveWord();
    const wState = store.ensureWord(word.id);
    if (wState.storyChecked) return;
    const idx = Number(slotBtn.dataset.storySlot);
    if (wState.storyBlanks[idx]) {
      delete wState.storyBlanks[idx];
      store.save();
    }
    ui.activeStoryBlank = idx;
    render();
    return;
  }

  const chipBtn = target.closest('[data-story-chip]');
  if (chipBtn) {
    const word = getActiveWord();
    const wState = store.ensureWord(word.id);
    if (wState.storyChecked) return;
    const text = chipBtn.dataset.storyChip;
    const totalBlanks = word.storyPractice.segments.filter((s) => typeof s !== 'string').length;
    wState.storyBlanks[ui.activeStoryBlank] = text;
    store.save();
    for (let i = 0; i < totalBlanks; i++) {
      const next = (ui.activeStoryBlank + 1 + i) % totalBlanks;
      if (!wState.storyBlanks[next]) {
        ui.activeStoryBlank = next;
        break;
      }
    }
    render();
    return;
  }

  if (target.closest('#btn-check-story')) {
    const word = getActiveWord();
    const wState = store.ensureWord(word.id);
    const blanks = word.storyPractice.segments.filter((s) => typeof s !== 'string');
    let allCorrect = true;
    blanks.forEach((b) => {
      if (!checkFillAnswer(wState.storyBlanks[b.blank] || '', b.accept || [b.answer])) {
        allCorrect = false;
      }
    });
    store.saveStoryResult(word.id, wState.storyBlanks, allCorrect);
    showToast(allCorrect ? '小故事全部填对，太棒了！' : '已核对并展开故事参考译文');
    render();
    return;
  }

  if (target.closest('#btn-retry-story')) {
    const word = getActiveWord();
    const wState = store.ensureWord(word.id);
    wState.storyChecked = false;
    wState.storyBlanks = {};
    ui.activeStoryBlank = 0;
    store.save();
    render();
    return;
  }

  // Step 4: 课外语段
  const passageTab = target.closest('[data-passage-idx]');
  if (passageTab) {
    ui.activePassageIdx = Number(passageTab.dataset.passageIdx);
    render();
    return;
  }

  const hintBtn = target.closest('[data-toggle-hint]');
  if (hintBtn) {
    const qId = hintBtn.dataset.toggleHint;
    if (ui.openedHints.has(qId)) ui.openedHints.delete(qId);
    else ui.openedHints.add(qId);
    render();
    return;
  }

  const choiceBtn = target.closest('[data-choice-q]');
  if (choiceBtn) {
    const word = getActiveWord();
    const qId = choiceBtn.dataset.choiceQ;
    const val = choiceBtn.dataset.choiceVal;
    const p = word.passages[ui.activePassageIdx];
    const q = p.questions.find((item) => item.id === qId);
    const ok = val === q.answer;
    store.savePassageAnswer(word.id, qId, { value: val, correct: ok });
    if (!ok) {
      store.addMistake({
        id: qId,
        wordChar: word.char,
        sourceLabel: `课外迁移 · ${p.source || ''}`,
        prompt: q.prompt,
        userAnswer: `选 ${val}`,
        correctAnswer: `选 ${q.answer}`,
        methodTag: q.methodTag,
        analysis: q.analysis,
      });
    }
    showToast(ok ? '✓ 选对了！已展开解析与参考译文' : '已核对，错题已收入错题札记');
    render();
    return;
  }

  const fillBtn = target.closest('[data-submit-fill]');
  if (fillBtn) {
    const word = getActiveWord();
    const qId = fillBtn.dataset.submitFill;
    const inp = document.querySelector(`.passage-fill-input[data-fill-q="${qId}"]`);
    const val = inp ? inp.value.trim() : '';
    if (!val) {
      showToast('请先输入你推断出的词义');
      return;
    }
    const p = word.passages[ui.activePassageIdx];
    const q = p.questions.find((item) => item.id === qId);
    const ok = checkFillAnswer(val, q.accept || [q.answer]);
    store.savePassageAnswer(word.id, qId, { value: val, correct: ok });
    if (!ok) {
      store.addMistake({
        id: qId,
        wordChar: word.char,
        sourceLabel: `课外迁移 · ${p.source || ''}`,
        prompt: q.prompt,
        userAnswer: val,
        correctAnswer: q.answer,
        methodTag: q.methodTag,
        analysis: q.analysis,
      });
    }
    showToast(ok ? '✓ 推断准确！' : '已核对，错题已收入错题札记');
    render();
    return;
  }

  // 120 墙排序
  const sortBtn = target.closest('[data-wall-sort]');
  if (sortBtn) {
    ui.wallSort = sortBtn.dataset.wallSort;
    render();
    return;
  }

  // 虚词切换
  const selFw = target.closest('[data-select-fw]');
  if (selFw) {
    stopSpeaking();
    ui.activeFwCode = selFw.dataset.selectFw;
    ui.selectedZhiSentence = null;
    ui.zhiGradeFilter = 'all';
    render();
    return;
  }

  const gradeBtn = target.closest('[data-zhi-grade]');
  if (gradeBtn) {
    ui.zhiGradeFilter = gradeBtn.dataset.zhiGrade;
    render();
    return;
  }

  const zhiSent = target.closest('[data-zhi-sentence]');
  if (zhiSent) {
    const id = Number(zhiSent.dataset.zhiSentence);
    ui.selectedZhiSentence = ui.selectedZhiSentence === id ? null : id;
    render();
    return;
  }

  const remZhi = target.closest('[data-remove-zhi]');
  if (remZhi) {
    const fwState = store.ensureFw(ui.activeFwCode);
    delete fwState.assignments[Number(remZhi.dataset.removeZhi)];
    fwState.checked = false;
    store.save();
    render();
    return;
  }

  const zhiBucket = target.closest('[data-zhi-bucket]');
  if (zhiBucket && ui.selectedZhiSentence) {
    const fwState = store.ensureFw(ui.activeFwCode);
    fwState.assignments[ui.selectedZhiSentence] = Number(zhiBucket.dataset.zhiBucket);
    fwState.checked = false;
    store.save();
    ui.selectedZhiSentence = null;
    render();
    return;
  }

  if (target.closest('#btn-check-zhi')) {
    const fwState = store.ensureFw(ui.activeFwCode);
    fwState.checked = true;
    store.save();
    showToast('已核对全部归类结果：黛青为正确，朱砂为需调整');
    render();
    return;
  }

  if (target.closest('#btn-reset-zhi')) {
    const fwState = store.ensureFw(ui.activeFwCode);
    fwState.assignments = {};
    fwState.checked = false;
    ui.selectedZhiSentence = null;
    store.save();
    showToast('已清空当前虚词归类记录');
    render();
    return;
  }

  // 文化常识专题切换
  const selCul = target.closest('[data-select-culture]');
  if (selCul) {
    stopSpeaking();
    ui.activeCultureCode = selCul.dataset.selectCulture;
    ui.cultureMode = 'cards';
    render();
    return;
  }

  const cMode = target.closest('[data-culture-mode]');
  if (cMode) {
    if (cMode.dataset.cultureMode === 'quiz') startCultureQuiz();
    else ui.cultureMode = 'cards';
    render();
    return;
  }

  const flipCard = target.closest('[data-flip-culture]');
  if (flipCard) {
    const id = flipCard.dataset.flipCulture;
    if (ui.flippedCards.has(id)) ui.flippedCards.delete(id);
    else {
      ui.flippedCards.add(id);
      store.state.cultureMastered[id] = true;
      store.save();
    }
    render();
    return;
  }

  const quizOpt = target.closest('[data-quiz-opt]');
  if (quizOpt && !ui.quizAnswered) {
    const chosenId = quizOpt.dataset.quizOpt;
    const q = ui.quizList[ui.quizIndex];
    ui.quizAnswered = chosenId;
    if (chosenId === q.item.id) {
      ui.quizScore++;
      store.state.cultureMastered[q.item.id] = true;
      store.save();
    }
    render();
    return;
  }

  if (target.closest('#btn-next-quiz')) {
    ui.quizIndex++;
    ui.quizAnswered = null;
    render();
    return;
  }

  if (target.closest('#btn-restart-quiz')) {
    startCultureQuiz();
    render();
    return;
  }

  const remMistake = target.closest('[data-remove-mistake]');
  if (remMistake) {
    store.removeMistake(remMistake.dataset.removeMistake);
    showToast('已标记攻克并移出错题札记');
    render();
    return;
  }

  if (target.closest('#btn-reset-all')) {
    if (confirm('确定要清空本设备的所有打卡与答题记录吗？')) {
      store.resetAll();
      ui.openedHints.clear();
      ui.flippedCards.clear();
      showToast('已重置全部学习数据');
      render();
    }
    return;
  }
});

// 自定义今日学习个数
document.addEventListener('change', (e) => {
  if (e.target.id === 'custom-daily-input') {
    const v = Number(e.target.value);
    if (v >= 1 && v <= 20) {
      store.setDailyCount(v);
      getTodayWords(true);
      showToast(`已将今日学习目标调整为 ${v} 个实词`);
      render();
    }
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'wall-search-input') {
    ui.wallQuery = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const newInp = document.getElementById('wall-search-input');
    if (newInp) {
      newInp.focus();
      newInp.setSelectionRange(pos, pos);
    }
  }
});

// 拖拽归类虚词
document.addEventListener('dragstart', (e) => {
  const chip = e.target.closest('[data-zhi-sentence]');
  if (chip) e.dataTransfer.setData('text/plain', chip.dataset.zhiSentence);
});

document.addEventListener('dragover', (e) => {
  const bucket = e.target.closest('[data-zhi-bucket]');
  if (bucket) {
    e.preventDefault();
    bucket.classList.add('drag-over');
  }
});

document.addEventListener('dragleave', (e) => {
  const bucket = e.target.closest('[data-zhi-bucket]');
  if (bucket) bucket.classList.remove('drag-over');
});

document.addEventListener('drop', (e) => {
  const bucket = e.target.closest('[data-zhi-bucket]');
  if (!bucket) return;
  e.preventDefault();
  bucket.classList.remove('drag-over');
  const sId = Number(e.dataTransfer.getData('text/plain'));
  const bId = Number(bucket.dataset.zhiBucket);
  if (sId && bId) {
    const fwState = store.ensureFw(ui.activeFwCode);
    fwState.assignments[sId] = bId;
    fwState.checked = false;
    store.save();
    render();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.classList.contains('passage-fill-input')) {
    const qId = e.target.dataset.fillQ;
    const btn = document.querySelector(`[data-submit-fill="${qId}"]`);
    if (btn) btn.click();
  }
});

// 并行加载全量题库启动应用
async function bootstrap() {
  const main = document.getElementById('main-canvas');
  main.innerHTML = `<div class="page-container" style="text-align:center;padding:120px 20px;color:var(--ink-tertiary);font-family:var(--font-serif);font-size:18px;">正在展开全书 120 实词书案…</div>`;
  try {
    const [wRes, fwRes, cRes] = await Promise.all([
      fetch('./data/words_all.json'),
      fetch('./data/function_words.json'),
      fetch('./data/culture_all.json'),
    ]);
    WORDS_DATA = await wRes.json();
    FUNCTION_WORDS = await fwRes.json();
    CULTURE_TOPICS = await cRes.json();
    ui.loaded = true;
    render();
  } catch (err) {
    main.innerHTML = `<div class="page-container" style="text-align:center;padding:100px 20px;color:var(--cinnabar);">题库加载失败，请刷新重试：${escapeHtml(err.message)}</div>`;
  }
}

bootstrap();
