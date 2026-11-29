// theme.js - colours + suit info. "Sticker book" look: pastel fills, thick dark outlines.
export const colors = {
  cream: '#FFF6E5',
  bg: '#FFF6E5',
  white: '#FFFFFF',
  ink: '#43344F',       // dark plum used for ALL outlines and text
  text: '#43344F',
  soft: '#8E7F9B',
  pink: '#FF9DB8',
  pinkDark: '#F2587F',
  mint: '#A8E8CC',
  mintDark: '#3DB88B',
  lilac: '#D2BEF7',
  lilacDark: '#8F6FD6',
  butter: '#FFE08A',
  peach: '#FFC9A8',
  red: '#E5455E',
  // old names kept so nothing breaks
  lavender: '#D2BEF7',
  lavDark: '#8F6FD6',
  butterDark: '#E9B949',
  plum: '#43344F',
};

// Each suit has its own pastel card colour.
export const SUITS = {
  H: { symbol: '♥', name: 'Hearts', color: '#E5455E', bg: '#FFD3DE' },
  D: { symbol: '♦', name: 'Diamonds', color: '#E5455E', bg: '#FFE0CB' },
  C: { symbol: '♣', name: 'Clubs', color: '#43344F', bg: '#CDF2E1' },
  S: { symbol: '♠', name: 'Spades', color: '#43344F', bg: '#E3D7FA' },
};
