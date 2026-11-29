// gameLogic.js - ALL the rules of 502 live here as plain JavaScript functions.
// No React in this file: every function takes a game object and returns a NEW game object.
// That makes the logic easy to test and easy to explain.

export const SUIT_KEYS = ['H', 'D', 'C', 'S'];
export const VALUES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const TARGET = 502; // reach this many points and you are eliminated
export const HAND_SIZE = 7;

export const AI_OPTIONS = [
  { name: 'Mochi', emoji: '🐰' },
  { name: 'Bubbles', emoji: '🐱' },
  { name: 'Pudding', emoji: '🐻' },
  { name: 'Cookie', emoji: '🦊' },
];

// ---------- Cards ----------
export function createDeck() {
  const deck = [];
  SUIT_KEYS.forEach((s) => VALUES.forEach((v) => deck.push({ id: v + s, suit: s, value: v })));
  return deck;
}

// Fisher-Yates shuffle
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function cardPoints(card) {
  if (card.id === '7H' || card.id === 'AS') return 100;
  if (['2', 'J', '8'].includes(card.value)) return 30;
  if (card.value === 'A') return 20;
  if (['10', 'Q', 'K'].includes(card.value)) return 10;
  return 5; // 3 4 5 6 7 9
}

export const handPoints = (hand) => hand.reduce((sum, c) => sum + cardPoints(c), 0);

const SYMBOL = { H: '♥', D: '♦', C: '♣', S: '♠' };
export const cardLabel = (c) => c.value + SYMBOL[c.suit];

// The first card on the table must not be a special card.
const isSpecial = (c) => c.id === '7H' || c.id === 'AS' || ['J', '2', '8'].includes(c.value);

// Deep copy so we never change the old state directly (React needs a new object).
const clone = (g) => JSON.parse(JSON.stringify(g));

// ---------- Players ----------
// Next player who is still in the game.
function nextIndex(g, i) {
  let n = (i + 1) % g.players.length;
  while (g.players[n].eliminated) n = (n + 1) % g.players.length;
  return n;
}

// ---------- Starting ----------
export function newGame(playerName, ai) {
  return startRound({
    round: 0,
    winnerId: null,
    players: [
      { id: 'human', name: playerName, avatar: '🧁', isAI: false, hand: [], score: 0, eliminated: false },
      { id: 'ai1', name: ai.name, avatar: ai.emoji, isAI: true, hand: [], score: 0, eliminated: false },
    ],
  });
}

// Deal a fresh round. Players are sorted by score (lowest first) so the lowest scorer starts.
export function startRound(game) {
  const g = clone(game);
  g.players.sort((a, b) => a.eliminated - b.eliminated || a.score - b.score);

  const deck = shuffle(createDeck());
  g.players.forEach((p) => {
    p.hand = p.eliminated ? [] : deck.splice(0, HAND_SIZE);
    p.roundPoints = 0;
  });

  const firstIdx = deck.findIndex((c) => !isSpecial(c));
  const [first] = deck.splice(firstIdx, 1);

  g.deck = deck;
  g.discard = [first];
  g.current = 0;
  g.pendingDraw = 0;     // cards the current player must draw (from 2s / A♠)
  g.pendingType = null;  // 'two' or 'ace' - which card can stack
  g.pendingSkip = false; // true when an 8 was played on the current player
  g.demand = null;       // Jack demand: {type:'suit'|'value', value}
  g.phase = 'playing';   // playing | roundEnd | gameOver
  g.round = g.round + 1;
  g.roundResult = null;
  g.message = `Round ${g.round} - ${g.players[0].name} starts!`;
  return g;
}

// ---------- Rules: which cards can be played? ----------
export function isPlayable(g, card) {
  if (card.id === '7H') return true; // 7♥ can always be played
  if (g.pendingDraw > 0) {
    // must stack: a 2 on a 2-penalty, an Ace on an A♠-penalty
    return g.pendingType === 'two' ? card.value === '2' : card.value === 'A';
  }
  if (g.pendingSkip) return card.value === '8'; // only an 8 cancels a skip
  if (card.value === 'J') return true; // Jack is wild
  if (g.demand) {
    return g.demand.type === 'suit' ? card.suit === g.demand.value : card.value === g.demand.value;
  }
  const top = g.discard[g.discard.length - 1];
  return card.suit === top.suit || card.value === top.value;
}

export const getPlayableCards = (g, i) => g.players[i].hand.filter((c) => isPlayable(g, c));

// Draw n cards; if the deck is empty, reshuffle the discard pile (keeping the top card).
function drawFor(g, player, n) {
  for (let k = 0; k < n; k++) {
    if (g.deck.length === 0) {
      if (g.discard.length <= 1) break; // nothing left to draw
      const top = g.discard.pop();
      g.deck = shuffle(g.discard);
      g.discard = [top];
    }
    player.hand.push(g.deck.pop());
  }
}

// ---------- Actions ----------
export function playCard(game, cardId, demand = null) {
  if (game.phase !== 'playing') return game;
  const g = clone(game);
  const p = g.players[g.current];
  const card = p.hand.find((c) => c.id === cardId);
  if (!card || !isPlayable(game, card)) return game; // invalid move -> ignore

  p.hand = p.hand.filter((c) => c.id !== cardId);
  g.discard.push(card);
  g.demand = null;

  // Round-ending cards
  if (card.id === '7H') return finishRound(g, g.current, 'seven');
  if (p.hand.length === 0) return finishRound(g, g.current, 'empty');

  let msg = `${p.name} played ${cardLabel(card)}.`;

  if (g.pendingSkip) {
    g.pendingSkip = false; // an 8 played on a skip cancels it
    msg += ' The skip is cancelled!';
  } else if (card.value === '8') {
    g.pendingSkip = true;
    msg += ' Next player is skipped!';
  } else if (card.value === '2') {
    g.pendingDraw += 2;
    g.pendingType = 'two';
    msg += ` Next player draws ${g.pendingDraw}!`;
  } else if (card.id === 'AS' || (card.value === 'A' && g.pendingDraw > 0)) {
    g.pendingDraw += 5;
    g.pendingType = 'ace';
    msg += ` Next player draws ${g.pendingDraw}!`;
  } else if (card.value === 'J') {
    g.demand = demand || { type: 'suit', value: card.suit };
    msg += ` Wild! Next card must be ${demandText(g.demand)}.`;
  }

  g.current = nextIndex(g, g.current);
  g.message = msg;
  return g;
}

// Draw button. Draw 1 card if you have no playable card (turn ends),
// or take the whole penalty pile.
export function drawAction(game) {
  if (game.phase !== 'playing' || game.pendingSkip) return game;
  const g = clone(game);
  const p = g.players[g.current];
  const before = p.hand.length;

  if (g.pendingDraw > 0) {
    drawFor(g, p, g.pendingDraw);
    g.pendingDraw = 0;
    g.pendingType = null;
  } else {
    if (getPlayableCards(game, g.current).length > 0) return game; // must play instead
    drawFor(g, p, 1);
  }
  const n = p.hand.length - before;
  g.message = `${p.name} drew ${n} card${n === 1 ? '' : 's'}.`;
  g.current = nextIndex(g, g.current);
  return g;
}

// Accept the skip (your turn is lost).
export function takeSkip(game) {
  if (!game.pendingSkip) return game;
  const g = clone(game);
  g.message = `${g.players[g.current].name} was skipped!`;
  g.pendingSkip = false;
  g.current = nextIndex(g, g.current);
  return g;
}

export function demandText(d) {
  if (!d) return '';
  return d.type === 'suit' ? { H: '♥ Hearts', D: '♦ Diamonds', C: '♣ Clubs', S: '♠ Spades' }[d.value] : `a ${d.value}`;
}

// ---------- End of round / elimination ----------
function finishRound(g, winnerIdx, by) {
  // everyone adds the points of the cards still in their hand
  g.players.forEach((p) => {
    if (p.eliminated) return;
    p.roundPoints = handPoints(p.hand);
    p.score += p.roundPoints;
  });

  // eliminate players at 502+ ... but if EVERYONE crossed, the lowest score survives
  const alive = g.players.filter((p) => !p.eliminated);
  let out = alive.filter((p) => p.score >= TARGET);
  if (out.length === alive.length) {
    const lowest = Math.min(...alive.map((p) => p.score));
    const keeper = alive.find((p) => p.score === lowest);
    out = out.filter((p) => p !== keeper);
  }
  out.forEach((p) => (p.eliminated = true));

  g.roundResult = {
    winnerId: g.players[winnerIdx].id,
    by,
    rows: g.players.map((p) => ({
      id: p.id, name: p.name, avatar: p.avatar,
      pts: p.roundPoints, total: p.score, eliminated: p.eliminated,
    })),
  };

  const left = g.players.filter((p) => !p.eliminated);
  if (left.length === 1) {
    g.phase = 'gameOver';
    g.winnerId = left[0].id;
  } else {
    g.phase = 'roundEnd';
  }
  return g;
}

// ---------- Simple AI ----------
// Returns {type:'play', cardId, demand} | {type:'draw'} | {type:'skip'}
export function aiMove(game) {
  const i = game.current;
  const p = game.players[i];
  const playable = getPlayableCards(game, i);

  if (playable.length === 0) return game.pendingSkip ? { type: 'skip' } : { type: 'draw' };

  const seven = playable.find((c) => c.id === '7H');
  const others = playable.filter((c) => c.id !== '7H');
  let choice;

  // Use 7♥ when the rest of the hand is cheap (ends the round on our terms)
  if (seven && (others.length === 0 || handPoints(p.hand) - 100 <= 35)) {
    choice = seven;
  } else {
    // otherwise get rid of the most expensive card first
    choice = [...others].sort((a, b) => cardPoints(b) - cardPoints(a))[0];
  }

  // For a Jack, demand the suit we hold the most of
  let demand = null;
  if (choice.value === 'J') {
    const counts = { H: 0, D: 0, C: 0, S: 0 };
    p.hand.forEach((c) => { if (c.id !== choice.id) counts[c.suit]++; });
    const best = SUIT_KEYS.reduce((a, b) => (counts[b] > counts[a] ? b : a), choice.suit);
    demand = { type: 'suit', value: best };
  }
  return { type: 'play', cardId: choice.id, demand };
}
