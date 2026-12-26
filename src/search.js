// Home page: masonry layout and live search.
(() => {
  const input = document.getElementById('q');
  const status = document.getElementById('status');
  const noResults = document.getElementById('no-results');
  const cards = [...document.querySelectorAll('.card')];
  const grids = [...document.querySelectorAll('.grid')];
  const normalize = (s) => s.normalize('NFC').toLowerCase();

  // Until the full index arrives, search what is on the cards.
  const texts = new Map(cards.map((c) => [c.dataset.slug, normalize(c.textContent)]));

  // Row spans keep left-to-right reading order, unlike CSS columns.
  function layout() {
    for (const grid of grids) {
      grid.classList.add('masonry');
      const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
      const items = [...grid.children].filter((el) => !el.hidden);
      const heights = items.map((el) => el.firstElementChild.getBoundingClientRect().height);
      items.forEach((el, i) => {
        el.style.gridRowEnd = `span ${Math.ceil(heights[i] + gap)}`;
      });
    }
  }

  function filter() {
    const terms = normalize(input.value).split(/\s+/).filter(Boolean);
    let count = 0;
    for (const card of cards) {
      const text = texts.get(card.dataset.slug) || '';
      card.hidden = !terms.every((t) => text.includes(t)) || ('hidden' in card.dataset && !terms.length);
      if (!card.hidden) count++;
    }
    for (const grid of grids) {
      grid.closest('section').hidden = ![...grid.children].some((el) => !el.hidden);
    }
    noResults.hidden = count > 0;
    status.textContent = terms.length ? (count ? `${count} note${count === 1 ? '' : 's'} found` : 'No results') : '';
    layout();
  }

  function syncUrl() {
    const url = new URL(location.href);
    if (input.value.trim()) url.searchParams.set('q', input.value);
    else url.searchParams.delete('q');
    history.replaceState(null, '', url);
  }

  input.addEventListener('input', () => {
    filter();
    syncUrl();
  });
  input.form.addEventListener('submit', (e) => e.preventDefault());
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    if (input.value) {
      input.value = '';
      filter();
      syncUrl();
    } else input.blur();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    e.preventDefault();
    input.focus();
    input.select();
  });
  window.addEventListener('popstate', () => {
    input.value = new URLSearchParams(location.search).get('q') || '';
    filter();
  });

  let width = 0;
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === width) return;
    width = entry.contentRect.width;
    layout();
  }).observe(document.getElementById('main'));

  input.value = new URLSearchParams(location.search).get('q') || input.value;
  filter();

  fetch('/search-index.json')
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
    .then((index) => {
      for (const note of index) texts.set(note.slug, normalize(note.text));
      filter();
    })
    .catch((err) => console.warn('Search index unavailable, searching previews only.', err));
})();
