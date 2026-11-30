(() => {
  const form = document.querySelector('#subscribe form');
  if (!form) return;
  const button = form.querySelector('button[type=submit]');
  const status = form.querySelector('[role=status]');
  const title = document.querySelector('#subscribe-title');
  const option = form.querySelector('.desk-subscribe-choice');
  const future = form.querySelector('#subscribe-future');
  const preference = form.elements.preference;
  const episode = form.elements.episode;
  let target = '';
  const scope = () => {
    preference.value = target && !future.checked ? 'next' : 'all';
    episode.disabled = preference.value !== 'next';
    episode.value = target;
  };
  document.addEventListener('click', event => {
    const element = event.target.closest?.('[data-subscribe-episode], [data-subscribe-reset]');
    if (!element) return;
    target = element.dataset.subscribeEpisode || '';
    title.textContent = target ? 'Get an alert when this episode drops.' : 'Get new episodes in your inbox.';
    option.hidden = !target;
    future.checked = false;
    status.textContent = '';
    scope();
  });
  future.addEventListener('change', scope);
  if (!window.fetch) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    scope();
    button.disabled = true;
    status.textContent = 'Signing you up…';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams(new FormData(form)),
        credentials: 'same-origin',
      });
      const { ok, message } = await response.json();
      status.textContent = message || 'Could not sign you up. Please try again.';
      if (response.ok && ok === true) {
        form.reset();
        scope();
      }
    } catch {
      status.textContent = 'Could not sign you up. Please try again.';
    } finally {
      button.disabled = false;
    }
  });
})();
