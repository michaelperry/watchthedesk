"use strict";
(() => {
  const el = (tag, text, kind) => {
    const value = document.createElement(tag);
    if (text) value.textContent = text;
    if (kind) value.className = kind;
    return value;
  };

  const make = (rail, { game, picks, records, reporters, dallas, total }) => {
    const body = rail.querySelector(".graphics-content");
    const count = rail.querySelector(".graphics-count");
    const [away, awayName, home, homeName] = game;
    const entries = reporters.filter(r => picks[r.key]);
    const groups = new Map();
    for (const r of entries) {
      const team = picks[r.key].winner;
      groups.set(team, (groups.get(team) ?? 0) + 1);
    }
    const teamName = code => code === away ? awayName : homeName;
    const unanimous = groups.size === 1 ? [...groups][0][0] : null;

    const graphic = (topic, headline, type) => {
      const card = el("div", null, "graphics-card");
      card.dataset.type = type;
      card.append(el("p", topic, "graphics-topic"), el("h4", headline, "graphics-title"));
      return card;
    };
    const stats = (card, rows) => {
      const list = el("dl", null, "graphics-stats");
      for (const [value, label] of rows) {
        const stat = el("div", null, "graphics-stat");
        stat.append(el("dt", label), el("dd", value));
        list.append(stat);
      }
      card.append(list);
    };
    const note = (card, text) => card.append(el("p", text, "graphics-note"));
    const match = (title = "Matchup", topic = "Today's featured game") => {
      const card = graphic(topic, title, "match");
      stats(card, [[records[away] ?? "—", away], [records[home] ?? "—", home]]);
      return card;
    };
    const pickBoard = (topic = "Verified picks", headline = unanimous ? teamName(unanimous) + " · " + groups.get(unanimous) + " of " + entries.length
      : entries.length ? "The panel is split" : "Awaiting picks", active) => {
      const card = graphic(topic, headline, "picks");
      if (!entries.length) return card;
      const grid = el("ul", null, "graphics-picks");
      for (const r of entries) {
        const chip = el("li", null, "graphics-pick");
        if (active === r.key) chip.dataset.call = "true";
        chip.append(el("span", r.name), el("strong", picks[r.key].winner));
        grid.append(chip);
      }
      card.append(grid);
      return card;
    };
    const jokic = (closing = false) => {
      const card = graphic(closing ? "What to watch" : "Denver · Player spotlight", "Nikola Jokić", "court");
      stats(card, [["25.1", "PPG"], ["10.9", "RPG"], ["9.2", "APG"]]);
      const diagram = el("div", null, "graphics-court");
      diagram.innerHTML = '<svg viewBox="0 0 152 66" role="img" aria-label="Half-court graphic highlighting the paint"><path class="court-mark" d="M1 1h150v64H1z M76 1v64 M76 21a12 12 0 0 0 0 24m0-24a12 12 0 0 1 0 24 M21 8a31 31 0 0 1 0 50M1 22h34v22H1 M13 29v8"/><path class="court-paint" d="M1 22h34v22H1z"/><path class="court-track" d="M106 48Q57 46 19 33"/><circle class="court-ball" cx="19" cy="33" r="4"/></svg>';
      card.append(diagram);
      note(card, closing ? "Season averages · Watch how Dallas defends the paint." : "Season averages · Dereck Lively II: out.");
      return card;
    };
    const dallasGraphics = [
      () => pickBoard("Opening poll"),
      () => {
        const card = graphic("Team comparison", "+1.7 for Denver", "match");
        stats(card, [["+1.4", "DEN NET RTG"], ["−0.3", "DAL NET RTG"]]);
        note(card, "Per 100 possessions · Both 2–0 in the Cup.");
        return card;
      },
      () => {
        const card = graphic("Dallas · Player spotlight", "Cooper Flagg", "player");
        stats(card, [["27.7", "PPG"], ["7.0", "APG"]]);
        note(card, "During Dallas’s three-game win streak.");
        return card;
      },
      () => jokic(),
      () => pickBoard("Grok's pick", teamName(picks.grok.winner) + " to win", "grok"),
      () => {
        const card = match(teamName(picks.claude.winner) + " to win", "Claude's pick");
        note(card, "Denver has home court.");
        return card;
      },
      () => pickBoard("Muse's takeaway", "Same pick. Not a lock.", "muse"),
      () => jokic(true)
    ];

    return (line = null, i = -1) => {
      count.textContent = i >= 0 ? String(i + 1).padStart(2, "0") + " / " + String(total).padStart(2, "0") : "PREGAME";
      const card = i < 0 ? match(away + " at " + home)
        : (dallas ? dallasGraphics[i]?.() : null)
        ?? (line.pick ? pickBoard(line.speaker + "'s pick", line.pick + " to win", line.key)
          : line.beat === "cold-open" ? match(away + " at " + home)
          : pickBoard());
      body.replaceChildren(card);
    };
  };

  window.DESK_MOUNT_GRAPHICS = make;
})();
