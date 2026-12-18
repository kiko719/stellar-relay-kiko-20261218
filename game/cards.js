// Stellar Relay — card catalogue.
// Four constellation suits, told apart by colour AND glyph. Star cards carry a
// rank (1-9): playing the rank your route needs next extends the chain.
// Nebula is wild, Flare breaks the rival route, Aegis shields, Comet draws.
"use strict";

const SUITS = {
  lyra:   { label: "◆ LYRA",   color: "#0891b2" },
  orion:  { label: "▲ ORION",  color: "#b45309" },
  cygnus: { label: "● CYGNUS", color: "#7c3aed" },
  vela:   { label: "■ VELA",   color: "#15803d" },
  nebula: { label: "✦ NEBULA", color: "#be185d" },
  flare:  { label: "☄ FLARE",  color: "#dc2626" },
  aegis:  { label: "⛨ AEGIS",  color: "#334155" },
};

const STAR_NAMES = {
  lyra:   ["Lyra Spark", "Vega's Thread", "Harpstring", "Ring Nebula", "Sheliak", "Sulafat", "Double-Double", "Lyra Crown", "Vega Prime"],
  orion:  ["Orion Spark", "Belt Notch", "Mintaka", "Alnilam", "Alnitak", "Betelgeuse", "Rigel's Edge", "Hunter's Bow", "Orion Heart"],
  cygnus: ["Cygnus Spark", "Albireo", "Wingbeat", "Sadr", "Denebola", "Northern Cross", "Swan's Wake", "Deneb Rise", "Cygnus Crown"],
  vela:   ["Vela Spark", "Sailcloth", "Regor", "Alsephina", "Markeb", "Canvas Star", "Trade Wind", "Vela Surge", "Sailmaster"],
};
const STAR_ART = { lyra: "🎵", orion: "🏹", cygnus: "🦢", vela: "⛵" };

function starCard(suit, rank) {
  return {
    id: suit + "-" + rank,
    suit, rank,
    name: STAR_NAMES[suit][rank - 1],
    art: STAR_ART[suit],
    kind: "star",
    cost: Math.min(5, Math.ceil(rank / 2)),
    power: 1 + Math.floor(rank / 3),
    text: rank === 1 ? "Opens a route." :
          rank === 7 ? "The seventh star. Finish the chart!" :
          "Chain it after " + (rank - 1) + " for +2.",
  };
}

function buildDeck() {
  const deck = [];
  for (const suit of ["lyra", "orion", "cygnus", "vela"]) {
    for (let rank = 1; rank <= 9; rank++) deck.push(starCard(suit, rank));
  }
  for (let i = 0; i < 3; i++) deck.push({
    id: "nebula-" + i, suit: "nebula", rank: 0, name: "Nebula Wild",
    art: "🌌", kind: "wild", cost: 2, power: 2,
    text: "Counts as the next rank. Always chains.",
  });
  for (let i = 0; i < 3; i++) deck.push({
    id: "flare-" + i, suit: "flare", rank: 0, name: "Solar Flare",
    art: "☄️", kind: "flare", cost: 3, power: 3,
    text: "Snap the rival route to zero. Strike 3.",
  });
  for (let i = 0; i < 3; i++) deck.push({
    id: "aegis-" + i, suit: "aegis", rank: 0, name: "Aegis Veil",
    art: "🛡️", kind: "shield", cost: 1, power: 5,
    text: "Gain 5 shield. Your route holds.",
  });
  for (let i = 0; i < 2; i++) deck.push({
    id: "comet-" + i, suit: "aegis", rank: 0, name: "Comet Courier",
    art: "💫", kind: "draw", cost: 1, power: 1,
    text: "Draw 2 cards. Strike 1.",
  });
  return deck;
}
