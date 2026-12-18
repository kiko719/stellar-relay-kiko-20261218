// Stellar Relay — game engine: routes, chains, Nova's AI, win and loss.
// Pure state transitions; render.js draws whatever state this produces.
"use strict";

const HULL_MAX = 24;
const ROUTE_GOAL = 7;

function shuffled(deck, rng) {
  const cards = deck.slice();
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function makeCaptain(name, deck) {
  return {
    name, deck, hand: [], hull: HULL_MAX, shield: 0,
    energy: 3, energyMax: 3, route: [], score: 0,
  };
}

function newGame(seed) {
  let s = seed >>> 0 || 20261218;
  const rng = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const game = {
    rng, round: 1, turn: "you", over: null, log: "The chart is blank. Light the first star.",
    you: makeCaptain("You", shuffled(buildDeck(), rng)),
    nova: makeCaptain("Nova", shuffled(buildDeck(), rng)),
  };
  drawCards(game.you, 5);
  drawCards(game.nova, 5);
  return game;
}

function drawCards(captain, count) {
  for (let i = 0; i < count && captain.deck.length && captain.hand.length < 7; i++) {
    captain.hand.push(captain.deck.pop());
  }
}

// The rank a captain's route needs next; route stores the ranks already lit.
function nextRank(captain) {
  return captain.route.length ? captain.route[captain.route.length - 1] + 1 : 1;
}

function chainsWith(captain, card) {
  if (card.kind === "wild") return nextRank(captain) <= ROUTE_GOAL;
  return card.kind === "star" && card.rank === nextRank(captain);
}

function strike(attacker, defender, amount, game) {
  const soaked = Math.min(defender.shield, amount);
  defender.shield -= soaked;
  defender.hull -= amount - soaked;
  attacker.score += amount * 10;
  if (defender.hull <= 0) {
    defender.hull = 0;
    game.over = attacker === game.you ? "win" : "loss";
  }
}

// Play one card for `captain` against `rival`. Returns a log line, or null
// when the card cannot be played (not enough Starlight).
function playCard(game, captain, rival, card) {
  if (game.over || card.cost > captain.energy) return null;
  captain.energy -= card.cost;
  captain.hand = captain.hand.filter((c) => c !== card);
  const who = captain === game.you ? "You" : "Nova";
  let line = "";

  if (card.kind === "star" || card.kind === "wild") {
    const chained = chainsWith(captain, card);
    const litRank = card.kind === "wild" ? nextRank(captain) : card.rank;
    if (chained) {
      captain.route.push(litRank);
      const bonus = captain.route.length >= 4 ? 3 : 2;
      strike(captain, rival, card.power + bonus, game);
      line = who + " chain " + card.name + " — route " + captain.route.length +
        "/7, strike " + (card.power + bonus) + "!";
      if (captain.route.length >= ROUTE_GOAL && !game.over) {
        game.over = captain === game.you ? "win" : "loss";
        line += " The constellation is complete!";
      }
    } else {
      // An off-sequence star still strikes, but restarts the route at its rank.
      captain.route = card.kind === "star" ? [card.rank] : captain.route;
      strike(captain, rival, card.power, game);
      line = who + " play " + card.name + " off-sequence — strike " +
        card.power + ", route restarts at " + card.rank + ".";
    }
  } else if (card.kind === "flare") {
    const snapped = rival.route.length;
    rival.route = [];
    strike(captain, rival, card.power, game);
    line = who + " loose a Solar Flare — rival route of " + snapped +
      " snapped to zero, strike " + card.power + "!";
  } else if (card.kind === "shield") {
    captain.shield += card.power;
    line = who + " raise an Aegis Veil — +" + card.power + " shield.";
  } else if (card.kind === "draw") {
    drawCards(captain, 2);
    strike(captain, rival, card.power, game);
    line = who + " send a Comet Courier — draw 2, strike " + card.power + ".";
  }
  game.log = line;
  return line;
}

function startTurn(game, captain) {
  captain.energyMax = Math.min(8, 2 + game.round);
  captain.energy = captain.energyMax;
  drawCards(captain, 2);
}

// Nova's AI: flare a long player route, chain when she can, shield when hurt,
// otherwise play her strongest affordable star. Her hand is face up, so every
// choice she makes was readable before she made it.
function novaTakeTurn(game) {
  const nova = game.nova, you = game.you;
  startTurn(game, nova);
  const lines = [];
  let guard = 0;
  while (!game.over && guard++ < 8) {
    const affordable = nova.hand.filter((c) => c.cost <= nova.energy);
    if (!affordable.length) break;
    let pick = null;
    const flare = affordable.find((c) => c.kind === "flare");
    if (flare && you.route.length >= 4) pick = flare;
    if (!pick) pick = affordable.find((c) => chainsWith(nova, c) && c.kind !== "wild");
    if (!pick && nova.hull <= 8) pick = affordable.find((c) => c.kind === "shield");
    if (!pick) pick = affordable.find((c) => c.kind === "wild" && nova.route.length >= 3);
    if (!pick) {
      const stars = affordable.filter((c) => c.kind === "star")
        .sort((a, b) => b.power - a.power);
      pick = stars[0] || affordable[0];
    }
    const line = playCard(game, nova, you, pick);
    if (!line) break;
    lines.push(line);
  }
  return lines;
}

function endYourTurn(game) {
  if (game.over) return [];
  const lines = novaTakeTurn(game);
  if (!game.over) {
    game.round += 1;
    startTurn(game, game.you);
    game.log = lines.length ? lines[lines.length - 1] :
      "Nova holds her chart. Your relay, Captain.";
  }
  return lines;
}
