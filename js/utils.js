// 古籍排版渲染与智能判分工具

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * 将带 [字] 标记的古文渲染为带朱砂字下着重号的 HTML
 * 同时将注释标记 ①②③④⑤ 渲染为自带行内浮动气泡的交互锚点（悬停/轻点一目了然）
 */
export function renderClassical(text, notes = []) {
  let html = escapeHtml(text);
  // 渲染加点着重字 [安] -> <span class="emph-char">安</span>
  html = html.replace(/\[([^\]]+)\]/g, '<span class="emph-char">$1</span>');

  // 渲染行内浮动气泡注释 ① ② ③ ④ ⑤
  if (notes && notes.length > 0) {
    notes.forEach((n, idx) => {
      const safeMark = escapeHtml(n.mark);
      const safeTerm = escapeHtml(n.term || '');
      const safeDesc = escapeHtml(n.desc || '');
      html = html.replace(
        safeMark,
        `<span class="note-anchor" data-note-anchor="${idx}"><button type="button" class="note-trigger" data-note-idx="${idx}" aria-label="注释 ${safeMark} ${safeTerm}">${safeMark}</button><span class="note-popover" role="tooltip"><span class="note-popover-term">${safeMark} ${safeTerm}</span><span class="note-popover-desc">${safeDesc}</span></span></span>`
      );
    });
  }
  return html;
}

/**
 * 渲染参考译文，把 **关键词** 渲染为朱砂高亮胶囊
 */
export function renderTranslation(text = '') {
  const safe = escapeHtml(text);
  return safe.replace(/\*\*([^*]+)\*\*/g, '<span class="translation-highlight">$1</span>');
}

/**
 * 智能模糊判分：忽略标点、空格、引号，支持答案数组任一命中或关键词包含
 */
export function checkFillAnswer(userInput, acceptList = []) {
  const clean = (s) =>
    String(s || '')
      .trim()
      .replace(/[\s，,。、；;：:“”""''（）()]/g, '')
      .toLowerCase();

  const u = clean(userInput);
  if (!u) return false;

  for (const ans of acceptList) {
    const a = clean(ans);
    if (!a) continue;
    if (u === a) return true;
    // 允许用户写出比标准词稍长但完全包含核心词义的表达（如“安定、平静的意思”）
    if (a.length >= 2 && u.includes(a)) return true;
  }
  return false;
}

/**
 * 全局轻提示 Toast
 */
export function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'all 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 2400);
}

/**
 * 文言文正音引擎（基于 macOS / iPadOS 原生高品质中文语音 + 通假字/多音字纠偏）
 */
const CLASSICAL_PRONUNCIATION_MAP = [
  // “被”作通假字读 pī 的固定文言搭配
  ['被甲', '披甲'],
  ['被坚执锐', '披坚执锐'],
  ['被发', '披发'],
  ['被氅', '披场'],
  ['被狐白之裘', '披狐白之裘'],
  ['被绮绣', '披绮绣'],
  ['被白发', '披白发'],
  ['被白', '披白'],
  // 语段中的高频生僻字与古音
  ['雨雪', '玉雪'],
  ['单于', '禅于'],
  ['大噱', '大决'],
  ['身伉', '身抗'],
  ['奉笥', '奉四'],
  ['胪唱', '卢唱'],
  ['属予作文', '嘱予作文'],
  ['孰视之', '熟视之'],
  ['简拔', '简拔'],
  ['陟罚臧否', '至罚臧匹'],
];

let currentSpeakKey = null;

function pickBestZhVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const zhVoices = voices.filter((v) => /^zh(-|_)?(CN|Hans)/i.test(v.lang) || v.lang === 'zh');
  if (!zhVoices.length) return voices.find((v) => /zh/i.test(v.lang)) || null;
  // 优先选择 macOS/iPadOS 优质人声（Tingting / Enhanced / Premium）
  const preferred = zhVoices.find((v) => /Tingting|Ting-Ting|Meijia|Sinji|Xiaoxiao|Google/i.test(v.name));
  return preferred || zhVoices[0];
}

export function normalizeClassicalSpeech(rawText) {
  let text = String(rawText || '')
    .replace(/\[([^\]]+)\]/g, '$1')
    .replace(/[①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳]/g, '')
    .trim();
  for (const [from, to] of CLASSICAL_PRONUNCIATION_MAP) {
    text = text.split(from).join(to);
  }
  return text;
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  currentSpeakKey = null;
  document.querySelectorAll('.speak-btn.speaking, .speak-btn-inline.speaking').forEach((el) => {
    el.classList.remove('speaking');
  });
}

export function speakText(rawText, { rate = 0.88, key = null, btnEl = null } = {}) {
  if (!('speechSynthesis' in window)) {
    showToast('当前浏览器不支持语音朗读');
    return;
  }

  // 如果正在朗读同一段，点击则停止
  if (key && currentSpeakKey === key && window.speechSynthesis.speaking) {
    stopSpeaking();
    return;
  }

  stopSpeaking();

  const text = normalizeClassicalSpeech(rawText);
  if (!text) return;

  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'zh-CN';
  utter.rate = rate;
  utter.pitch = 1.0;

  const voice = pickBestZhVoice();
  if (voice) utter.voice = voice;

  currentSpeakKey = key || text;
  if (btnEl) btnEl.classList.add('speaking');

  const cleanup = () => {
    if (currentSpeakKey === (key || text)) currentSpeakKey = null;
    if (btnEl) btnEl.classList.remove('speaking');
  };
  utter.onend = cleanup;
  utter.onerror = cleanup;

  window.speechSynthesis.speak(utter);
}

// 预热语音列表（Safari / Chrome 首次异步加载 voices）
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}
