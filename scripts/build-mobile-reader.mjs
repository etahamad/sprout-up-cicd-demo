import fs from 'node:fs';
import path from 'node:path';

const transcriptDir = path.resolve('docs/transcript');
const outputPath = path.resolve('docs/mobile-reader.html');

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderInline(raw) {
  // Extract inline code spans first so Arabic/RTL & markdown symbols inside backticks stay untouched and LTR.
  const codeTokens = [];
  let text = raw.replace(/`([^`]+)`/g, (_m, code) => {
    const idx = codeTokens.length;
    const cls = /^\[(CAMERA|SCREEN|COMMAND|PAUSE[^\]]*)\]/i.test(code) ? 'cue' : 'inline-code';
    if (cls === 'cue') {
      const label = code.toUpperCase();
      const kind = label.startsWith('[CAMERA')
        ? 'camera'
        : label.startsWith('[COMMAND')
          ? 'command'
          : label.startsWith('[PAUSE')
            ? 'pause'
            : 'screen';
      codeTokens.push(`<span class="cue cue-${kind}" dir="ltr">${escapeHtml(code)}</span>`);
    } else {
      codeTokens.push(`<code dir="ltr">${escapeHtml(code)}</code>`);
    }
    return `\u0000CODE${idx}\u0000`;
  });

  text = escapeHtml(text);
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  text = text.replace(/\u0000CODE(\d+)\u0000/g, (_m, i) => codeTokens[Number(i)]);
  return text;
}

function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let inCode = false;
  let codeLang = '';
  let codeLines = [];
  let listTag = null;

  const closeList = () => {
    if (listTag) {
      out.push(`</${listTag}>`);
      listTag = null;
    }
  };

  for (const line of lines) {
    if (line.startsWith('```')) {
      closeList();
      if (!inCode) {
        inCode = true;
        codeLang = line.slice(3).trim();
        codeLines = [];
      } else {
        const label = codeLang ? `<span class="code-lang">${escapeHtml(codeLang)}</span>` : '';
        out.push(`<div class="code-wrap" dir="ltr">${label}<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre></div>`);
        inCode = false;
        codeLang = '';
      }
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    const trimmed = line.trim();
    if (trimmed === '') {
      closeList();
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      closeList();
      out.push('<hr>');
      continue;
    }

    const heading = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      closeList();
      const level = heading[1].length;
      const htmlLevel = Math.min(level + 1, 5); // Reserve <h1> for page title
      out.push(`<h${htmlLevel}>${renderInline(heading[2])}</h${htmlLevel}>`);
      continue;
    }

    const ul = trimmed.match(/^[-*]\s+(.*)$/);
    if (ul) {
      if (listTag !== 'ul') {
        closeList();
        out.push('<ul>');
        listTag = 'ul';
      }
      out.push(`<li>${renderInline(ul[1])}</li>`);
      continue;
    }

    const ol = trimmed.match(/^\d+\.\s+(.*)$/);
    if (ol) {
      if (listTag !== 'ol') {
        closeList();
        out.push('<ol>');
        listTag = 'ol';
      }
      out.push(`<li>${renderInline(ol[1])}</li>`);
      continue;
    }

    closeList();
    // Standalone cue line
    if (/^`\[(CAMERA|SCREEN|COMMAND|PAUSE)/.test(trimmed)) {
      out.push(`<p class="cue-row">${renderInline(trimmed)}</p>`);
    } else {
      out.push(`<p>${renderInline(trimmed)}</p>`);
    }
  }

  closeList();
  return out.join('\n');
}

const files = fs
  .readdirSync(transcriptDir)
  .filter((f) => f.endsWith('.md'))
  .sort();

const chapters = files.map((file, idx) => {
  const md = fs.readFileSync(path.join(transcriptDir, file), 'utf8');
  const titleMatch = md.match(/^#\s+(.*)$/m);
  const fullTitle = titleMatch ? titleMatch[1].trim() : file;
  const shortTitle = fullTitle.replace(/^Chapter\s+\d+\s+[—-]\s+/i, '');
  const id = `ch-${idx + 1}`;
  return { id, num: idx + 1, shortTitle, fullTitle, html: renderMarkdown(md) };
});

const navItems = chapters
  .map(
    (ch) =>
      `<li><a href="#${ch.id}" data-ch="${ch.id}"><span class="nav-num">${ch.num}</span><span class="nav-label">${renderInline(ch.shortTitle)}</span></a></li>`,
  )
  .join('\n');

const sections = chapters
  .map(
    (ch) => `
    <article class="chapter" id="${ch.id}">
      <div class="chapter-top">
        <span class="chapter-badge">Chapter ${ch.num} / ${chapters.length}</span>
        <label class="done-toggle">
          <input type="checkbox" data-done="${ch.id}">
          <span>قريته</span>
        </label>
      </div>
      ${ch.html}
    </article>`,
  )
  .join('\n');

const page = `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="color-scheme" content="light dark">
    <title>Sprout Up · CI/CD Mobile Reader</title>
    <style>
      :root {
        --bg-light: #f6f8f6;
        --bg-dark: #0c130f;
        --card-light: #ffffff;
        --card-dark: #141f19;
        --ink-light: #132118;
        --ink-dark: #eef5f0;
        --muted-light: #4a6052;
        --muted-dark: #a6beb0;
        --line-light: #d2dfd6;
        --line-dark: #2a3f33;
        --brand-light: #0f6b43;
        --brand-dark: #4de097;
        --brand-ink-light: #ffffff;
        --brand-ink-dark: #062114;
        --code-bg-light: #121c17;
        --code-bg-dark: #080d0a;

        --bg: var(--bg-light);
        --card: var(--card-light);
        --ink: var(--ink-light);
        --muted: var(--muted-light);
        --line: var(--line-light);
        --brand: var(--brand-light);
        --brand-ink: var(--brand-ink-light);
        --code-bg: var(--code-bg-light);
        --font-scale: 17px;

        color-scheme: light dark;
        accent-color: var(--brand);
      }

      @media (prefers-color-scheme: dark) {
        :root {
          --bg: var(--bg-dark);
          --card: var(--card-dark);
          --ink: var(--ink-dark);
          --muted: var(--muted-dark);
          --line: var(--line-dark);
          --brand: var(--brand-dark);
          --brand-ink: var(--brand-ink-dark);
          --code-bg: var(--code-bg-dark);
        }
      }

      @supports (color: light-dark(white, black)) {
        :root {
          --bg: light-dark(var(--bg-light), var(--bg-dark));
          --card: light-dark(var(--card-light), var(--card-dark));
          --ink: light-dark(var(--ink-light), var(--ink-dark));
          --muted: light-dark(var(--muted-light), var(--muted-dark));
          --line: light-dark(var(--line-light), var(--line-dark));
          --brand: light-dark(var(--brand-light), var(--brand-dark));
          --brand-ink: light-dark(var(--brand-ink-light), var(--brand-ink-dark));
          --code-bg: light-dark(var(--code-bg-light), var(--code-bg-dark));
        }
      }

      *, *::before, *::after { box-sizing: border-box; }

      html {
        scroll-behavior: smooth;
      }

      body {
        margin: 0;
        font-family: "Segoe UI", Tahoma, system-ui, -apple-system, sans-serif;
        font-size: var(--font-scale);
        line-height: 1.85;
        background: var(--bg);
        color: var(--ink);
        padding-bottom: 4rem;
      }

      .progress-track {
        position: fixed;
        top: 0;
        right: 0;
        left: 0;
        height: 3px;
        background: transparent;
        z-index: 30;
      }

      .progress-bar {
        height: 100%;
        width: 0%;
        background: var(--brand);
      }

      header.topbar {
        position: sticky;
        top: 0;
        z-index: 20;
        background: var(--card);
        border-bottom: 1px solid var(--line);
        padding: 0.6rem 0.9rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
      }

      .brand-title {
        font-weight: 800;
        font-size: 0.95rem;
        line-height: 1.2;
      }

      .brand-sub {
        display: block;
        font-size: 0.72rem;
        font-weight: 500;
        color: var(--muted);
      }

      .toolbar {
        display: flex;
        align-items: center;
        gap: 0.35rem;
      }

      .icon-btn {
        font: inherit;
        font-size: 0.82rem;
        font-weight: 700;
        min-width: 38px;
        min-height: 36px;
        padding: 0 0.55rem;
        border-radius: 8px;
        border: 1px solid var(--line);
        background: var(--bg);
        color: var(--ink);
        cursor: pointer;
      }

      .icon-btn:focus-visible, a:focus-visible, input:focus-visible {
        outline: 3px solid var(--brand);
        outline-offset: 2px;
      }

      main {
        max-width: 720px;
        margin: 0 auto;
        padding: 1rem 0.9rem 2rem;
      }

      .hero {
        background: var(--card);
        border: 1px solid var(--line);
        border-radius: 16px;
        padding: 1.15rem 1.1rem;
        margin-bottom: 1rem;
      }

      .hero h1 {
        margin: 0 0 0.3rem;
        font-size: 1.35rem;
        line-height: 1.4;
      }

      .hero p {
        margin: 0;
        font-size: 0.9rem;
        color: var(--muted);
      }

      nav.toc {
        background: var(--card);
        border: 1px solid var(--line);
        border-radius: 16px;
        padding: 0.9rem 1rem;
        margin-bottom: 1.25rem;
      }

      nav.toc h2 {
        margin: 0 0 0.6rem;
        font-size: 0.95rem;
        color: var(--muted);
      }

      nav.toc ol {
        list-style: none;
        padding: 0;
        margin: 0;
        display: grid;
        gap: 0.45rem;
      }

      nav.toc a {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        text-decoration: none;
        color: var(--ink);
        padding: 0.5rem 0.6rem;
        border-radius: 10px;
        background: var(--bg);
        border: 1px solid var(--line);
        font-size: 0.88rem;
        line-height: 1.4;
      }

      nav.toc a.read {
        border-color: var(--brand);
        opacity: 0.78;
      }

      .nav-num {
        width: 26px;
        height: 26px;
        border-radius: 999px;
        background: var(--brand);
        color: var(--brand-ink);
        display: grid;
        place-items: center;
        font-weight: 800;
        font-size: 0.8rem;
        flex-shrink: 0;
      }

      article.chapter {
        background: var(--card);
        border: 1px solid var(--line);
        border-radius: 16px;
        padding: 1.2rem 1.05rem;
        margin-bottom: 1.2rem;
        scroll-margin-top: 64px;
      }

      .chapter-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        margin-bottom: 0.6rem;
      }

      .chapter-badge {
        display: inline-block;
        padding: 0.15rem 0.6rem;
        border-radius: 999px;
        background: var(--brand);
        color: var(--brand-ink);
        font-size: 0.75rem;
        font-weight: 700;
        direction: ltr;
      }

      .done-toggle {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        font-size: 0.82rem;
        font-weight: 700;
        color: var(--muted);
        cursor: pointer;
        min-height: 36px;
      }

      .done-toggle input {
        width: 18px;
        height: 18px;
      }

      article.chapter h2 {
        margin: 0.2rem 0 0.7rem;
        font-size: 1.25rem;
        line-height: 1.45;
      }

      article.chapter h3 {
        margin: 1.25rem 0 0.5rem;
        font-size: 1.05rem;
        line-height: 1.5;
        color: var(--brand);
      }

      article.chapter h4 {
        margin: 1rem 0 0.35rem;
        font-size: 0.98rem;
      }

      article.chapter p {
        margin: 0 0 0.75rem;
      }

      article.chapter ul, article.chapter ol {
        margin: 0 0 0.85rem;
        padding-right: 1.35rem;
        padding-left: 0;
      }

      article.chapter li {
        margin-bottom: 0.35rem;
      }

      hr {
        border: 0;
        border-top: 1px solid var(--line);
        margin: 1.1rem 0;
      }

      code {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 0.86em;
        unicode-bidi: isolate;
      }

      p code, li code, h2 code, h3 code, h4 code {
        background: var(--bg);
        border: 1px solid var(--line);
        border-radius: 5px;
        padding: 0.05rem 0.3rem;
        overflow-wrap: anywhere;
      }

      .code-wrap {
        position: relative;
        background: var(--code-bg);
        color: #e8f3ec;
        border-radius: 10px;
        padding: 0.85rem 0.9rem;
        margin: 0.65rem 0 0.95rem;
        overflow-x: auto;
        text-align: left;
      }

      .code-wrap pre {
        margin: 0;
      }

      .code-wrap code {
        font-size: 0.8rem;
        line-height: 1.55;
        background: transparent;
        border: 0;
        padding: 0;
        color: inherit;
      }

      .code-lang {
        position: absolute;
        top: 0.35rem;
        right: 0.6rem;
        font-family: ui-monospace, monospace;
        font-size: 0.68rem;
        text-transform: uppercase;
        color: #8ab89d;
      }

      .cue-row {
        margin: 0.8rem 0 0.45rem !important;
      }

      .cue {
        display: inline-block;
        font-family: ui-monospace, monospace;
        font-size: 0.74rem;
        font-weight: 700;
        padding: 0.15rem 0.55rem;
        border-radius: 6px;
        border: 1px solid var(--line);
        background: var(--bg);
        color: var(--ink);
        unicode-bidi: isolate;
        overflow-wrap: anywhere;
      }

      .cue-camera { border-color: #3b82f6; color: #1d4ed8; }
      .cue-screen { border-color: #10b981; color: #047857; }
      .cue-command { border-color: #f59e0b; color: #b45309; }
      .cue-pause { border-color: #8b5cf6; color: #6d28d9; }

      @media (prefers-color-scheme: dark) {
        .cue-camera { color: #93c5fd; }
        .cue-screen { color: #6ee7b7; }
        .cue-command { color: #fcd34d; }
        .cue-pause { color: #c4b5fd; }
      }

      footer {
        text-align: center;
        color: var(--muted);
        font-size: 0.82rem;
        padding-top: 0.5rem;
      }
    </style>
  </head>
  <body>
    <div class="progress-track" aria-hidden="true"><div class="progress-bar" id="progress-bar"></div></div>

    <header class="topbar">
      <div>
        <span class="brand-title">Sprout Up · CI/CD</span>
        <span class="brand-sub" id="done-count">0 / ${chapters.length} مقروء</span>
      </div>
      <div class="toolbar">
        <button class="icon-btn" id="font-dec" type="button" aria-label="تصغير الخط">A-</button>
        <button class="icon-btn" id="font-inc" type="button" aria-label="تكبير الخط">A+</button>
        <button class="icon-btn" id="toc-btn" type="button">الفهرس</button>
      </div>
    </header>

    <main>
      <section class="hero">
        <h1>CI/CD with GitHub Actions — نسخة الموبايل</h1>
        <p>السكريبت الكامل بالعامية المصرية (${chapters.length} فصول متدرجة من السهل للمتقدم). بيحفظ مكان القراءة والفصول اللي خلصتها تلقائياً على موبايلك.</p>
      </section>

      <nav class="toc" id="toc" aria-label="فهرس الفصول">
        <h2>اختار الفصل</h2>
        <ol>
          ${navItems}
        </ol>
      </nav>

      ${sections}

      <footer>
        Sprout Up · Ready for Recording · Live Staging :28816 · Production :26436
      </footer>
    </main>

    <script>
      const root = document.documentElement;
      const progressBar = document.getElementById('progress-bar');
      const doneCount = document.getElementById('done-count');
      const total = ${chapters.length};

      let fontSize = Number(localStorage.getItem('su_font') || 17);
      fontSize = Math.min(24, Math.max(14, fontSize));
      root.style.setProperty('--font-scale', fontSize + 'px');

      document.getElementById('font-inc').addEventListener('click', () => {
        fontSize = Math.min(24, fontSize + 1);
        root.style.setProperty('--font-scale', fontSize + 'px');
        localStorage.setItem('su_font', String(fontSize));
      });

      document.getElementById('font-dec').addEventListener('click', () => {
        fontSize = Math.max(14, fontSize - 1);
        root.style.setProperty('--font-scale', fontSize + 'px');
        localStorage.setItem('su_font', String(fontSize));
      });

      document.getElementById('toc-btn').addEventListener('click', () => {
        document.getElementById('toc').scrollIntoView({ behavior: 'smooth' });
      });

      const savedDone = JSON.parse(localStorage.getItem('su_done') || '{}');
      function updateDoneUI() {
        let count = 0;
        document.querySelectorAll('input[data-done]').forEach((cb) => {
          const id = cb.dataset.done;
          cb.checked = Boolean(savedDone[id]);
          const link = document.querySelector(\`a[data-ch="\${id}"]\`);
          if (link) link.classList.toggle('read', cb.checked);
          if (cb.checked) count += 1;
        });
        doneCount.textContent = \`\${count} / \${total} مقروء\`;
      }

      document.querySelectorAll('input[data-done]').forEach((cb) => {
        cb.addEventListener('change', () => {
          savedDone[cb.dataset.done] = cb.checked;
          localStorage.setItem('su_done', JSON.stringify(savedDone));
          updateDoneUI();
        });
      });
      updateDoneUI();

      let saveTimer;
      function onScroll() {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
        progressBar.style.width = pct.toFixed(1) + '%';
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          localStorage.setItem('su_scroll', String(window.scrollY));
        }, 250);
      }
      window.addEventListener('scroll', onScroll, { passive: true });

      const lastScroll = Number(localStorage.getItem('su_scroll') || 0);
      if (lastScroll > 100 && !location.hash) {
        window.scrollTo(0, lastScroll);
      }
      onScroll();
    </script>
  </body>
</html>
`;

fs.writeFileSync(outputPath, page, 'utf8');
console.log(`Generated ${outputPath} (${chapters.length} chapters, ${(page.length / 1024).toFixed(1)} KB)`);
