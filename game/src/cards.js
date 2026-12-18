// cards.js — the 96-card catalogue of WICK & WARDEN: 8 suits of the night sea,
// 12 ranks each. Every card strikes for its power; its suit adds a rider effect.
// The lighthouse beam lights one suit per round: lit cards strike for double.

export const SUITS = [
  { id: 'ember',  name: 'Ember',  glyph: '▲', color: '#e2543e', deep: '#7e2415',
    rider: 'Burn',   riderText: (p) => `Burn ${Math.ceil(p / 4)}: foe loses that much lamp each round` },
  { id: 'tide',   name: 'Tide',   glyph: '●', color: '#2e8fd9', deep: '#144a73',
    rider: 'Mend',   riderText: () => 'Mend 3: restore 3 lamp' },
  { id: 'gale',   name: 'Gale',   glyph: '◆', color: '#1fae9b', deep: '#0c5a4f',
    rider: 'Swift',  riderText: () => 'Swift: refund 1 oil' },
  { id: 'stone',  name: 'Stone',  glyph: '■', color: '#9a8f7d', deep: '#554c3c',
    rider: 'Ward',   riderText: (p) => `Ward ${Math.ceil(p / 2)}: gain that much shield` },
  { id: 'bloom',  name: 'Bloom',  glyph: '✿', color: '#d95f9e', deep: '#7c2450',
    rider: 'Bloom',  riderText: () => 'Bloom: draw a card' },
  { id: 'star',   name: 'Star',   glyph: '★', color: '#e0a81c', deep: '#7d5a06',
    rider: 'Omen',   riderText: () => 'Omen: +40 score, +1 oil if lit' },
  { id: 'frost',  name: 'Frost',  glyph: '✦', color: '#57c4d8', deep: '#1d6474',
    rider: 'Chill',  riderText: () => 'Chill: foe has 2 less oil next round' },
  { id: 'shadow', name: 'Shadow', glyph: '☾', color: '#8a63d2', deep: '#452a73',
    rider: 'Drain',  riderText: () => 'Drain 2: steal 2 lamp from the foe' },
];

export const suitById = (id) => SUITS.find((s) => s.id === id);

// Twelve named cards per suit, weakest to the two legends (ranks 11 and 12).
const NAMES = {
  ember:  ['Cinder Moth', 'Coal Sprite', 'Spark Hound', 'Ash Viper', 'Kiln Imp', 'Flare Gull',
           'Magma Ram', 'Pyre Dancer', 'Cinder Duchess', 'Furnace Saint', 'Veskar the Unlit', 'Mother of Coals'],
  tide:   ['Puddle Eel', 'Foam Runner', 'Kelp Archer', 'Brine Witch', 'Current Fox', 'Harbour Seal',
           'Wave Herald', 'Deep Cartographer', 'Salt Widow', 'Tide Accountant', 'Old Man Undertow', 'The Ninth Wave'],
  gale:   ['Draft Pigeon', 'Kite Thief', 'Sail Snapper', 'Whistle Bat', 'Storm Herald', 'Cloud Shepherd',
           'Gale Acrobat', 'Thunder Postman', 'Cyclone Nun', 'Sky Ferryman', 'Vex of the Crosswind', 'The Last Hurricane'],
  stone:  ['Pebble Page', 'Mortar Mouse', 'Quarry Guard', 'Basalt Monk', 'Cliff Warden', 'Granite Ox',
           'Tower Mason', 'Obsidian Judge', 'Mountain Clerk', 'Cathedral Gargoyle', 'Bram the Immovable', 'The First Lighthouse'],
  bloom:  ['Seed Sprite', 'Petal Scout', 'Vine Dancer', 'Pollen Bard', 'Thorn Gardener', 'Orchid Spy',
           'Meadow Oracle', 'Ivy Duelist', 'Lotus Abbess', 'Rose Executioner', 'Sylva of a Thousand Stems', 'The Garden at Sea'],
  star:   ['Spark Astronomer', 'Comet Clerk', 'Meteor Juggler', 'Nova Novice', 'Zodiac Broker', 'Eclipse Usher',
           'Constellation Shepherd', 'Supernova Nun', 'Galaxy Ferryman', 'Quasar Accountant', 'Ilya Who Counted Backwards', 'The Star That Stayed'],
  frost:  ['Rime Mouse', 'Icicle Fencer', 'Snow Accountant', 'Glacier Scout', 'Hail Herald', 'Winter Ferryman',
           'Avalanche Nun', 'Permafrost Judge', 'Blizzard Shepherd', 'Iceberg Cartographer', 'Noor of the Long Night', 'The Frozen Bell'],
  shadow: ['Umbra Kitten', 'Dusk Pickpocket', 'Eclipse Moth', 'Night Ledger-Keeper', 'Gloom Acrobat', 'Veil Dancer',
           'Midnight Ferryman', 'Darkroom Oracle', 'Shadow Accountant', 'The Unlit Twin', 'Morvain the Borrowed', 'The Keeper Who Left'],
};

export const oilCost = (rank) => (rank <= 3 ? 1 : rank <= 6 ? 2 : rank <= 9 ? 3 : rank <= 11 ? 4 : 5);
export const isLegend = (rank) => rank >= 11;

// The full catalogue: 96 distinct cards, id like "ember-9".
export const CATALOGUE = SUITS.flatMap((suit) =>
  NAMES[suit.id].map((name, i) => {
    const rank = i + 1;
    return {
      id: `${suit.id}-${rank}`, suit: suit.id, rank, name,
      power: rank + (isLegend(rank) ? 2 : 0),
      cost: oilCost(rank),
      legend: isLegend(rank),
      text: suit.riderText(rank + (isLegend(rank) ? 2 : 0)),
    };
  }),
);

export const cardById = (id) => CATALOGUE.find((c) => c.id === id);

// The keeper's starting deck: 36 cards, every suit represented, no legends yet.
export function starterDeck() {
  const ranks = [2, 3, 4, 5, 6, 7, 8, 9];
  const deck = [];
  for (const suit of SUITS) for (const r of ranks.slice(0, 4)) deck.push(`${suit.id}-${r}`);
  deck.push('ember-8', 'stone-9', 'tide-7', 'gale-6');
  return deck; // 36 cards
}

// A warden's deck leans on its two home suits, with a splash of the rest.
export function wardenDeck(warden, rng) {
  const deck = [];
  const top = 5 + Math.min(5, Math.ceil(warden.tier * 0.7)); // stronger wardens hold higher ranks
  for (const suitId of warden.suits)
    for (let r = 3; r <= top; r++) deck.push(`${suitId}-${r}`);
  for (const suit of SUITS)
    if (!warden.suits.includes(suit.id)) deck.push(`${suit.id}-${3 + Math.floor(rng() * 5)}`);
  return deck;
}

// Three reward choices after a won duel: one legend-leaning, two honest cards.
export function rewardChoices(warden, rng) {
  const picks = new Set();
  const high = CATALOGUE.filter((c) => c.rank >= 9 + Math.min(3, Math.floor(warden.tier / 3)));
  while (picks.size < 1) picks.add(high[Math.floor(rng() * high.length)].id);
  while (picks.size < 3) {
    const c = CATALOGUE[Math.floor(rng() * CATALOGUE.length)];
    if (c.rank >= 5) picks.add(c.id);
  }
  return [...picks];
}
