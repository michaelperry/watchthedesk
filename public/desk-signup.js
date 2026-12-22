// The same panel appears above the picks, in the header dialog and in the footer.
// Each channel has its own form, status and consent. No contact details in URLs.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const panel = byId('subscribe');
  const dialog = byId('episode-waitlist');
  const channels = byId('signup-channels');
  const mail = byId('signup-email-form'), phone = byId('signup-phone-form');
  const mailButton = byId('signup-by-email'), phoneButton = byId('signup-by-phone');
  const number = byId('signup-phone'), consent = byId('signup-permission');
  const status = byId('signup-phone-status');
  const service = window.deskReportWaitlist;
  if (!panel || !phone || !mail || !channels || !service || !window.fetch) return;
  const save = phone.querySelector('button[type=submit]');
  let busy = false, revision = 0;

  function clearFeedback() {
    status.textContent = '';
    number.removeAttribute('aria-invalid');
    consent.removeAttribute('aria-invalid');
    status.removeAttribute('data-error');
  }
  function channel(isPhone, focus = false) {
    if (!isPhone && !phone.hidden) {
      ++revision;
      phone.reset();
      clearFeedback();
    }
    mail.hidden = byId('signup-email-copy').hidden = isPhone;
    phone.hidden = byId('signup-phone-copy').hidden = !isPhone;
    mailButton.setAttribute('aria-pressed', String(!isPhone));
    phoneButton.setAttribute('aria-pressed', String(isPhone));
    const title = isPhone ? 'signup-phone-title' : 'subscribe-title';
    panel.setAttribute('aria-labelledby', title);
    dialog?.setAttribute('aria-labelledby', title);
    dialog?.setAttribute('aria-describedby', isPhone ? 'signup-phone-terms' : 'subscribe-terms');
    if (focus) (isPhone ? number : byId('subscribe-email')).focus({ preventScroll:true });
  }
  function invalid(control, message) {
    control.setAttribute('aria-invalid', 'true');
    status.dataset.error = 'true';
    status.textContent = message;
    control.focus();
  }
  mailButton.addEventListener('click', () => channel(false, true));
  phoneButton.addEventListener('click', () => channel(true, true));
  // Reset before the dialog moves the panel or an episode link changes scope.
  document.addEventListener('click', e => {
    if (e.button || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (e.target.closest?.('[data-subscribe-reset], [data-subscribe-episode]')) channel(false);
  }, true);
  document.addEventListener('desk:subscribe-close', () => channel(false));
  window.addEventListener('hashchange', () => channel(false));
  window.addEventListener('pageshow', event => {
    if (event.persisted) { channel(false); phone.reset(); }
  });
  number.addEventListener('input', () => { consent.checked = false; clearFeedback(); });
  consent.addEventListener('change', clearFeedback);
  phone.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || phone.hidden) return;
    clearFeedback();
    const normalized = service.normalizePhone(number.value);
    if (!normalized) return invalid(number, 'Enter a 10-digit US number or an international number with its country code, such as +44 7700 900123.');
    if (!consent.checked) return invalid(consent, 'Check the box to request one launch text.');
    const request = ++revision;
    busy = number.disabled = consent.disabled = save.disabled = true;
    phone.setAttribute('aria-busy', 'true');
    status.textContent = 'Saving your request…';
    try {
      await service.savePhone(normalized, consent.checked);
      if (request !== revision) return;
      phone.reset();
      status.textContent = 'You’re on the list for one launch notice. No text was sent.';
    } catch (error) {
      if (request !== revision) return;
      status.dataset.error = 'true';
      status.textContent = error?.status === 429
        ? 'Too many requests. Please try again later.'
        : 'We couldn’t confirm your signup. Please try again.';
    } finally {
      busy = number.disabled = consent.disabled = save.disabled = false;
      phone.removeAttribute('aria-busy');
    }
  });
  channels.hidden = false;
})();
