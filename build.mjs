// Static site generator: notes/*.md -> dist/
import { copyFile, cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const NOTES_DIR = path.resolve(process.env.NOTES_DIR || path.join(ROOT, 'notes'));
const DIST = path.join(ROOT, 'dist');
const SITE_TITLE = 'Parveen Bhadoo Notes';
const COLORS = new Set(['default', 'red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink', 'gray']);
const RESERVED = new Set(['index', '404', 'assets', 'search-index']);
const EXTRA_FILES = ['rapidleech.sh', 'nginx-rapidleech.sh'];
const PREVIEW_CHARS = 600;

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', copy: '©', mdash: '—', ndash: '–', hellip: '…', rarr: '→', larr: '←' };
const decodeEntities = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] !== '#') return NAMED[e.toLowerCase()] ?? m;
    const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1));
    return n <= 0x10ffff ? String.fromCodePoint(n) : m;
  });

// Rendered HTML -> plain text, used for previews and search.
const toText = (html) =>
  decodeEntities(
    html
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style|button)\b[\s\S]*?<\/\1>/gi, '')
      .replace(/<\/(td|th)>/gi, ' ')
      .replace(/<br\s*\/?>|<\/(p|h[1-6]|li|tr|pre|div|blockquote|summary)>/gi, '\n')
      .replace(/<\/?[a-z][^>]*>/gi, ''),
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/ ?\n\s*/g, '\n')
    .trim();

function parseNote(file, source) {
  const match = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').match(/^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)([\s\S]*)$/);
  if (!match) throw new Error(`${file}: missing frontmatter between --- lines`);
  const meta = {};
  for (const line of match[1].split('\n')) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*?)\s*$/);
    if (!kv) continue;
    let value = kv[2];
    if (value.length > 1 && value.startsWith('"') && value.endsWith('"')) {
      value = value.slice(1, -1).replace(/\\(["\\])/g, '$1');
    } else if (value.length > 1 && value.startsWith("'") && value.endsWith("'")) {
      value = value.slice(1, -1).replace(/''/g, "'");
    }
    meta[kv[1]] = value;
  }

  const slug = file.slice(0, -3);
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(slug) || RESERVED.has(slug.toLowerCase()) || /\.html$/i.test(slug)) {
    throw new Error(`${file}: filename cannot be used as a URL slug`);
  }
  if (!meta.title) throw new Error(`${file}: "title" is required`);
  const order = Number(meta.order);
  if (!Number.isInteger(order)) console.warn(`warning: ${file}: "order" is not an integer, sorting last`);
  const color = (meta.color || 'default').toLowerCase();
  if (!COLORS.has(color)) console.warn(`warning: ${file}: unknown color "${color}", using default`);

  return {
    slug,
    title: meta.title,
    order: Number.isInteger(order) ? order : Number.MAX_SAFE_INTEGER,
    pinned: String(meta.pinned).toLowerCase() === 'true',
    color: COLORS.has(color) ? color : 'default',
    description: meta.description || '',
    // Hidden notes show on the home page only as search results.
    hidden: String(meta.hidden).toLowerCase() === 'true',
    parent: meta.parent || '',
    body: match[2].trim(),
  };
}

function renderMarkdown(body) {
  const seen = new Map();
  const headingId = (text) => {
    const base = decodeEntities(text).toLowerCase().trim().replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '').replace(/\s/g, '-') || 'section';
    const n = seen.get(base) || 0;
    seen.set(base, n + 1);
    return n ? `${base}-${n}` : base;
  };

  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      code({ text, lang }) {
        const language = (lang || '').trim().split(/\s+/)[0];
        const cls = language ? ` class="language-${escapeHtml(language)}"` : '';
        return `<div class="code-block"><button type="button" class="copy" hidden>Copy</button><pre tabindex="0"><code${cls}>${escapeHtml(text)}</code></pre></div>\n`;
      },
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const level = Math.max(depth, 2); // the page title is the only <h1>
        return `<h${level} id="${escapeHtml(headingId(toText(html)))}">${html}</h${level}>\n`;
      },
    },
  });

  // Wrap both Markdown and raw HTML tables so wide ones scroll instead of overflowing.
  // Tables written as examples inside code blocks are already escaped, so they are not matched.
  return marked
    .parse(body)
    .replace(/<table\b/gi, '<div class="table-wrap" role="region" aria-label="Table" tabindex="0"><table')
    .replace(/<\/table>/gi, '</table></div>');
}

const layout = ({ title, description, bodyClass, content, script }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/style.css">
${script ? `<script src="/assets/${script}" defer></script>\n` : ''}</head>
<body class="${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
<!--email_off-->
${content}
<!--/email_off-->
</body>
</html>
`;

function card(note) {
  const text = note.text || note.description;
  const preview = text.length > PREVIEW_CHARS ? `${text.slice(0, PREVIEW_CHARS).trimEnd()}…` : text;
  return `<li class="card color-${note.color}" data-slug="${escapeHtml(note.slug)}"${note.hidden ? ' data-hidden hidden' : ''}>
<a href="/${encodeURIComponent(note.slug)}">
<h3>${escapeHtml(note.title)}</h3>
<p class="preview${preview ? '' : ' empty'}">${escapeHtml(preview || 'Nothing here yet.')}</p>
</a>
</li>`;
}

function section(id, heading, notes, hideHeading) {
  if (!notes.length) return '';
  return `<section aria-labelledby="${id}-heading">
<h2 id="${id}-heading" class="section-title${hideHeading ? ' visually-hidden' : ''}">${heading}</h2>
<ul class="grid">
${notes.map(card).join('\n')}
</ul>
</section>`;
}

function indexPage(notes) {
  const pinned = notes.filter((n) => n.pinned);
  const others = notes.filter((n) => !n.pinned);
  return layout({
    title: SITE_TITLE,
    description: `${SITE_TITLE}: commands, snippets and references.`,
    bodyClass: 'home',
    script: 'search.js',
    content: `<header class="topbar">
<h1><a href="/">${SITE_TITLE}</a></h1>
<form class="search" role="search" action="/" method="get">
<label for="q" class="visually-hidden">Search notes</label>
<input id="q" name="q" type="search" placeholder="Search notes" autocomplete="off" spellcheck="false" aria-keyshortcuts="/">
<kbd aria-hidden="true">/</kbd>
</form>
</header>
<main id="main">
<p id="status" class="visually-hidden" role="status"></p>
<noscript><p class="notice">Enable JavaScript to search notes.</p></noscript>
${section('pinned', 'Pinned', pinned)}
${section('others', pinned.length ? 'Others' : 'Notes', others, !pinned.length)}
<p id="no-results" class="notice" hidden>${notes.length ? 'No results.' : 'No notes yet.'}</p>
</main>`,
  });
}

const header = (href, label) => `<header class="topbar">
<a class="home-link" href="${href}"><span aria-hidden="true">←</span> ${escapeHtml(label)}</a>
</header>`;
const simpleHeader = header('/', SITE_TITLE);

const notePage = (note) =>
  layout({
    title: `${note.title} · ${SITE_TITLE}`,
    description: note.description || note.text.slice(0, 160).replace(/\n/g, ' ') || note.title,
    bodyClass: 'note-page',
    script: 'note.js',
    content: `${note.parentNote ? header(`/${note.parentNote.slug}`, note.parentNote.title) : simpleHeader}
<main id="main">
<article class="note color-${note.color}">
<h1>${escapeHtml(note.title)}</h1>
<div class="markdown">
${note.html || '<p class="empty">Nothing here yet.</p>'}
</div>
</article>
<p id="copy-status" class="visually-hidden" role="status"></p>
</main>`,
  });

const notFoundPage = layout({
  title: `Page not found · ${SITE_TITLE}`,
  description: 'Page not found',
  bodyClass: 'note-page',
  content: `${simpleHeader}
<main id="main">
<article class="note color-default">
<h1>Page not found</h1>
<div class="markdown"><p>That note does not exist. <a href="/">Back to all notes</a>.</p></div>
</article>
</main>`,
});

async function build() {
  const entries = await readdir(NOTES_DIR).catch((err) => {
    throw new Error(`cannot read notes folder ${NOTES_DIR}: ${err.code}`);
  });
  const files = entries.filter((f) => f.endsWith('.md')).sort();
  if (!files.length) throw new Error(`no .md files in ${NOTES_DIR}`);

  const notes = [];
  for (const file of files) {
    const note = parseNote(file, await readFile(path.join(NOTES_DIR, file), 'utf8'));
    note.html = note.body ? renderMarkdown(note.body) : '';
    note.text = toText(note.html);
    notes.push(note);
  }
  notes.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));

  for (const note of notes) {
    if (!note.parent) continue;
    note.parentNote = notes.find((n) => n.slug === note.parent);
    if (!note.parentNote) throw new Error(`${note.slug}.md: parent "${note.parent}" not found`);
  }

  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });
  await cp(path.join(ROOT, 'src'), path.join(DIST, 'assets'), { recursive: true });
  await writeFile(path.join(DIST, 'index.html'), indexPage(notes));
  await writeFile(path.join(DIST, '404.html'), notFoundPage);
  for (const note of notes) await writeFile(path.join(DIST, `${note.slug}.html`), notePage(note));

  const index = notes.map(({ slug, title, description, text, html }) => {
    // Link targets are searchable even when the link text differs.
    const links = [...html.matchAll(/\bhref="([^"#][^"]*)"/g)].map((m) => decodeEntities(m[1]));
    return { slug, text: [title, description, text, ...links].join('\n') };
  });
  await writeFile(path.join(DIST, 'search-index.json'), JSON.stringify(index));

  await cp(path.join(ROOT, 'static'), DIST, { recursive: true });
  for (const file of EXTRA_FILES) await copyFile(path.join(ROOT, file), path.join(DIST, file));
  console.log(`Built ${notes.length} notes into ${path.relative(process.cwd(), DIST) || '.'}`);
}

build().catch((err) => {
  console.error(`Build failed: ${err.message}`);
  process.exit(1);
});
