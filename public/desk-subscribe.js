(() => {
  'use strict';
  // One submission path for the shared board form and the episode/archive invite.
  const board = document.querySelector('#subscribe form');
  const form = board || document.querySelector('[data-desk-growth="episode"] form');
  if (!form) return;
  const button = form.querySelector('button[type=submit]');
  const status = form.querySelector('[role=status]');
  const { email, preference, episode } = form.elements;
  const future = form.querySelector('#subscribe-future');
  const invalid = 'Enter a valid email address and try again.';
  const failure = 'We couldn’t confirm your waitlist request. Please try again.';
  let target = '';
  let revision = 0;
  let pending = null;

  function clearFeedback() {
    ++revision;
    status.textContent = '';
    email.removeAttribute('aria-invalid');
  }
  function scope() {
    preference.value = target && !future.checked ? 'next' : 'all';
    if (episode) {
      episode.disabled = preference.value !== 'next';
      episode.value = target;
    }
  }
  if (board) {
    const title = document.querySelector('#subscribe-title');
    const initialTitle = title.textContent;
    const option = form.querySelector('.desk-subscribe-choice');
    function select(day = '') {
      target = day;
      title.textContent = target ? 'Waitlist for this episode' : initialTitle;
      option.hidden = !target;
      future.checked = false;
      clearFeedback();
      scope();
    }
    document.addEventListener('click', event => {
      // The board or dialog can handle navigation while this listener updates consent.
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('[data-subscribe-episode], [data-subscribe-reset]');
      if (link) select(link.dataset.subscribeEpisode || '');
    });
    document.addEventListener('desk:subscribe-close', () => select());
    window.addEventListener('hashchange', () => {
      if (window.location.hash !== '#subscribe') select();
    });
    future.addEventListener('change', () => { clearFeedback(); scope(); });
  }
  scope();
  function showInvalid() {
    clearFeedback();
    email.setAttribute('aria-invalid', 'true');
    status.textContent = invalid;
  }
  email.addEventListener('invalid', showInvalid);
  email.addEventListener('input', clearFeedback);
  if (!window.fetch) return;

  function release() {
    pending = null;
    button.disabled = false;
    form.removeAttribute('aria-busy');
  }
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      clearFeedback();
      release();
      scope();
    }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending) return;
    scope();
    const address = email.value.trim();
    // HTML email inputs also accept single-label domains and dotted local parts.
    const local = address.split('@')[0];
    if (!email.validity.valid || !/^[^@\s]{1,64}@[^@\s]+\.[^@\s]+$/.test(address) ||
        address.length > 254 || local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
      showInvalid();
      email.focus();
      return;
    }
    clearFeedback();
    const version = revision;
    const current = () => revision === version && email.value.trim() === address;
    pending = version;
    button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Saving your request…';
    try {
      const body = new URLSearchParams(new FormData(form));
      body.set('email', address);
      const headers = { Accept: 'application/json' };
      try {
        const metrics = window.deskMetrics?.signupHeaders?.()?.['X-Desk-Metrics'];
        if (typeof metrics === 'string' && /^[ -~]{1,768}$/.test(metrics)) headers['X-Desk-Metrics'] = metrics;
      } catch { /* Measurement is optional. */ }
      const response = await fetch(form.action, {
        method: 'POST', credentials: 'same-origin', mode: 'same-origin', redirect: 'error',
        referrerPolicy: 'strict-origin', headers, body,
        signal: window.AbortSignal?.timeout?.(15_000),
      });
      const result = await response.json();
      // A late response must never reset a draft or change a newly selected episode.
      if (!current()) return;
      if (response.ok && result?.ok === true && ['saved_no_email', 'check_email'].includes(result.status)) {
        const allEpisodes = future?.checked;
        form.reset();
        if (future) future.checked = allEpisodes;
        scope();
        status.textContent = result.message || (result.status === 'saved_no_email'
          ? 'Your waitlist request was saved. No email was sent.' : 'Check your inbox for a confirmation link.');
      } else {
        status.textContent = !response.ok && result?.ok === false && typeof result.message === 'string'
          && result.message.trim() ? result.message : failure;
      }
    } catch {
      if (current()) status.textContent = failure;
    } finally {
      if (pending === version) release();
    }
  });
})();
