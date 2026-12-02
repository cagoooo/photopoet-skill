import './style.css';
import skillText from '../skill/SKILL.md?raw';
import refStyles from '../skill/references/poem-styles.md?raw';
import refDesign from '../skill/references/card-design.md?raw';
import refPrompts from '../skill/references/image-prompts.md?raw';
import {
  renderPoemImage,
  FORMAT_LABELS,
  FORMAT_FILENAMES,
  triggerDownload,
  type PoemFormat,
  type ThemeName,
} from './poem-image';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const photoInput = $<HTMLInputElement>('photoInput');
const poemInput = $<HTMLTextAreaElement>('poemInput');
const formatChips = $<HTMLDivElement>('formatChips');
const themeChips = $<HTMLDivElement>('themeChips');
const downloadBtn = $<HTMLButtonElement>('downloadBtn');
const statusEl = $<HTMLParagraphElement>('status');
const preview = $<HTMLDivElement>('preview');

let photoDataUrl: string | null = null;
let format: PoemFormat = 'embed';
let theme: ThemeName = 'light';
let lastRendered: string | null = null;
let renderSeq = 0;

// 版型按鈕
(Object.keys(FORMAT_LABELS) as PoemFormat[]).forEach(f => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chip';
  b.dataset.format = f;
  b.textContent = FORMAT_LABELS[f];
  formatChips.appendChild(b);
});

function syncChips() {
  formatChips.querySelectorAll<HTMLButtonElement>('.chip').forEach(b =>
    b.setAttribute('aria-pressed', String(b.dataset.format === format)),
  );
  themeChips.querySelectorAll<HTMLButtonElement>('.chip').forEach(b =>
    b.setAttribute('aria-pressed', String(b.dataset.theme === theme)),
  );
}
syncChips();

formatChips.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.chip');
  if (!b?.dataset.format) return;
  format = b.dataset.format as PoemFormat;
  syncChips();
  scheduleRender();
});
themeChips.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.chip');
  if (!b?.dataset.theme) return;
  theme = b.dataset.theme as ThemeName;
  syncChips();
  scheduleRender();
});

/** 手機大照片先縮到長邊 2000px，避免畫布太大當掉 */
function readPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 2000;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.92));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('這個檔案無法讀取，請換一張 JPG 或 PNG 照片'));
    };
    img.src = url;
  });
}

photoInput.addEventListener('change', async () => {
  const file = photoInput.files?.[0];
  if (!file) return;
  setStatus('讀取照片中…');
  try {
    photoDataUrl = await readPhoto(file);
    scheduleRender();
  } catch (err) {
    setStatus((err as Error).message);
  }
});

let timer: number | undefined;
poemInput.addEventListener('input', () => scheduleRender(400));

function scheduleRender(delay = 0) {
  window.clearTimeout(timer);
  timer = window.setTimeout(render, delay);
}

function setStatus(msg: string) {
  statusEl.textContent = msg;
}

const isMobile = () => window.matchMedia('(max-width: 640px)').matches;

async function render() {
  const poem = poemInput.value.trim();
  if (!photoDataUrl || !poem) {
    downloadBtn.disabled = true;
    setStatus(!photoDataUrl ? '先選一張照片。' : '再把詩貼進文字框。');
    return;
  }
  const seq = ++renderSeq;
  setStatus('排版中…');
  try {
    // 等字型載入，canvas 才會用到明體
    await Promise.all([
      document.fonts.load('48px "Noto Serif TC"', poem),
      document.fonts.load('italic 24px "Cormorant Garamond"'),
    ]).catch(() => {});
    const url = await renderPoemImage(photoDataUrl, poem, format, {theme, isMobile: isMobile()});
    if (seq !== renderSeq) return;
    lastRendered = url;
    preview.innerHTML = '';
    const img = document.createElement('img');
    img.src = url;
    img.alt = '圖卡預覽';
    preview.appendChild(img);
    downloadBtn.disabled = false;
    setStatus('完成！滿意就按「下載圖卡」。手機也可以長按圖片儲存。');
  } catch (err) {
    if (seq !== renderSeq) return;
    setStatus('排版失敗：' + (err as Error).message);
  }
}

downloadBtn.addEventListener('click', () => {
  if (lastRendered) triggerDownload(lastRendered, FORMAT_FILENAMES[format]);
});

// 複製技能說明（給沒有技能功能的帳號）
const copyBtn = $<HTMLButtonElement>('copySkillBtn');
const copyStatus = $<HTMLParagraphElement>('copyStatus');
copyBtn.addEventListener('click', async () => {
  const body = skillText.replace(/^---[\s\S]*?---\s*/, '');
  const text =
    '請在這次對話中扮演下面這個技能，照它的步驟幫我。看完後只回覆「準備好了，請上傳照片」。\n\n' +
    body +
    '\n\n---\n# 參考檔 references/poem-styles.md\n' + refStyles +
    '\n\n---\n# 參考檔 references/card-design.md\n' + refDesign +
    '\n\n---\n# 參考檔 references/image-prompts.md\n' + refPrompts;
  try {
    await navigator.clipboard.writeText(text);
    copyStatus.textContent = '✅ 已複製！到 Gemini 貼上送出，再上傳照片。';
  } catch {
    copyStatus.textContent = '瀏覽器不允許自動複製，請按「看 SKILL.md 原文」手動全選複製。';
  }
});
