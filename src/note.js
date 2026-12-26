// Note pages: copy buttons on code blocks.
(() => {
  const status = document.getElementById('copy-status');

  function legacyCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (!ok) throw new Error('copy failed');
  }

  for (const button of document.querySelectorAll('.code-block .copy')) {
    button.hidden = false;
    let timer;
    button.addEventListener('click', async () => {
      const text = button.parentElement.querySelector('code').textContent;
      let message = 'Copied';
      try {
        if (navigator.clipboard) await navigator.clipboard.writeText(text);
        else legacyCopy(text);
      } catch {
        try {
          legacyCopy(text);
        } catch {
          message = 'Press Ctrl+C';
          getSelection().selectAllChildren(button.parentElement.querySelector('code'));
        }
      }
      button.textContent = message;
      status.textContent = message;
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.textContent = 'Copy';
        status.textContent = '';
      }, 2000);
    });
  }
})();
