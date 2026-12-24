// Every Yoruba word and phrase in the game lives here, so a fluent speaker can check one file.
// Voices are added on the recording page (see README). Each line below has an id such as "mama-eja",
// and its recording is saved as game/voices/mama-eja.wav. Lines without one use the computer voice made by
// tools/voice-maker, so run that again after changing any words here.
export const FOODS = {
  eja:    { yo: 'ẹja', en: 'fish' },
  eyin:   { yo: 'ẹyin', en: 'egg' },
  osan:   { yo: 'ọsàn', en: 'orange' },
  ogede:  { yo: 'ọ̀gẹ̀dẹ̀', en: 'plantain' },
  isu:    { yo: 'iṣu', en: 'yam' },
  ata:    { yo: 'ata', en: 'pepper' },
  tomati: { yo: 'tòmátì', en: 'tomato' },
  agbado: { yo: 'àgbàdo', en: 'corn' },
  epa:    { yo: 'ẹ̀pà', en: 'groundnut' },
  agbon:  { yo: 'àgbọn', en: 'coconut' },
};
export const THINGS = {
  ile:    { yo: 'ilé', en: 'house' },
  igi:    { yo: 'igi', en: 'tree' },
  oko:    { yo: 'ọkọ̀', en: 'car or bus' },
  ewure:  { yo: 'ewúrẹ́', en: 'goat' },
  soosi:  { yo: 'ṣọ́ọ̀ṣì', en: 'church' },
  ileiwe: { yo: 'ilé ìwé', en: 'school' },
  ore:    { yo: 'ọ̀rẹ́', en: 'friend' },
  keresimesi: { yo: 'Kérésìmesì', en: 'Christmas' },
  ebun:   { yo: 'ẹ̀bùn', en: 'gift' },
  yinyin: { yo: 'yìnyín', en: 'snow' },
  irawo:  { yo: 'ìràwọ̀', en: 'star' },
  agogo:  { yo: 'agogo', en: 'bell' },
  aworan: { yo: 'àwòrán', en: 'picture' },
};
export const NUMBERS = ['ọ̀kan', 'èjì', 'ẹ̀ta', 'ẹ̀rin', 'àrún', 'ẹ̀fà', 'èje', 'ẹ̀jọ', 'ẹ̀sán', 'ẹ̀wá', 'ọ̀kànlá', 'èjìlá'];
export const SAY = {
  afternoon: { yo: 'Ẹ káàsán', en: 'Good afternoon' },
  evening:   { yo: 'Ẹ kú ìrọ̀lẹ́', en: 'Good evening' },
  night:     { yo: 'Ẹ káalẹ́', en: 'Good evening' },
  welcome:   { yo: 'Káàbọ̀, ọmọ mi!', en: 'Welcome, my child!' },
  give:      { yo: 'Jọ̀ọ́, fún mi ní', en: 'Please give me the' },
  welldone:  { yo: 'O káre!', en: 'Well done!' },
  thanks:    { yo: 'O ṣeun!', en: 'Thank you!' },
  letsgo:    { yo: 'Ó yá!', en: "Let's go!" },
  work:      { yo: 'Ẹ kú iṣẹ́', en: 'Well done for your hard work' },
  holiday:   { yo: 'Ẹ kú ọdún!', en: 'Happy celebrations!' },
  xmas:      { yo: 'Ẹ kú ọdún Kérésìmesì!', en: 'Merry Christmas!' },
  look:      { yo: 'Wò ó!', en: 'Look!' },
  yourturn:  { yo: 'Ó kàn ẹ́!', en: 'It is your turn!' },
  myturn:    { yo: 'Ó kàn mí!', en: 'It is my turn!' },
  ma:        { yo: 'Mà', en: "Ma (said to a woman, after a greeting)" },
  sa:        { yo: 'Sà', en: "Sir (said to a man, after a greeting)" },
  // phone calls
  howare:    { yo: 'Báwo ni, ọmọ mi?', en: 'How are you, my child?' },
  eaten:     { yo: 'Ṣé o ti jẹun?', en: 'Have you eaten?' },
  good:      { yo: 'Ó dára!', en: 'That is good!' },
  eat:       { yo: 'Jẹun, ọmọ mi!', en: 'Eat, my child!' },
  bye:       { yo: 'Ó dàbọ̀!', en: 'Goodbye!' },
  help:      { yo: 'Ràn mí lọ́wọ́!', en: 'Help me!' },
  wheregoat: { yo: 'Níbo ni ewúrẹ́ mi wà?', en: 'Where is my goat?' },
  name:      { yo: 'Kí ni orúkọ rẹ?', en: 'What is your name?' },
  myname:    { yo: 'Orúkọ mi ni', en: 'My name is' },
  play:      { yo: 'Wá ṣeré!', en: 'Come and play!' },
  redcar:    { yo: 'Níbo ni ọkọ̀ pupa wà?', en: 'Where is the red car?' },
  whitecar:  { yo: 'Níbo ni ọkọ̀ funfun wà?', en: 'Where is the white car?' },
  fine:      { yo: 'Dáadáa ni!', en: 'I am fine!' },
  yes:       { yo: 'Bẹ́ẹ̀ ni!', en: 'Yes!' },
  no:        { yo: 'Rárá!', en: 'No!' },
};

// Who says what. The recording page shows these groups in this order.
const lines = (who, from, keys) => keys.map(k => ({ id: `${who}-${k}`, yo: from[k].yo, en: from[k].en }));
export const VOICES = [
  { id: 'mama', who: 'Màmá Tọ́lá', tip: 'Best for her mum, an aunty or grandma', lines: [...lines('mama', SAY, ['welcome', 'look', 'give', 'welldone', 'thanks', 'howare', 'help', 'bye']), ...lines('mama', FOODS, Object.keys(FOODS))] },
  { id: 'baba', who: 'Bàbá Àgbà', tip: 'Best for her dad, an uncle or grandpa', lines: [...lines('baba', SAY, ['welcome', 'yourturn', 'myturn', 'welldone', 'thanks', 'howare', 'wheregoat', 'play', 'bye']), ...NUMBERS.map((yo, i) => ({ id: `baba-${i + 1}`, yo, en: `${i + 1}` }))] },
  { id: 'bisi', who: 'Officer Bísí', tip: 'Anyone with a cheerful voice', lines: lines('bisi', SAY, ['thanks', 'letsgo', 'welldone', 'help', 'bye']) },
  { id: 'agba', who: 'Màmá Àgbà', tip: 'Best for grandma. She phones to check on her', lines: lines('agba', SAY, ['howare', 'eaten', 'good', 'eat', 'bye']) },
  { id: 'kemi', who: 'Kẹ́mi, her friend', tip: 'Best for a cousin or a friend her age', lines: lines('kemi', SAY, ['name', 'play', 'redcar', 'whitecar', 'welldone', 'bye']) },
  { id: 'street', who: 'Greetings and replies', tip: 'Anyone. She will copy these', lines: [...lines('street', SAY, ['afternoon', 'evening', 'night', 'ma', 'sa', 'work', 'holiday', 'xmas', 'fine', 'yes', 'no', 'myname', 'bye']), ...lines('street', THINGS, Object.keys(THINGS))] },
];

// How an English line is said when it should not be read exactly as it is written above.
const COUNT = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const ALOUD = { 'street-ma': 'Ma!', 'street-sa': 'Sir!', 'street-oko': 'Car!', 'street-work': 'Well done for your hard work!' };
export const english = l => ALOUD[l.id] || (/^baba-\d+$/.test(l.id) ? COUNT[l.id.slice(5) - 1] + '!' : l.en.replace(/^./, c => c.toUpperCase()));

// Helpful sentences that are only in English: what to do next. The first part of the id is who says it.
export const GUIDE = {
  'mama-g-help': 'Will you help me sell my food?',
  'mama-g-tap': 'Tap the three jumping foods to learn their names.',
  'mama-g-find': 'Can you find it?',
  'mama-g-oranges': 'My oranges have rolled away! Can you find five of them for me?',
  'baba-g-who': 'Who will play Ayo today?',
  'baba-g-rules': 'Tap one of your holes. The seeds hop out, one in each hole. End on two or three seeds in the far row, and you win them!',
  'baba-g-win': 'You win! You played so well.',
  'baba-g-lose': 'I win this time. Good game!',
  'baba-g-equal': 'We are equal! What a good game.',
  'baba-g-goat': 'He has run off again. Please find him and tap him.',
  'baba-g-play': 'The board is ready. Come and play Ayo with me!',
  'bisi-g-help': 'This go-slow is too much! Can you help the danfo get out?',
  'bisi-g-slide': 'Slide the cars, so the yellow danfo can drive out on the right.',
  'bisi-g-new': 'There is another go-slow at the junction. Come quickly!',
  'agba-g-miss': 'I was just thinking about you.',
  'kemi-g-red': 'I am playing a game. Can you find the red car and tap it?',
  'kemi-g-white': 'I am playing a game. Can you find the white car and tap it?',
};

// Yoruba has three tones. The marks show them: à is low, a is middle, á is high.
export function tones(text) {
  const out = [];
  for (const ch of text.normalize('NFD').toLowerCase()) {
    if ('aeiou'.includes(ch)) out.push(1);
    else if (ch === '\u0300' && out.length) out[out.length - 1] = 0;
    else if (ch === '\u0301' && out.length) out[out.length - 1] = 2;
    else if (ch === ' ') out.push(-1);
  }
  return out;
}
