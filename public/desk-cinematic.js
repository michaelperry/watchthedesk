"use strict";
(() => {
  const edition = window.DESK_CINEMATIC_EDITION;
  const studio = document.getElementById("desk-live");
  const anchor = studio?.querySelector(".live-match");
  const date = studio?.querySelector(".live-edition time")?.dateTime;
  if (!edition || !anchor || studio.hidden || date !== edition.date ||
      studio.dataset.fixture !== edition.fixture) return;

  // Restrict it to versioned, first-party assets beside the static site. Do not
  // embed an expiring generator URL, remote tracker, or URL with credentials.
  const localMedia = (value, endings) => {
    if (typeof value !== "string") return null;
    if (!/^video\/[a-z0-9_-][a-z0-9_.-]*$/i.test(value)) return null;
    if (!endings.some(extension => value.toLowerCase().endsWith(extension))) return null;
    return new URL(value, window.location.href).href;
  };
  const src = localMedia(edition.src, [".mp4"]);
  if (!src) return;

  const slot = document.createElement("div");
  slot.className = "desk-cinematic";
  slot.hidden = true;
  const video = document.createElement("video");
  video.controls = true;
  video.playsInline = true;
  video.preload = "metadata";
  video.width = 1280;
  video.height = 720;
  video.setAttribute("aria-label", typeof edition.title === "string" && edition.title.trim() ?
    edition.title.trim() : "The Desk studio segment");
  const poster = localMedia(edition.poster, [".jpg", ".jpeg", ".webp", ".png"]);
  if (poster) video.poster = poster;

  // The episode card is opt-in and only exists for the matched date and fixture.
  const cover = localMedia(edition.cover, [".jpg", ".jpeg", ".webp", ".png"]);
  const headline = typeof edition.headline === "string" ? edition.headline.trim() : "";
  const host = typeof edition.host === "string" ? edition.host.trim() : "";
  let preview;
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    el.className = className;
    if (text) el.textContent = text;
    return el;
  };
  if (cover && headline) {
    preview = make("button", "desk-cinematic-cover");
    preview.type = "button";
    preview.setAttribute("aria-label", "Play episode: " + headline + (host ? ", hosted by " + host : ""));
    const artwork = make("img", "desk-cinematic-art");
    artwork.alt = "";
    artwork.width = 1280;
    artwork.height = 720;
    if (edition.designedCover === true) {
      artwork.addEventListener("load", () => {
        if (artwork.src === cover) preview.classList.add("is-designed");
      });
    }
    artwork.addEventListener("error", () => {
      preview.classList.remove("is-designed");
      if (poster && artwork.src !== poster) artwork.src = poster;
      else artwork.remove();
    });
    artwork.src = cover;
    const info = make("span", "desk-cinematic-info");
    if (host) info.append(make("span", "desk-cinematic-host", "Hosted by " + host));
    info.append(make("span", "desk-cinematic-headline", headline));
    const action = make("span", "desk-cinematic-action", "Play episode");
    info.append(action);
    preview.append(artwork, info);
    video.hidden = true;
    preview.addEventListener("click", () => {
      preview.hidden = true;
      video.hidden = false;
      video.focus({ preventScroll: true });
      video.play().catch(() => {}); // Native controls stay available if playback is blocked.
    });
  }

  const captions = localMedia(edition.captions, [".vtt"]);
  if (captions) {
    const track = document.createElement("track");
    track.kind = "captions";
    track.label = "English";
    track.srclang = "en";
    track.src = captions;
    video.append(track);
  }

  const pauseOffGames = () => {
    if (["#track-record", "#scoreboard", "#daily-dog"].includes(window.location.hash)) video.pause();
  };
  const revert = () => {
    const restoreFocus = slot.contains(document.activeElement);
    video.pause();
    delete studio.dataset.cinematic;
    delete studio.dataset.cinematicCover;
    slot.remove();
    if (restoreFocus) document.getElementById("show-play")?.focus({ preventScroll: true });
    window.removeEventListener("hashchange", pauseOffGames);
  };
  function present() {
    // If the fallback was active, switch focus and avoid two audio sources.
    // A matching episode cover doesn't need to wait for the video file.
    const play = document.getElementById("show-play");
    const previous = studio.querySelector(".desk-player-slot");
    const restoreFocus = (previous ?? studio.querySelector("#live-show"))?.contains(document.activeElement);
    if (play?.dataset.phase === "playing") play.click();
    studio.dataset.cinematic = "ready";
    if (preview) studio.dataset.cinematicCover = "ready";
    slot.hidden = false;
    if (restoreFocus) (preview ?? video).focus({ preventScroll: true });
    pauseOffGames();
  }
  video.addEventListener("error", revert, { once: true });
  video.addEventListener("loadedmetadata", () => {
    if (!video.videoWidth || !video.videoHeight || video.videoWidth <= video.videoHeight) {
      revert();
      return;
    }
    if (!preview) present();
  }, { once: true });
  window.addEventListener("hashchange", pauseOffGames);
  if (preview) slot.append(preview);
  slot.append(video);
  anchor.after(slot);
  if (preview) present();
  video.src = src;
})();
