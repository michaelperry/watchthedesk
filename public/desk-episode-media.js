"use strict";
(() => {
  const nativeHls = "application/vnd.apple.mpegurl";
  function setSource(video, {video: mp4, hls}) {
    if (!video || !mp4) return;
    const supported = hls && typeof video.canPlayType === "function" && video.canPlayType(nativeHls);
    if (!supported) {
      video.src = mp4;
      return;
    }
    video.addEventListener("error", () => {
      const wasPlaying = video.currentTime > 0 || !video.paused;
      video.src = mp4;
      if (wasPlaying && typeof video.play === "function") Promise.resolve(video.play()).catch(() => {});
    }, {once: true});
    video.src = hls;
  }
  window.setDeskEpisodeSource = setSource;
  const inline = document.querySelector("video[data-desk-hls]");
  if (!inline) return;
  setSource(inline, {video: inline.getAttribute("src"), hls: inline.dataset.deskHls});
  const soundButton = document.querySelector("[data-desk-play-with-sound]");
  if (soundButton) {
    soundButton.hidden = false;
    soundButton.addEventListener("click", () => {
      inline.muted = false;
      Promise.resolve(inline.play()).catch(() => {});
    });
  }
})();
