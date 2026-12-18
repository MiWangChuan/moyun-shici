import { FULL_CATALOG, EIGHT_METHODS } from '../data/catalog.js';
import { WORDS_DATA, FUNCTION_WORD_ZHI, CULTURE_TOPIC_01 } from '../data/day1.js';
import { store } from './store.js';
import { renderClassical, renderTranslation, checkFillAnswer, showToast, escapeHtml, speakText, stopSpeaking } from './utils.js';

// 统一极简线框 SVG 图标集（1.75px stroke, Apple / Lucide 质感）
const ICONS = {
  volume: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  book: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  bulb: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>`,
  eye: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>`,
  cards: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="14" height="16" rx="2"/><path d="M7 5V3a1 1 0 0 1 1-1h11a2 2 0 0 1 2 2v13a1 1 0 0 1-1 1h-3"/></svg>`,
  bolt: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
};

// 为单个实词（含多音字）生成发音按钮 HTML
function renderWordPronounceBtns(word) {
  // 多音字映射：被 pī -> 读“披”，bèi -> 读“被”
  const readings = word.pinyin.split(/[；;]/).map((s) => s.trim()).filter(Boolean);
  return readings
    .map((py, idx) => {
      let speakChar = word.char;
      if (word.char === '被' && py.includes('pī')) speakChar = '披';
      return `<button type="button" class="speak-btn" data-speak="${escapeHtml(speakChar)}" data-speak-rate="0.82" data-speak-key="word-${word.id}-${idx}" title="点击听「${word.char} (${py})」标准读音">${ICONS.volume}<span>${py}</span></button>`;
    })
    .join('');
}

// 运行时 UI 状态（非持久化的当前交互态）
const ui = {
  route: 'dashboard', // 'dashboard' | 'word' | 'catalog' | 'zhi' | 'culture' | 'mistakes'
  activeWordId: 1,
  activeStep: 'learn', // 'learn' | 'modern' | 'story' | 'passage'
  activePassageIdx: 0,
  // Step 1 交互态
  maskMode: false,
  revealedMasks: new Set(),
  expandedTreeNodes: new Set(['n1', 'b1', 'be1']), // 默认展开本义，支持逐步点击推演
  treeExpandAll: true,
  // Step 3 故事填空当前激活的空位
  activeStoryBlank: 0,
  // Step 4 已展开方法提示的题号、已展开注释的气泡
  openedHints: new Set(),
  activeNoteKey: null,
  // 120 墙排序
  wallSort: 'day', // 'day' | 'freq' | 'letter'
  // 虚词实验室
  selectedZhiSentence: null,
  zhiGradeFilter: 'all',
  // 文化常识
  cultureMode: 'cards', // 'cards' | 'quiz'
  flippedCards: new Set(),
  quizIndex: 0,
  quizScore: 0,
  quizAnswered: null,
  quizList: [],
  // 方法点拨抽屉
  drawerOpen: false,
};

function getActiveWord() {
  return WORDS_DATA.find((w) => w.id === ui.activeWordId) || WORDS_DATA[0];
}

// ============================================================================
// 顶部通栏导航渲染（上下结构）
// ============================================================================
function renderTopbar() {
  const topbar = document.getElementById('topbar');
  const day1 = store.getDay1Summary(WORDS_DATA);
  const mistakeCount = store.state.mistakes.length;
  const zhiDoneCount = Object.keys(store.state.zhiAssignments).length;
  const cultureDoneCount = Object.keys(store.state.cultureMastered).length;

  const navItems = [
    { id: 'dashboard', label: '今日书案', badge: 'Day 1' },
    { id: 'word', label: '实词精研', badge: `${day1.masteredWords}/3` },
    { id: 'catalog', label: '120 实词墙', badge: '' },
    { id: 'zhi', label: '虚词 · 之', badge: `${zhiDoneCount}/20` },
    { id: 'culture', label: '文化常识', badge: `${cultureDoneCount}/10` },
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
        <div class="topbar-progress-pill" title="Day 1（安、白、被）完成度">
          <span>Day 1</span>
          <div class="mini-progress-track">
            <div class="mini-progress-fill" style="width:${day1.avgPct}%"></div>
          </div>
          <span style="color:var(--celadon);font-variant-numeric:tabular-nums;">${day1.avgPct}%</span>
        </div>
        <button class="topbar-method-btn" id="open-methods-drawer">
          ${ICONS.book}<span>8 大推断法</span>
        </button>
      </div>
    </div>
  `;
}

// ============================================================================
// 视图 1：今日书案（Dashboard）
// ============================================================================
function renderDashboard() {
  const day1 = store.getDay1Summary(WORDS_DATA);
  const zhiDoneCount = Object.keys(store.state.zhiAssignments).length;
  const cultureDoneCount = Object.keys(store.state.cultureMastered).length;

  return `
    <div class="page-container">
      <section class="hero-banner">
        <div>
          <div class="hero-eyebrow"><span class="hero-dot"></span> DAY 01 / 40 · 万唯中考实词迁移练</div>
          <h2 class="hero-title">先解字源本义，再入语境迁移</h2>
          <p class="hero-desc">今日精研 3 个常考实词（安、白、被），搭配 1 组高频虚词「之」归类实验与 1 组古代官职文化常识。每道课外题默认隐藏提示，先独立推断，再核对译文。</p>
        </div>
        <div class="hero-stats">
          <div class="hero-stat-box">
            <div class="hero-stat-num">${day1.avgPct}%</div>
            <div class="hero-stat-label">今日主线进度</div>
          </div>
          <div class="hero-stat-box">
            <div class="hero-stat-num">${zhiDoneCount}<span style="font-size:14px;opacity:0.65">/20</span></div>
            <div class="hero-stat-label">虚词「之」归类</div>
          </div>
          <div class="hero-stat-box">
            <div class="hero-stat-num">${cultureDoneCount}<span style="font-size:14px;opacity:0.65">/10</span></div>
            <div class="hero-stat-label">文化常识掌握</div>
          </div>
        </div>
      </section>

      <div class="section-heading">
        <h2>今日实词 · 第 1 天</h2>
        <span>点击任意卡片进入四步精研工作台</span>
      </div>

      <div class="day-words-grid">
        ${WORDS_DATA.map((word) => {
          const comp = store.getWordCompletion(word);
          const highItem = word.senses.flatMap((s) => s.items).find((i) => i.highFreq);
          const statusClass = comp.pct === 100 ? 'done' : comp.pct > 0 ? 'progress' : '';
          const statusText = comp.pct === 100 ? '已完成全部闭环' : comp.pct > 0 ? `已完成 ${comp.doneSteps}/${comp.totalSteps} 步` : '尚未开始';
          return `
            <article class="word-entry-card" data-open-word="${word.id}">
              <div class="word-entry-top">
                <div class="word-entry-glyph">
                  <div class="word-big-char">${word.char}</div>
                  <div class="word-meta-col">
                    <span class="word-code">NO.${word.code}</span>
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px;">
                      ${renderWordPronounceBtns(word)}
                    </div>
                  </div>
                </div>
                <span class="word-freq-pill">教材 ${word.freq} 次</span>
              </div>
              <p class="word-entry-origin">${word.etymology.type} · ${word.etymology.originalMeaning}</p>
              ${
                highItem
                  ? `<div class="word-high-sense"><span class="seal-tag high-freq">高频</span><span>${highItem.meaning}</span></div>`
                  : ''
              }
              <div class="word-entry-footer">
                <span class="word-progress-label"><span class="status-dot ${statusClass}"></span>${statusText}</span>
                <span class="word-start-link">${comp.pct > 0 ? '继续精研' : '开始学习'} →</span>
              </div>
            </article>
          `;
        }).join('')}
      </div>

      <div class="section-heading">
        <h2>今日附录拓展 · 虚词与文化常识</h2>
        <span>打通课外文言文读懂障碍</span>
      </div>

      <div class="bonus-grid">
        <article class="bonus-card" data-nav="zhi">
          <div style="display:flex;align-items:center;gap:18px;">
            <div class="bonus-char-box zhi">之</div>
            <div class="bonus-info">
              <h3>附录 1 · 虚词归类实验室（01 之）</h3>
              <p>从《爱莲说》切入，把七至九年级 20 句教材原句拖拽/点选归入 8 大用法桶，配速记口诀。</p>
            </div>
          </div>
          <span class="word-start-link">进入 →</span>
        </article>

        <article class="bonus-card" data-nav="culture">
          <div style="display:flex;align-items:center;gap:18px;">
            <div class="bonus-char-box culture">官</div>
            <div class="bonus-info">
              <h3>附录 2 · 任职、授官、升迁（01）</h3>
              <p>精读「任、授、除、拜、征、擢、迁、拔、陟、封」10 个高频官职词，附 3D 闪卡与 10 题速测。</p>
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
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = ui.treeExpandAll || ui.expandedTreeNodes.has(node.id);
  return `
    <div>
      ${node.relation ? `<span class="tree-relation-pill">↳ ${node.relation}</span>` : ''}
      <div class="tree-node ${isRoot ? 'root-node' : ''}" data-toggle-node="${node.id}">
        <div class="tree-node-top">
          <div class="tree-node-title">
            <span class="seal-tag ${isRoot ? 'idiom' : 'neutral'}">${node.badge}</span>
            <span class="seal-tag pos">${node.pos}</span>
          </div>
          <span class="tree-node-example">例：${node.modernExample}</span>
        </div>
        <div class="tree-node-meaning">${node.meaning}</div>
      </div>
      ${
        hasChildren
          ? isExpanded
            ? `<div class="tree-children">${node.children.map((c) => renderTreeNode(c, false)).join('')}</div>`
            : `<button class="tree-collapsed-hint" data-toggle-node="${node.id}">＋ 展开 ${node.children.length} 条引申脉络</button>`
          : ''
      }
    </div>
  `;
}

function renderWordStepLearn(word) {
  const tree = word.etymology.tree;
  const rootExpanded = ui.treeExpandAll || ui.expandedTreeNodes.has(tree.root.id);
  const wordState = store.ensureWord(word.id);

  return `
    <div class="learn-split">
      <!-- 左栏：说文解字 + 古文字形 + 交互引申树 -->
      <section class="card etymology-card">
        <div class="etymology-hero">
          <div class="char-stamp">${word.char}</div>
          <div class="char-detail-meta">
            <h2>
              <span>${word.code} ${word.char}</span>
              <span style="display:inline-flex;gap:6px;flex-wrap:wrap;">${renderWordPronounceBtns(word)}</span>
              <span class="seal-tag neutral">教材 ${word.freq} 次</span>
            </h2>
            <p><strong>${word.etymology.type}</strong> · ${word.etymology.formula}</p>
            <p>${word.etymology.originDesc}造字本义：<strong>${word.etymology.originalMeaning}</strong></p>
          </div>
        </div>

        <div class="glyph-evolution-box">
          <img src="${word.glyphImage}" alt="${word.char} 字形演变" />
          <div class="glyph-caption">原书高清古文字形演变拓片（说文解字）</div>
        </div>

        <div class="tree-header">
          <h3>词义引申脉络图</h3>
          <button class="tree-toggle-btn" id="toggle-tree-mode">
            ${ui.treeExpandAll ? '切换为逐步推演' : '全部展开'}
          </button>
        </div>

        <div class="tree-root-wrap">
          <div class="tree-node root-node" data-toggle-node="${tree.root.id}">
            <div class="tree-node-top">
              <div class="tree-node-title">
                <span class="seal-tag idiom">${tree.root.badge}</span>
                <span class="seal-tag pos">${tree.root.pos}</span>
              </div>
              <span class="tree-node-example">例：${tree.root.modernExample}</span>
            </div>
            <div class="tree-node-meaning">${tree.root.meaning}</div>
          </div>
          ${
            rootExpanded
              ? `<div class="tree-children">${tree.branches.map((b) => renderTreeNode(b, false)).join('')}</div>`
              : `<button class="tree-collapsed-hint" data-toggle-node="${tree.root.id}">＋ 点击从本义推演 ${tree.branches.length} 条引申分支</button>`
          }
        </div>
      </section>

      <!-- 右栏：中考常考义项归纳 -->
      <section class="card senses-card">
        <div class="senses-header">
          <h3>中考常考义项归纳</h3>
          <button class="mask-toggle ${ui.maskMode ? 'active' : ''}" id="toggle-mask-mode">
            ${ui.maskMode ? `${ICONS.eye}<span>退出遮罩背诵</span>` : `${ICONS.eyeOff}<span>开启遮罩自测</span>`}
          </button>
        </div>

        ${word.senses
          .map((group, gIdx) => {
            return `
            <div class="sense-group">
              <div class="sense-group-head">
                <span class="sense-num">${group.index}</span>
                <span class="seal-tag pos">${group.pos}</span>
                ${group.pinyin && word.pinyin.includes('；') ? `<span style="font-size:13px;color:var(--celadon);font-weight:600;">${group.pinyin}</span>` : ''}
                ${group.supplement ? `<span class="seal-tag neutral">重要义项补充</span>` : ''}
              </div>
              ${group.items
                .map((item, iIdx) => {
                  const maskKey = `${word.id}-${gIdx}-${iIdx}`;
                  const isMasked = ui.maskMode && !ui.revealedMasks.has(maskKey);
                  return `
                  <div class="sense-item-row">
                    <div class="sense-meaning-line">
                      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                        ${item.label ? `<span style="font-size:12px;color:var(--ink-tertiary);font-weight:600;">${item.label}</span>` : ''}
                        <span class="sense-meaning-text ${isMasked ? 'masked' : ''}" data-reveal-mask="${maskKey}">${item.meaning}</span>
                      </div>
                      <div style="display:flex;gap:5px;">
                        ${item.highFreq ? `<span class="seal-tag high-freq">高频</span>` : ''}
                      </div>
                    </div>
                    ${item.examples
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
                          ${ex.source}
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
          `;
          })
          .join('')}

        <div style="margin-top:22px;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12.5px;color:var(--ink-tertiary);">
            ${wordState.learned ? '✓ 已完成本词义项精读' : '读完引申脉络与高频义项后进入演练'}
          </span>
          <button class="btn btn-primary" id="btn-complete-learn">
            ${wordState.learned ? '进入下一步：现代汉语助记 →' : '我已理解，开始助记演练 →'}
          </button>
        </div>
      </section>
    </div>
  `;
}

function renderWordStepModern(word) {
  const wState = store.ensureWord(word.id);
  const checked = wState.modernChecked;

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

      ${word.modernPractice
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
                data-modern-id="${item.id}"
                placeholder="输入加点字词义…"
                value="${escapeHtml(val)}"
                ${checked ? 'disabled' : ''}
              />
              ${
                checked && !isCorrect
                  ? `<div style="font-size:12.5px;color:var(--cinnabar);margin-top:6px;">参考答案：<strong>${item.answer}</strong></div>`
                  : checked && isCorrect
                  ? `<div style="font-size:12.5px;color:var(--celadon);margin-top:6px;">✓ 正确（参考：${item.answer}）</div>`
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
              : `<button class="btn btn-primary" data-switch-step="${word.storyPractice ? 'story' : 'passage'}">
                  下一步：${word.storyPractice ? '小故事大练兵' : '课外语段迁移练'} →
                </button>`
          }
        </div>
      </div>
    </section>
  `;
}

function renderWordStepStory(word) {
  const sp = word.storyPractice;
  if (!sp) return '';
  const wState = store.ensureWord(word.id);
  const blanks = wState.storyBlanks || {};
  const checked = wState.storyChecked;

  // 统计哪些词库选项已被使用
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
        cls += checkFillAnswer(val, seg.accept) ? ' correct' : ' wrong';
      }
      return `<button type="button" class="${cls}" data-story-slot="${seg.blank}">${val ? escapeHtml(val) : `第 ${seg.blank + 1} 空`}</button>`;
    })
    .join('');

  return `
    <section class="card practice-card-lg">
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:18px;">
        <div>
          <span class="seal-tag idiom" style="margin-bottom:8px;">STEP 3 · 语境串联</span>
          <h2 style="font-family:var(--font-serif);font-size:22px;">小故事大练兵</h2>
          <p style="font-size:13.5px;color:var(--ink-secondary);margin-top:4px;">一段微文言串起「${word.char}」的所有核心义项。点击故事中的空位，再点击下方义项胶囊即可填入。</p>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="speak-btn" data-speak="${escapeHtml(sp.segments.map((s) => (typeof s === 'string' ? s : '')).join('').replace(/（/g, '').replace(/）/g, ''))}" data-speak-rate="0.85" data-speak-key="story-${word.id}">${ICONS.volume}<span>朗读故事</span></button>
          ${checked ? `<button class="btn btn-secondary btn-sm" id="btn-retry-story">重新演练</button>` : ''}
        </div>
      </div>

      <div class="story-scroll-box">
        ${storyHtml}
        ${
          sp.notes && sp.notes.length
            ? `<div style="margin-top:14px;font-family:var(--font-sans);font-size:13px;color:var(--ink-secondary);">
                ${sp.notes.map((n) => `<span><strong style="color:var(--celadon);">${n.mark}${n.term}</strong>：${n.desc}</span>`).join(' &nbsp; ')}
              </div>`
            : ''
        }
      </div>

      ${
        !checked
          ? `
        <div style="margin-bottom:10px;font-size:12.5px;color:var(--ink-tertiary);font-weight:600;">义项词库（点击填入当前高亮空位，点击已填空位可清空）：</div>
        <div class="word-bank">
          ${sp.wordBank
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
            <strong>依次应填：</strong>${sp.segments.filter((s) => typeof s !== 'string').map((s, i) => `(${i + 1}) ${s.answer}`).join(' ； ')}
          </p>
          <p>${sp.translation}</p>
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
  const passages = word.passages;
  if (ui.activePassageIdx >= passages.length) ui.activePassageIdx = 0;
  const p = passages[ui.activePassageIdx];
  const wState = store.ensureWord(word.id);

  // 判断当前语段所有题是否都已作答
  const allAnswered = p.questions.every((q) => Boolean(wState.passageAnswers[q.id]));
  const activeNote =
    ui.activeNoteKey && ui.activeNoteKey.startsWith(p.id + '-')
      ? p.notes[Number(ui.activeNoteKey.split('-').pop())]
      : null;

  return `
    <div>
      <div class="passage-tabs">
        ${passages
          .map((item, idx) => {
            const done = item.questions.every((q) => Boolean(wState.passageAnswers[q.id]));
            return `
            <button class="passage-tab-btn ${idx === ui.activePassageIdx ? 'active' : ''}" data-passage-idx="${idx}">
              <span>语段 ${idx + 1} · ${item.category}</span>
              ${done ? '<span>✓</span>' : ''}
            </button>
          `;
          })
          .join('')}
      </div>

      <div class="passage-split">
        <!-- 左栏：古籍书页风格课外语段 -->
        <section class="card passage-book-card">
          <div class="passage-meta-bar">
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="seal-tag idiom">${p.category}</span>
              <span style="font-size:12.5px;color:var(--ink-tertiary);">${p.source}</span>
            </div>
            <button type="button" class="speak-btn" data-speak="${escapeHtml(p.text)}" data-speak-rate="0.85" data-speak-key="passage-${p.id}">${ICONS.volume}<span>朗读语段</span></button>
          </div>

          <div class="passage-body">
            ${renderClassical(p.text, p.notes)}
          </div>

          ${
            activeNote
              ? `
            <div style="margin-top:16px;padding:11px 14px;border-radius:10px;background:var(--celadon-soft);border:1px solid var(--celadon-border);font-size:13.5px;display:flex;justify-content:space-between;align-items:center;">
              <span><strong style="color:var(--celadon);">${activeNote.mark} ${activeNote.term}</strong>：${activeNote.desc}</span>
              <button type="button" id="close-note-bubble" style="font-size:12px;color:var(--ink-tertiary);">收起</button>
            </div>
          `
              : ''
          }

          ${
            p.notes.length > 0
              ? `
            <div class="passage-notes-box">
              ${p.notes.map((n) => `<span class="note-item-inline"><strong>${n.mark} ${n.term}</strong>${n.desc}</span>`).join('')}
            </div>
          `
              : ''
          }

          ${
            allAnswered
              ? `
            <div class="translation-reveal-box">
              <h4>参考译文对照（关键词高亮）</h4>
              <p>${renderTranslation(p.translation)}</p>
            </div>
          `
              : `
            <div style="margin-top:20px;font-size:12.5px;color:var(--ink-muted);text-align:center;padding:12px;border-top:1px dashed var(--border-hairline);">
              完成右侧试题后，自动展开全文白话参考译文与关键词对照
            </div>
          `
          }
        </section>

        <!-- 右栏：渐进式脚手架试题卡 -->
        <div>
          ${p.questions
            .map((q) => {
              const saved = wState.passageAnswers[q.id];
              const hintOpen = ui.openedHints.has(q.id);
              return `
              <section class="card question-card">
                <div class="question-prompt">${renderClassical(q.prompt)}</div>

                ${
                  q.type === 'choice'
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
                        <button type="button" class="${cls}" data-choice-q="${q.id}" data-choice-val="${opt.key}" ${saved ? 'disabled' : ''}>
                          <span class="choice-key">${opt.key}</span>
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
                      data-fill-q="${q.id}"
                      placeholder="输入你推断出的词义…"
                      value="${saved ? escapeHtml(saved.value) : ''}"
                      ${saved ? 'disabled' : ''}
                    />
                    ${
                      !saved
                        ? `<button type="button" class="btn btn-primary" data-submit-fill="${q.id}">提交</button>`
                        : ''
                    }
                  </div>
                `
                }

                <div class="hint-scaffold">
                  <button type="button" class="hint-trigger-btn" data-toggle-hint="${q.id}">
                    ${ICONS.bulb}<span>${hintOpen ? '收起方法点拨' : `卡壳了？查看「${q.methodTag}」提示`}</span>
                  </button>
                  ${
                    hintOpen
                      ? `<div class="hint-box"><strong style="color:var(--ochre);">${q.methodTag}：</strong>${q.hint}</div>`
                      : ''
                  }
                </div>

                ${
                  saved
                    ? `
                  <div class="feedback-banner ${saved.correct ? 'correct' : 'wrong'}">
                    <div style="font-weight:700;margin-bottom:4px;">
                      ${saved.correct ? '✓ 推断准确！' : `✗ 参考答案：${q.answer}（已收录至错题札记）`}
                    </div>
                    <div><strong>解析：</strong>${q.analysis}</div>
                  </div>
                `
                    : ''
                }
              </section>
            `;
            })
            .join('')}

          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;">
            <button class="btn btn-ghost" data-switch-step="${word.storyPractice ? 'story' : 'modern'}">← 上一步</button>
            ${
              ui.activePassageIdx < passages.length - 1
                ? `<button class="btn btn-primary" data-passage-idx="${ui.activePassageIdx + 1}">下一篇课外语段 →</button>`
                : word.id < 3
                ? `<button class="btn btn-primary" data-open-word="${word.id + 1}">完成本词！进入「0${word.id + 1} ${WORDS_DATA[word.id].char}」→</button>`
                : `<button class="btn btn-primary" data-nav="zhi">Day 1 三词通关！前往虚词「之」→</button>`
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
  const allPassagesDone = word.passages
    .flatMap((p) => p.questions)
    .every((q) => Boolean(wState.passageAnswers[q.id]));

  const steps = [
    { id: 'learn', label: '① 说文与义项', done: wState.learned },
    { id: 'modern', label: '② 现代助记', done: wState.modernChecked },
    ...(word.storyPractice ? [{ id: 'story', label: '③ 小故事练兵', done: wState.storyChecked }] : []),
    { id: 'passage', label: `${word.storyPractice ? '④' : '③'} 课外迁移练`, done: allPassagesDone },
  ];

  // 如果当前词没有 storyPractice 但停留在 story，自动切回 passage
  if (ui.activeStep === 'story' && !word.storyPractice) {
    ui.activeStep = 'passage';
  }

  let bodyHtml = '';
  if (ui.activeStep === 'learn') bodyHtml = renderWordStepLearn(word);
  else if (ui.activeStep === 'modern') bodyHtml = renderWordStepModern(word);
  else if (ui.activeStep === 'story') bodyHtml = renderWordStepStory(word);
  else bodyHtml = renderWordStepPassage(word);

  return `
    <div class="page-container">
      <div class="studio-topbar">
        <div class="studio-word-switcher">
          ${WORDS_DATA.map(
            (w) => `
            <button class="word-pill-btn ${w.id === word.id ? 'active' : ''}" data-open-word="${w.id}">
              ${w.code} ${w.char}
            </button>
          `
          ).join('')}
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
// 视图 3：120 实词点亮墙
// ============================================================================
function renderCatalogWall() {
  const list = [...FULL_CATALOG];
  if (ui.wallSort === 'freq') {
    list.sort((a, b) => b.freq - a.freq);
  } else if (ui.wallSort === 'letter') {
    list.sort((a, b) => a.letter.localeCompare(b.letter) || a.id - b.id);
  }

  return `
    <div class="page-container">
      <div class="wall-controls">
        <div>
          <h2 style="font-family:var(--font-serif);font-size:24px;">中考常考 120 实词点亮墙</h2>
          <p style="font-size:13.5px;color:var(--ink-secondary);margin-top:4px;">严格对照万唯 2023 版 40 天目录。当前已开放 Day 1（安、白、被）精研，其余 117 词可一键批量导入。</p>
        </div>
        <div class="studio-steps">
          <button class="studio-step-tab ${ui.wallSort === 'day' ? 'active' : ''}" data-wall-sort="day">40 天序</button>
          <button class="studio-step-tab ${ui.wallSort === 'freq' ? 'active' : ''}" data-wall-sort="freq">教材高频优先</button>
          <button class="studio-step-tab ${ui.wallSort === 'letter' ? 'active' : ''}" data-wall-sort="letter">拼音 A–Z</button>
        </div>
      </div>

      <div class="wall-grid">
        ${list
          .map((item) => {
            const wordObj = WORDS_DATA.find((w) => w.id === item.id);
            const comp = wordObj ? store.getWordCompletion(wordObj) : null;
            const isMastered = comp && comp.pct === 100;
            const cls = item.ready ? (isMastered ? 'wall-tile ready mastered' : 'wall-tile ready') : 'wall-tile locked';
            return `
            <button type="button" class="${cls}" ${item.ready ? `data-open-word="${item.id}"` : 'data-locked-word="1"'} title="Day ${item.day} · 教材出现 ${item.freq} 次">
              <span class="wall-tile-id">${String(item.id).padStart(2, '0')}</span>
              <span class="wall-tile-char">${item.char}</span>
              <span class="wall-tile-freq">${item.ready ? (isMastered ? '已精通' : `Day ${item.day} · ${item.freq}次`) : `${item.freq}次`}</span>
            </button>
          `;
          })
          .join('')}
      </div>
    </div>
  `;
}

// ============================================================================
// 视图 4：虚词归类实验室（01 之）
// ============================================================================
function renderZhiLab() {
  const z = FUNCTION_WORD_ZHI;
  const assigns = store.state.zhiAssignments;
  const checked = store.state.zhiChecked;

  const filteredSentences =
    ui.zhiGradeFilter === 'all' ? z.sentences : z.sentences.filter((s) => s.grade === ui.zhiGradeFilter);

  const totalAssigned = Object.keys(assigns).length;
  let correctCount = 0;
  if (checked) {
    z.sentences.forEach((s) => {
      if (assigns[s.id] === s.bucketId) correctCount++;
    });
  }

  return `
    <div class="page-container">
      <section class="card zhi-header-card">
        <div>
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
            <span class="seal-tag idiom">附录 1 · 虚词 01</span>
            <h2 style="font-family:var(--font-serif);font-size:24px;">之 <span style="font-size:15px;color:var(--celadon);font-family:var(--font-sans);">${z.pinyin}</span></h2>
          </div>
          <p style="font-size:13.5px;color:var(--ink-secondary);line-height:1.65;margin-bottom:12px;">${z.tip}</p>
          <div style="padding:11px 14px;border-radius:10px;background:var(--ochre-soft);border:1px solid var(--ochre-border);font-size:13.5px;color:var(--ink-primary);">
            <strong>速记口诀：</strong>${z.mnemonic}
          </div>
        </div>
        <div style="background:#FAF7F0;padding:16px 18px;border-radius:14px;border:1px solid var(--border-hairline);">
          <div style="font-size:12px;font-weight:700;color:var(--celadon);margin-bottom:8px;">《爱莲说》典范例句</div>
          ${z.classicExamples
            .map(
              (ex) => `
            <div style="margin-bottom:8px;font-size:13.5px;">
              <div class="classical-text" style="font-weight:600;">${renderClassical(ex.text)}</div>
              <div style="font-size:12px;color:var(--ink-tertiary);">→ ${ex.usage}</div>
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
              ${g === 'all' ? '全部 20 句' : g}
            </button>
          `
            )
            .join('')}
        </div>

        <div style="display:flex;align-items:center;gap:10px;">
          ${
            checked
              ? `<span class="seal-tag idiom" style="padding:6px 12px;font-size:13px;">归类得分：${correctCount} / 20</span>`
              : `<span style="font-size:13px;color:var(--ink-tertiary);">已归类 ${totalAssigned} / 20 句（点击左侧句子，再点击右侧桶，或直接拖拽）</span>`
          }
          <button class="btn btn-secondary btn-sm" id="btn-reset-zhi">清空重置</button>
          <button class="btn btn-primary btn-sm" id="btn-check-zhi">${checked ? '重新核对' : '一键核对归类'}</button>
        </div>
      </div>

      <div class="zhi-lab-grid">
        <!-- 左栏：20 句教材原句池 -->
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
                    <span class="speak-btn-inline" data-speak="${escapeHtml(s.text)}" data-speak-rate="0.86" data-speak-key="zhi-s-${s.id}" title="朗读此句">${ICONS.volume}</span>
                    <strong style="color:var(--celadon);">${s.num}</strong>${renderClassical(s.text)}
                  </span>
                  <span style="font-size:11.5px;color:var(--ink-tertiary);white-space:nowrap;">${s.source}</span>
                </button>
              `;
              })
              .join('')}
          </div>
        </section>

        <!-- 右栏：8 个用法归类桶 -->
        <section class="bucket-grid">
          ${z.buckets
            .map((b) => {
              const itemsInBucket = z.sentences.filter((s) => assigns[s.id] === b.id);
              return `
              <div class="bucket-card" data-zhi-bucket="${b.id}">
                <div class="bucket-title">${b.id}. ${b.title}</div>
                <div class="bucket-desc">${b.desc}</div>
                <div class="bucket-items">
                  ${
                    itemsInBucket.length === 0
                      ? `<span style="font-size:12px;color:var(--ink-muted);">点击或拖入对应句子</span>`
                      : itemsInBucket
                          .map((s) => {
                            let pCls = 'bucket-pill';
                            if (checked) pCls += s.bucketId === b.id ? ' correct' : ' wrong';
                            return `<span class="${pCls}" data-remove-zhi="${s.id}" title="点击移出">${s.num} ${s.text.replace(/\[|\]/g, '')} ×</span>`;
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
// 视图 5：文化常识馆（01 任职、授官、升迁）
// ============================================================================
function startCultureQuiz() {
  // 生成 10 题速测
  ui.quizList = CULTURE_TOPIC_01.items.map((item) => {
    const ex = item.examples[0];
    const distractors = CULTURE_TOPIC_01.items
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
  const topic = CULTURE_TOPIC_01;
  const mastered = store.state.cultureMastered;

  let contentHtml = '';
  if (ui.cultureMode === 'cards') {
    contentHtml = `
      <div class="culture-cards-grid">
        ${topic.items
          .map((item) => {
            const isFlipped = ui.flippedCards.has(item.id);
            const isMastered = Boolean(mastered[item.id]);
            return `
            <div class="flip-card ${isFlipped ? 'flipped' : ''}" data-flip-culture="${item.id}">
              <div class="flip-card-inner">
                <div class="flip-face flip-front">
                  <div class="flip-front-top">
                    <div style="display:flex;align-items:center;gap:10px;">
                      <span class="flip-term">${item.term}</span>
                      <button type="button" class="speak-btn" data-speak="${escapeHtml(item.term)}" data-speak-rate="0.8" data-speak-key="cul-${item.id}" title="听读音">${ICONS.volume}<span>${item.pinyin}</span></button>
                    </div>
                    <span class="seal-tag ${item.tag.includes('易错') ? 'high-freq' : 'real-exam'}">${item.tag}</span>
                  </div>
                  <div style="margin:8px 0;">
                    <div class="classical-text" style="font-size:16px;">${renderClassical(item.examples[0].text)}</div>
                    <div style="font-size:12px;color:var(--ink-tertiary);margin-top:2px;">${item.examples[0].source}</div>
                  </div>
                  <div class="flip-hint-footer">
                    <span>点击翻转查看释义</span>
                    <span>${isMastered ? '✓ 已翻阅掌握' : ''}</span>
                  </div>
                </div>

                <div class="flip-face flip-back">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-family:var(--font-serif);font-size:20px;font-weight:700;">${item.term}（${item.pinyin}）</span>
                    <span style="font-size:12px;opacity:0.8;">${item.tag}</span>
                  </div>
                  <div class="flip-meaning">${item.meaning}</div>
                  <div style="font-size:12.5px;opacity:0.88;">
                    ${item.examples.map((e) => `<div>· ${e.text.replace(/\[|\]/g, '')}（${e.source}）</div>`).join('')}
                  </div>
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
    // 10 题速测模式
    if (ui.quizIndex >= ui.quizList.length) {
      contentHtml = `
        <section class="card practice-card-lg" style="text-align:center;">
          <div style="font-size:48px;margin-bottom:10px;">🏆</div>
          <h3 style="font-family:var(--font-serif);font-size:26px;margin-bottom:8px;">文化常识速测完成！</h3>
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
          <p style="font-size:14px;color:var(--ink-secondary);margin-bottom:8px;">根据下列古文例句，选出加点字「${q.item.term}」的准确含义：</p>
          <div style="padding:20px 24px;border-radius:14px;background:#FAF7F0;margin-bottom:20px;">
            <div class="classical-text" style="font-size:22px;font-weight:700;">${renderClassical(q.ex.text)}</div>
            <div style="font-size:12.5px;color:var(--ink-tertiary);margin-top:6px;">${q.ex.source}</div>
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
                <button type="button" class="${cls}" data-quiz-opt="${opt.id}" ${ui.quizAnswered ? 'disabled' : ''}>
                  <span class="choice-key">${key}</span>
                  <span>${opt.meaning}</span>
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
      <div class="wall-controls">
        <div>
          <span class="seal-tag real-exam" style="margin-bottom:6px;">附录 2 · 专题 01</span>
          <h2 style="font-family:var(--font-serif);font-size:24px;">${topic.title}</h2>
          <p style="font-size:13.5px;color:var(--ink-secondary);margin-top:4px;">${topic.intro}</p>
        </div>
        <div class="studio-steps">
          <button class="studio-step-tab ${ui.cultureMode === 'cards' ? 'active' : ''}" data-culture-mode="cards">${ICONS.cards}<span>3D 精读闪卡</span></button>
          <button class="studio-step-tab ${ui.cultureMode === 'quiz' ? 'active' : ''}" data-culture-mode="quiz">${ICONS.bolt}<span>10 题速测挑战</span></button>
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
              <span class="seal-tag high-freq">实词 · ${m.wordChar}</span>
              <span class="seal-tag neutral">${m.sourceLabel}</span>
              ${m.methodTag ? `<span class="seal-tag real-exam">${m.methodTag}</span>` : ''}
            </div>
            <button class="btn btn-secondary btn-sm" data-remove-mistake="${m.id}">✓ 我已攻克</button>
          </div>
          <div style="font-size:15.5px;font-weight:600;margin-bottom:10px;">${renderClassical(m.prompt)}</div>
          <div style="display:flex;gap:20px;font-size:13.5px;margin-bottom:8px;">
            <span style="color:var(--cinnabar);">你的作答：${escapeHtml(m.userAnswer || '（未填）')}</span>
            <span style="color:var(--celadon);font-weight:700;">参考答案：${escapeHtml(m.correctAnswer)}</span>
          </div>
          ${m.analysis ? `<div style="font-size:13px;color:var(--ink-secondary);background:#FAF7F0;padding:10px 14px;border-radius:10px;">${m.analysis}</div>` : ''}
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
// 全局事件委托（丝滑响应触控与键鼠）
// ============================================================================
document.addEventListener('click', (e) => {
  const target = e.target;

  // 语音朗读按钮（最优先拦截，避免触发父卡片的跳转或翻牌）
  const speakBtn = target.closest('[data-speak]');
  if (speakBtn) {
    e.stopPropagation();
    const text = speakBtn.dataset.speak;
    const rate = Number(speakBtn.dataset.speakRate) || 0.88;
    const key = speakBtn.dataset.speakKey || text;
    speakText(text, { rate, key, btnEl: speakBtn });
    return;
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

  // 打开某个实词
  const openWordEl = target.closest('[data-open-word]');
  if (openWordEl) {
    stopSpeaking();
    ui.activeWordId = Number(openWordEl.dataset.openWord);
    ui.route = 'word';
    ui.activeStep = 'learn';
    ui.activePassageIdx = 0;
    ui.activeStoryBlank = 0;
    ui.activeNoteKey = null;
    document.getElementById('main-canvas').scrollTop = 0;
    render();
    return;
  }

  // 未解锁实词轻提示
  if (target.closest('[data-locked-word]')) {
    showToast('当前为 Day 1 体验版，其余 117 个实词确认体验后即可一键批量导入');
    return;
  }

  // 8大方法抽屉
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

  // Step 1: 切换词义树全部展开/逐步推演
  if (target.closest('#toggle-tree-mode')) {
    ui.treeExpandAll = !ui.treeExpandAll;
    render();
    return;
  }

  // Step 1: 点击树节点展开/收起
  const treeNode = target.closest('[data-toggle-node]');
  if (treeNode && !ui.treeExpandAll) {
    const id = treeNode.dataset.toggleNode;
    if (ui.expandedTreeNodes.has(id)) ui.expandedTreeNodes.delete(id);
    else ui.expandedTreeNodes.add(id);
    render();
    return;
  }

  // Step 1: 遮罩背诵开关
  if (target.closest('#toggle-mask-mode')) {
    ui.maskMode = !ui.maskMode;
    ui.revealedMasks.clear();
    render();
    return;
  }

  // Step 1: 点击翻牌单个遮罩
  const maskEl = target.closest('[data-reveal-mask]');
  if (maskEl && ui.maskMode) {
    const k = maskEl.dataset.revealMask;
    if (ui.revealedMasks.has(k)) ui.revealedMasks.delete(k);
    else ui.revealedMasks.add(k);
    render();
    return;
  }

  // Step 1: 标记已读并进入下一步
  if (target.closest('#btn-complete-learn')) {
    const word = getActiveWord();
    store.markLearned(word.id);
    ui.activeStep = 'modern';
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
      const item = word.modernPractice.find((m) => m.id === id);
      const ok = checkFillAnswer(val, item.accept);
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

  // Step 3: 小故事槽位选择 / 清空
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

  // Step 3: 点击词库胶囊填入空位
  const chipBtn = target.closest('[data-story-chip]');
  if (chipBtn) {
    const word = getActiveWord();
    const wState = store.ensureWord(word.id);
    if (wState.storyChecked) return;
    const text = chipBtn.dataset.storyChip;
    const totalBlanks = word.storyPractice.segments.filter((s) => typeof s !== 'string').length;
    wState.storyBlanks[ui.activeStoryBlank] = text;
    store.save();
    // 自动跳到下一个未填的空位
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
      if (!checkFillAnswer(wState.storyBlanks[b.blank] || '', b.accept)) {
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

  // Step 4: 切换课外语段
  const passageTab = target.closest('[data-passage-idx]');
  if (passageTab) {
    ui.activePassageIdx = Number(passageTab.dataset.passageIdx);
    ui.activeNoteKey = null;
    render();
    return;
  }

  // Step 4: 点击文言文注释角标
  const noteBtn = target.closest('[data-note-idx]');
  if (noteBtn) {
    const word = getActiveWord();
    const p = word.passages[ui.activePassageIdx];
    const key = `${p.id}-${noteBtn.dataset.noteIdx}`;
    ui.activeNoteKey = ui.activeNoteKey === key ? null : key;
    render();
    return;
  }
  if (target.closest('#close-note-bubble')) {
    ui.activeNoteKey = null;
    render();
    return;
  }

  // Step 4: 折叠/展开方法提示
  const hintBtn = target.closest('[data-toggle-hint]');
  if (hintBtn) {
    const qId = hintBtn.dataset.toggleHint;
    if (ui.openedHints.has(qId)) ui.openedHints.delete(qId);
    else ui.openedHints.add(qId);
    render();
    return;
  }

  // Step 4: 选择题作答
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
        sourceLabel: `课外迁移 · ${p.source}`,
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

  // Step 4: 填空题提交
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
    const ok = checkFillAnswer(val, q.accept);
    store.savePassageAnswer(word.id, qId, { value: val, correct: ok });
    if (!ok) {
      store.addMistake({
        id: qId,
        wordChar: word.char,
        sourceLabel: `课外迁移 · ${p.source}`,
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

  // 120 实词墙排序
  const sortBtn = target.closest('[data-wall-sort]');
  if (sortBtn) {
    ui.wallSort = sortBtn.dataset.wallSort;
    render();
    return;
  }

  // 虚词实验室：年级筛选
  const gradeBtn = target.closest('[data-zhi-grade]');
  if (gradeBtn) {
    ui.zhiGradeFilter = gradeBtn.dataset.zhiGrade;
    render();
    return;
  }

  // 虚词实验室：点击选中句子
  const zhiSent = target.closest('[data-zhi-sentence]');
  if (zhiSent) {
    const id = Number(zhiSent.dataset.zhiSentence);
    ui.selectedZhiSentence = ui.selectedZhiSentence === id ? null : id;
    render();
    return;
  }

  // 虚词实验室：点击移出已归类句子
  const remZhi = target.closest('[data-remove-zhi]');
  if (remZhi) {
    const sId = Number(remZhi.dataset.removeZhi);
    delete store.state.zhiAssignments[sId];
    store.state.zhiChecked = false;
    store.save();
    render();
    return;
  }

  // 虚词实验室：点击桶将当前选中句子归入
  const zhiBucket = target.closest('[data-zhi-bucket]');
  if (zhiBucket && ui.selectedZhiSentence) {
    const bId = Number(zhiBucket.dataset.zhiBucket);
    store.state.zhiAssignments[ui.selectedZhiSentence] = bId;
    store.state.zhiChecked = false;
    store.save();
    ui.selectedZhiSentence = null;
    render();
    return;
  }

  if (target.closest('#btn-check-zhi')) {
    store.state.zhiChecked = true;
    store.save();
    showToast('已核对全部归类结果：黛青为正确，朱砂为需调整');
    render();
    return;
  }

  if (target.closest('#btn-reset-zhi')) {
    store.state.zhiAssignments = {};
    store.state.zhiChecked = false;
    ui.selectedZhiSentence = null;
    store.save();
    showToast('已清空虚词「之」归类记录');
    render();
    return;
  }

  // 文化常识：切换闪卡/速测
  const cMode = target.closest('[data-culture-mode]');
  if (cMode) {
    const m = cMode.dataset.cultureMode;
    if (m === 'quiz') startCultureQuiz();
    else ui.cultureMode = 'cards';
    render();
    return;
  }

  // 文化常识：3D 翻牌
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

  // 文化常识：速测选择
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

  // 错题本：移出错题 / 重置全部数据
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

// 支持 HTML5 拖拽归类虚词「之」
document.addEventListener('dragstart', (e) => {
  const chip = e.target.closest('[data-zhi-sentence]');
  if (chip) {
    e.dataTransfer.setData('text/plain', chip.dataset.zhiSentence);
  }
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
    store.state.zhiAssignments[sId] = bId;
    store.state.zhiChecked = false;
    store.save();
    render();
  }
});

// 回车快捷提交填空题
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.classList.contains('passage-fill-input')) {
    const qId = e.target.dataset.fillQ;
    const btn = document.querySelector(`[data-submit-fill="${qId}"]`);
    if (btn) btn.click();
  }
});

// 初始渲染
render();
