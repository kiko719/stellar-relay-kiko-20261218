// Stellar Relay — rendering, input, sound, and deterministic screenshot states.
// ?screen=title|table|win|loss renders a fixed mid-game chart for screenshots;
// without it, a fresh shuffled duel starts behind the title screen.
"use strict";

let game = newGame(Date.now() % 100000000);
let selected = 0;
let soundOn = true;
let audioCtx = null;

const $ = (id) => document.getElementById(id);

function beep(freq, dur) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.frequency.value = freq; osc.type = "sine";
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
  } catch (e) { /* sound is decoration; never break the game for it */ }
}

function scatterStars() {
  const box = $("stars");
  let s = 987654321;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 170; i++) {
    const star = document.createElement("i");
    const size = rnd() < 0.12 ? 3 : rnd() < 0.5 ? 2 : 1;
    star.style.cssText = "left:" + (rnd() * 100) + "%;top:" + (rnd() * 100) +
      "%;width:" + size + "px;height:" + size + "px;animation-delay:" + (rnd() * 3) + "s";
    box.appendChild(star);
  }
  const grid = $("map-grid");
  let lines = "";
  for (let x = 60; x < 760; x += 70)
    lines += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="250" stroke="rgba(148,163,184,.13)"/>';
  for (let y = 40; y < 250; y += 42)
    lines += '<line x1="0" y1="' + y + '" x2="760" y2="' + y + '" stroke="rgba(148,163,184,.13)"/>';
  grid.innerHTML = lines;
}

// Route nodes sweep across the chart; your route rides the lower arc,
// Nova's the upper, so both constellations read at a glance.
function routePoints(route, upper) {
  return route.map((rank, i) => {
    const x = 52 + i * 106;
    const wave = [0, -26, 14, -34, 8, -22, 18, -28, 0][i % 9];
    const y = (upper ? 62 : 188) + wave * (upper ? -0.7 : 0.7);
    return { x, y, rank };
  });
}

function drawRoute(lineId, nodesId, route, upper, fill, stroke) {
  const pts = routePoints(route, upper);
  $(lineId).setAttribute("points", pts.map((p) => p.x + "," + p.y).join(" "));
  $(nodesId).innerHTML = pts.map((p, i) =>
    '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (i === pts.length - 1 ? 17 : 13) +
    '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.5"/>' +
    '<text x="' + p.x + '" y="' + (p.y + 5) + '" text-anchor="middle" font-size="15" ' +
    'font-weight="bold" fill="#fff">' + p.rank + "</text>").join("");
}

function cardHtml(card, cls, index) {
  const suit = SUITS[card.suit];
  const chain = cls === "your-card" && chainsWith(game.you, card);
  const afford = cls !== "your-card" || card.cost <= game.you.energy;
  return '<article class="card ' + cls + (chain ? " chain-next" : "") +
    (afford ? "" : " unaffordable") + (cls === "your-card" && index === selected ? " selected" : "") +
    '" data-index="' + index + '" role="option" aria-label="' + card.name + '">' +
    '<div class="suit-band" style="background:' + suit.color + '">' + suit.label + "</div>" +
    '<div class="cost" title="Starlight cost">' + card.cost + "</div>" +
    '<div class="rank" title="Rank">' + (card.rank || "✦") + "</div>" +
    '<div class="art">' + card.art + "</div>" +
    '<div class="name">' + card.name + "</div>" +
    '<div class="kind">' + card.kind.toUpperCase() + "</div>" +
    '<div class="text">' + card.text + "</div>" +
    (chain ? '<div class="chain-tag">CHAIN NEXT ✦</div>' : "") +
    '<div class="power">' + (card.kind === "shield" ? "⛨" : "★") + card.power + "</div>" +
    (cls === "your-card" ? '<div class="key-hint">' + (index + 1) + "</div>" : "") +
    "</article>";
}

function captainHud(prefix, captain) {
  $(prefix + "-hull-fill").style.width = (captain.hull / HULL_MAX * 100) + "%";
  $(prefix + "-hull-text").textContent = "♥ Hull " + captain.hull + " / " + HULL_MAX;
  $(prefix + "-energy").textContent = "✦ Starlight " + captain.energy + "/" + captain.energyMax;
  $(prefix + "-shield").textContent = "⛨ Shield " + captain.shield;
  $(prefix + "-route-stat").textContent = "Route " + captain.route.length +
    "/7 · next " + Math.min(7, nextRank(captain));
}

function render() {
  $("round-pill").textContent = "Round " + game.round;
  $("score-pill").textContent = "★ Score " + game.you.score;
  $("deck-pill").textContent = "Your deck " + game.you.deck.length +
    " · Nova " + game.nova.deck.length;
  captainHud("rival", game.nova);
  captainHud("your", game.you);
  $("rival-hand").innerHTML = game.nova.hand.map((c, i) => cardHtml(c, "rival-card", i)).join("");
  $("your-hand").innerHTML = game.you.hand.map((c, i) => cardHtml(c, "your-card", i)).join("");
  document.querySelectorAll(".your-card").forEach((el) => {
    el.addEventListener("click", () => playFromHand(Number(el.dataset.index)));
    el.addEventListener("mouseenter", () => { selected = Number(el.dataset.index); renderSelection(); });
  });
  drawRoute("your-route-line", "your-nodes", game.you.route, false, "#0e7490", "#67e8f9");
  drawRoute("rival-route-line", "rival-nodes", game.nova.route, true, "#831843", "#f9a8d4");
  $("your-route-caption").textContent = "YOUR ROUTE " + game.you.route.length +
    "/7 — next rank " + Math.min(7, nextRank(game.you)) + " extends the chain";
  $("rival-route-caption").textContent = "NOVA'S ROUTE " + game.nova.route.length +
    "/7 — a Flare snaps it";
  $("log-last").textContent = game.log;
  $("end-turn-btn").disabled = Boolean(game.over);
  if (game.over) showEnd(game.over);
}

function renderSelection() {
  document.querySelectorAll(".your-card").forEach((el, i) =>
    el.classList.toggle("selected", i === selected));
}

function playFromHand(index) {
  const card = game.you.hand[index];
  if (!card || game.over) return;
  const line = playCard(game, game.you, game.nova, card);
  if (!line) { game.log = "Not enough Starlight for " + card.name + " — relay and end the turn."; beep(160, 0.15); }
  else beep(card.kind === "flare" ? 220 : 660 + game.you.route.length * 60, 0.22);
  selected = Math.max(0, Math.min(selected, game.you.hand.length - 1));
  render();
}

function showOverlay(emblem, title, text, button) {
  $("overlay-emblem").textContent = emblem;
  $("overlay-title").textContent = title;
  $("overlay-text").textContent = text;
  $("overlay-btn").textContent = button;
  $("overlay").classList.remove("hidden");
}

function showEnd(result) {
  if (result === "win") {
    showOverlay("🏆", "Constellation Complete!",
      "Your route lights the whole chart and Nova's hull gives way. " +
      "Final score ★ " + game.you.score + " in round " + game.round +
      " — the relay is yours, Captain.", "Chart a New Relay");
  } else {
    showOverlay("☄", "Route Snapped",
      "Nova's constellation outshines yours and your hull breaks apart. " +
      "Final score ★ " + game.you.score + " in round " + game.round +
      " — rechart, and guard the chain.", "Rechart the Relay");
  }
}

function showTitle() {
  $("overlay-rules").innerHTML =
    '<div class="rule-chip"><b>✦ Chain the sequence</b>Play ranks 1→7 in order; each chain strikes +2 and grows your glowing route.</div>' +
    '<div class="rule-chip"><b>🌌 Nebula is wild</b>It counts as the next rank. A ☄ Flare snaps Nova\'s route back to zero.</div>' +
    '<div class="rule-chip"><b>♥ Hull 24 · Route 7</b>Break Nova\'s hull or complete the constellation. Her hand is face up — read it.</div>';
  showOverlay("✦", "Stellar Relay",
    "A card duel of constellation routes. You and Nova, rival cartographers, " +
    "race to connect seven stars across one chart — every card you chain " +
    "strikes her hull, and every Flare can snap a route in half.",
    "Chart the First Star");
}

// A fixed, rich mid-game chart so screenshots show the real game at its best:
// both routes lit, a chain-next card glowing, Nova holding a Flare.
function screenshotState(screen) {
  game = newGame(20261218);
  const catalogue = buildDeck();
  const pick = (captain, id) => catalogue.find((c) => c.id === id);
  game.round = 4;
  game.you.hull = 16; game.you.shield = 5; game.you.energy = 5; game.you.energyMax = 6;
  game.you.route = [1, 2, 3, 4]; game.you.score = 235;
  game.you.hand = ["cygnus-5", "nebula-0", "flare-0", "orion-7", "aegis-0"]
    .map((id) => pick(game.you, id));
  game.nova.hull = 13; game.nova.shield = 0; game.nova.energy = 4; game.nova.energyMax = 6;
  game.nova.route = [1, 2, 3]; game.nova.score = 180;
  game.nova.hand = ["flare-1", "lyra-4", "vela-6", "cygnus-2"]
    .map((id) => pick(game.nova, id));
  game.you.deck.length = 19; game.nova.deck.length = 18;
  game.log = "You chain Ring Nebula — route 4/7, strike 5! Nova is holding a Flare…";
  selected = 0;
  if (screen === "win") { game.you.route = [1, 2, 3, 4, 5, 6, 7]; game.nova.hull = 0; game.over = "win"; }
  if (screen === "loss") { game.nova.route = [1, 2, 3, 4, 5, 6, 7]; game.you.hull = 0; game.over = "loss"; }
  render();
  if (screen === "title") showTitle();
}

function restart() {
  game = newGame(Date.now() % 100000000);
  selected = 0;
  $("overlay").classList.add("hidden");
  render();
}

$("end-turn-btn").addEventListener("click", () => { endYourTurn(game); beep(440, 0.18); render(); });
$("restart-btn").addEventListener("click", restart);
$("overlay-btn").addEventListener("click", () => {
  if (game.over) restart(); else $("overlay").classList.add("hidden");
});
$("sound-btn").addEventListener("click", () => {
  soundOn = !soundOn;
  $("sound-btn").textContent = soundOn ? "♪ Sound" : "♪ Muted";
});
document.addEventListener("keydown", (event) => {
  if (!$("overlay").classList.contains("hidden")) {
    if (event.key === "Enter" || event.key === " ") $("overlay-btn").click();
    return;
  }
  const n = game.you.hand.length;
  if (event.key >= "1" && event.key <= "7") playFromHand(Number(event.key) - 1);
  else if (event.key === "ArrowRight") { selected = Math.min(n - 1, selected + 1); renderSelection(); }
  else if (event.key === "ArrowLeft") { selected = Math.max(0, selected - 1); renderSelection(); }
  else if (event.key === "Enter") playFromHand(selected);
  else if (event.key === "e" || event.key === "E" || event.key === " ") { endYourTurn(game); render(); }
  else if (event.key === "r" || event.key === "R") restart();
});

scatterStars();
const screen = new URLSearchParams(location.search).get("screen");
if (screen) screenshotState(screen);
else { render(); showTitle(); }
