// Christmas: what Father Christmas says, the good tidings, the gifts, and the songs for the bells.
// After changing a line, run "Make voices.cmd" so that its voice changes too.
export const SNOW = {
  'noel-hello': 'Ho ho ho! Merry Christmas! Welcome to the snow village!',
  'noel-gift': 'I have a gift for you! Tap the box to open it.',
  'noel-wear': 'Look at you! It suits you so well!',
  'noel-beads': 'You have all my presents now, so here are some shiny beads for you!',
  'noel-more': 'Play in the snow, then come back to me for another gift!',
  'noel-man': 'Let us build a snowman! Tap the biggest snowball first, then the next one.',
  'noel-man-no': 'Look again. Which one is the biggest?',
  'noel-nose': 'He needs a nose! Which one do you like?',
  'noel-hat': 'Brrr! He is cold. Which hat shall he wear?',
  'noel-scarf': 'And which scarf?',
  'noel-man-yay': 'What a lovely snowman! I love him!',
  'noel-ball': 'Tap the tins to throw snowballs at them!',
  'noel-ball-yay': 'Great throwing! You knocked them all down!',
  'noel-bells': 'Which Christmas song shall we play on the bells?',
  'noel-ring': 'Tap the bell that is jumping!',
  'noel-song': 'Beautiful music! Merry Christmas!',
  'noel-bye': 'Goodbye! God bless you, and merry Christmas!',
  'noel-t1': "Good tidings! The angel said: Don't be afraid, for behold, I bring you good news of great joy which will be to all the people.",
  'noel-t2': 'We give gifts at Christmas because God gave us the best gift of all: Jesus.',
  'noel-t3': 'Grace is a gift. You cannot buy it, and you do not have to earn it. God gives it because He loves you.',
  'noel-t4': 'Jesus is called the Prince of Peace. Say something kind to somebody today.',
  'noel-t5': 'You can trust Jesus every day. He is always with you.',
  'noel-t6': 'Even a smile is a gift. Give somebody you love a big hug today!',
};
export const TIDINGS = ['noel-t1', 'noel-t2', 'noel-t3', 'noel-t4', 'noel-t5', 'noel-t6'], SOURCE = { 'noel-t1': 'Luke 2:10', 'noel-t3': 'Ephesians 2:8', 'noel-t4': 'Isaiah 9:6', 'noel-t5': 'Matthew 28:20' };
// Presents she can wear. They stay hers, and she can change them in the settings.
export const GIFTS = [{ id: 'santa', name: 'Christmas hat' }, { id: 'wings', name: 'Angel wings' }, { id: 'scarf', name: 'Warm scarf' }, { id: 'antlers', name: 'Reindeer antlers' }, { id: 'star', name: 'Star crown' }, { id: 'muffs', name: 'Ear muffs' }];

// Old tunes that belong to everyone. Each note is [how many half steps above low C, how many beats].
const n = (...a) => a.map(x => (Array.isArray(x) ? x : [x, 1]));
export const SONGS = [
  { id: 'jingle', name: 'Jingle Bells', beat: 0.3, notes: n(4, 4, [4, 2], 4, 4, [4, 2], 4, 7, [0, 1.5], [2, 0.5], [4, 4], 5, 5, [5, 1.5], [5, 0.5], 5, 4, 4, [4, 0.5], [4, 0.5], 7, 7, 5, 2, [0, 4]) },
  { id: 'wish', name: 'We Wish You a Merry Christmas', beat: 0.34, notes: n(0, 5, [5, 0.5], [7, 0.5], [5, 0.5], [4, 0.5], 2, 2, 2, 7, [7, 0.5], [9, 0.5], [7, 0.5], [5, 0.5], 4, 0, 0, 9, [9, 0.5], [10, 0.5], [9, 0.5], [7, 0.5], 5, 2, [0, 0.5], [0, 0.5], 2, 7, 4, [5, 2]) },
  { id: 'silent', name: 'Silent Night', beat: 0.42, notes: n([7, 1.5], [9, 0.5], 7, [4, 3], [7, 1.5], [9, 0.5], 7, [4, 3], [14, 2], 14, [11, 3], [12, 2], 12, [7, 3], [14, 2], 14, [17, 1.5], [14, 0.5], 11, [12, 3], [16, 3], [12, 1.5], [7, 0.5], 4, [7, 1.5], [5, 0.5], 2, [0, 3]) },
  { id: 'joy', name: 'Joy to the World', beat: 0.3, notes: n([12, 2], [11, 1.5], [9, 0.5], [7, 3], 5, [4, 2], [2, 2], [0, 3], 7, [9, 3], 9, [11, 3], 11, [12, 3], [4, 0.5], [2, 0.5], 0, [12, 2], 9, [7, 1.5], [5, 0.5], 4, 5, [4, 2], [2, 2], [0, 4]) },
  { id: 'noel', name: 'The First Noel', beat: 0.36, notes: n([4, 0.5], [2, 0.5], [0, 1.5], [2, 0.5], [4, 0.5], [5, 0.5], [7, 2], [9, 0.5], [11, 0.5], 12, 11, 9, [7, 2], [9, 0.5], [11, 0.5], 12, 11, 9, 7, 9, 11, 12, 7, 5, [4, 3]) },
];
// Which of the eight bells (low C to high C) plays a note.
export const bellFor = k => (k === 12 ? 7 : [0, 0, 1, 2, 2, 3, 3, 4, 4, 5, 6, 6][k % 12]);
// The street wears its Christmas clothes from 1 December to 6 January. Add ?christmas=0 or ?christmas=1 to the address to test it.
export const season = (d = new Date(), ask = globalThis.location?.search || '') => { const q = /[?&]christmas=([01])/.exec(ask); return q ? q[1] === '1' : d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() < 7); };
