// Let the user enter native full-screen without changing the episode or inline controls.
for (const player of document.querySelectorAll('[data-dog-player]')) {
  const video = player.querySelector('video');
  const button = player.querySelector('button');
  if (!video || !button) continue;
  const supportsStandard = () => !!document.fullscreenEnabled && typeof video.requestFullscreen === 'function';
  const supportsSafari = () => typeof video.webkitEnterFullscreen === 'function';
  if (!supportsStandard() && !supportsSafari()) continue;
  button.hidden = false;
  button.addEventListener('click', () => {
    const play = () => video.play()?.catch(() => {});
    const safari = () => {
      if (!supportsSafari()) return;
      try { video.webkitEnterFullscreen(); } catch { /* Native player controls remain available. */ }
    };
    if (!supportsStandard()) {
      play();
      safari();
      return;
    }
    try {
      video.requestFullscreen().catch(safari);
      play();
    } catch {
      play();
      safari();
    }
  });
}
