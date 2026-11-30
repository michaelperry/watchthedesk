"use strict";
(() => {
  const studio = document.getElementById("desk-live");
  const stage = document.getElementById("live-set");
  const show = document.getElementById("live-show");
  const play = document.getElementById("show-play");
  if (!studio || studio.hidden || !stage || !show || !play) return;

  const make = (tag, className, value) => {
    const el = document.createElement(tag);
    el.className = className;
    if (value) el.textContent = value;
    return el;
  };
  const slot = make("div", "desk-player-slot");
  const player = make("div", "desk-player");
  const bar = make("div", "desk-pip-bar");
  const label = make("span", "desk-pip-label", "THE DESK LIVE");
  const dock = make("button", "desk-pip-dock", "Back to show");
  const close = make("button", "desk-pip-close", "Close");
  dock.type = close.type = "button";
  close.setAttribute("aria-label", "Close mini-player and pause the show");
  bar.hidden = true;
  bar.append(label, dock, close);

  // Reuse the one existing player. Neither scrolling nor docking touches its media.
  stage.before(slot);
  slot.append(player);
  player.append(bar, stage, show);
  player.setAttribute("aria-label", "The Desk Live player");
  player.setAttribute("role", "region");
  const detail = document.getElementById("live-detail");
  const transcript = show.querySelector(".show-transcript");
  const credit = show.querySelector("p.show-meta:not([role])");
  const disclosure = studio.querySelector(".live-foot");
  const extras = make("details", "desk-player-extras");
  extras.append(make("summary", "", "Reporter files, transcript & credits"));
  slot.after(extras);
  if (detail) extras.append(detail);
  if (transcript) extras.append(transcript);
  if (credit) extras.append(credit);
  if (disclosure) extras.append(disclosure);
  stage.querySelector(".live-roster")?.addEventListener("click", e => {
    if (!e.target.closest("button")) return;
    extras.open = true;
  });

  let floating = false;
  let dismissed = false;
  let frame = 0;
  let lastPhase;
  const phase = () => play.dataset.phase ??
    ({ Pause: "playing", Resume: "paused", "Replay silently": "finished" }[play.textContent] ?? "ready");
  const visible = () => !studio.hidden && !studio.closest("[hidden]");
  function dockPlayer({ restoreFocus = true } = {}) {
    if (!floating) return;
    const focused = bar.contains(document.activeElement);
    floating = false;
    player.classList.remove("is-floating");
    slot.style.removeProperty("min-height");
    bar.hidden = true;
    if (focused && restoreFocus && visible()) play.focus({ preventScroll: true });
  }
  function update() {
    frame = 0;
    const state = phase();
    if (state === "playing" && lastPhase !== "playing") dismissed = false;
    lastPhase = state;
    player.dataset.phase = state;
    if (!visible() || dismissed || !["playing", "paused"].includes(state) ||
        slot.getBoundingClientRect().bottom > 40) {
      dockPlayer({ restoreFocus: visible() });
      return;
    }
    // A paused show that has never left its slot doesn't create a mini-player.
    if (floating || state !== "playing") return;
    const height = player.getBoundingClientRect().height;
    if (!height) return;
    slot.style.minHeight = height + "px";
    floating = true;
    bar.hidden = false;
    player.classList.add("is-floating");
  }
  function queue() {
    if (!frame) frame = window.requestAnimationFrame(update);
  }
  function backToShow() {
    dockPlayer();
    slot.scrollIntoView({ block: "start", behavior: "instant" });
    play.focus({ preventScroll: true });
    queue();
  }
  dock.addEventListener("click", backToShow);
  close.addEventListener("click", () => {
    dismissed = true;
    if (phase() === "playing") play.click();
    dockPlayer();
    // Do not return the reader to the top merely because they dismissed the panel.
    document.getElementById("games")?.querySelector("a, button")?.focus({ preventScroll: true });
    queue();
  });
  player.addEventListener("keydown", e => {
    if (e.key !== "Escape" || !floating) return;
    e.preventDefault();
    close.click();
  });
  new MutationObserver(queue).observe(play, {
    attributeFilter: ["data-phase"], childList: true, subtree: true
  });
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("hashchange", queue);
  window.addEventListener("resize", queue, { passive: true });
  window.addEventListener("pageshow", queue);
  if ("ResizeObserver" in window) new ResizeObserver(queue).observe(slot);
  update();
})();
