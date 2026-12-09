(() => {
  const form = document.querySelector('[data-morning-signup]');
  if (!form || !window.fetch) return;
  const button = form.querySelector('button[type=submit]');
  const status = form.querySelector('[role=status]');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = 'Signing you up…';
    try {
      const response = await fetch(form.action, {method:'POST',headers:{Accept:'application/json'},credentials:'same-origin',body:new URLSearchParams(new FormData(form))});
      const data = await response.json();
      status.textContent = data.message || 'Could not sign you up. Please try again.';
      if (response.ok && data.ok === true) form.reset();
    } catch { status.textContent = 'Could not sign you up. Please try again.'; }
    finally { button.disabled = false; }
  });
})();
