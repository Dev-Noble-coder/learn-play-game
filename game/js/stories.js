// The church: every word Aunty Grace says, the six Bible stories, and the verses. All in English.
// The verses are word for word from the World English Bible, British Edition, which is free for anyone to use.
// After changing a line, run "Make voices.cmd" so that its voice changes too.
export const CHURCH = {
  'grace-hello': 'Welcome to church! Come in and find a seat.',
  'grace-which': 'Which Bible story shall we hear today?',
  'grace-think': 'Now, a question for you.',
  'grace-no': 'Good try. Think again.',
  'grace-verse': 'Let us learn a Bible verse. Listen first.',
  'grace-build': 'Your turn! Tap the words in the right order.',
  'grace-yay': 'Well done! Now you know a Bible verse.',
  'grace-pray': 'Let us pray. Thank You, God, for loving us. Please help us to be kind. Amen.',
  'grace-music': 'Tap the keys to play a song. You can tap the drums too!',
  'grace-song': 'Beautiful! You played Jesus Loves Me.',
  'grace-bye': 'God bless you. See you next time!',

  'grace-noah-1': 'Long ago, God told Noah to build a very big boat, called an ark. A great flood was coming.',
  'grace-noah-2': 'The animals came two by two. Tap each pair to help them into the ark.',
  'grace-noah-3': 'Then it rained for forty days and forty nights. But everyone in the ark was safe.',
  'grace-noah-4': 'At last the rain stopped. Tap the cloud to see what God put in the sky.',
  'grace-noah-5': "A rainbow! It was God's promise never to flood the whole earth again.",
  'grace-noah-q': 'Why did God put a rainbow in the sky?',
  'grace-noah-v': 'I set my rainbow in the cloud.',

  'grace-david-1': 'Goliath was a giant soldier. He was so big that everyone was afraid of him.',
  'grace-david-2': 'David was a young shepherd. He went to the stream and picked five smooth stones. Tap the stones to help him.',
  'grace-david-3': 'David was not afraid, because God was with him. Tap David to swing his sling!',
  'grace-david-4': 'The stone hit Goliath, and down he went! God had helped David.',
  'grace-david-q': 'How many stones did David pick?',
  'grace-david-v': 'When I am afraid, I will put my trust in you.',

  'grace-daniel-1': 'A new law said that people could only pray to the king. But Daniel still prayed to God, every day.',
  'grace-daniel-2': 'So they put Daniel in a den full of lions!',
  'grace-daniel-3': "But God sent an angel to shut the lions' mouths. Tap the lions to see.",
  'grace-daniel-4': 'In the morning the king ran to the den. Daniel was safe! The lions had not hurt him at all.',
  'grace-daniel-q': 'What did Daniel do every day?',
  'grace-daniel-v': "My God has sent his angel, and has shut the lions' mouths.",

  'grace-jesus-1': 'Mary and Joseph came to Bethlehem. There was no room for them at the inn.',
  'grace-jesus-2': 'That night, baby Jesus was born, and Mary laid Him in a manger. Tap the star to make it shine.',
  'grace-jesus-3': 'Later, wise men followed a star and brought Him gifts. Tap the gold, the frankincense and the myrrh.',
  'grace-jesus-4': "That is why we celebrate Christmas. Jesus is God's gift to us.",
  'grace-jesus-q': 'Where did Mary lay baby Jesus?',
  'grace-jesus-v': "For there is born to you today, in David's city, a Saviour, who is Christ the Lord.",

  'grace-bread-1': 'A big crowd came to listen to Jesus. It got late, and everybody was hungry.',
  'grace-bread-2': 'One boy had five small loaves and two fish. Tap the food to help him share it.',
  'grace-bread-3': 'Jesus thanked God for the food. Then there was enough for thousands of people!',
  'grace-bread-4': 'Everyone ate until they were full. There were even twelve baskets left over!',
  'grace-bread-q': 'What did the boy do with his food?',
  'grace-bread-v': 'It is more blessed to give than to receive.',

  'grace-storm-1': 'Jesus and His friends were crossing a lake in a boat. Jesus was asleep.',
  'grace-storm-2': 'Suddenly a big storm came! His friends were afraid. Tap Jesus to wake Him up.',
  'grace-storm-3': 'Jesus stood up and said to the sea: Peace! Be still!',
  'grace-storm-4': 'And the wind and the waves became quiet. We can talk to Jesus when we are afraid.',
  'grace-storm-q': 'What did Jesus say to the storm?',
  'grace-storm-v': 'Even the wind and the sea obey him.',
};

// The first answer of each question is the right one; the game mixes them up. Tiles are the pieces of the verse she puts in order.
export const STORIES = [
  { id: 'noah', name: 'Noah and the ark', from: 'Genesis 6 to 9', beats: 5, answers: ['As a promise', 'To dry the rain', 'For a party'], ref: 'Genesis 9:13', tiles: ['I', 'set', 'my', 'rainbow', 'in the', 'cloud.'] },
  { id: 'david', name: 'David and Goliath', from: '1 Samuel 17', beats: 4, answers: ['Five', 'Three', 'Ten'], ref: 'Psalm 56:3', tiles: ['When', 'I am afraid,', 'I will', 'put', 'my trust', 'in you.'] },
  { id: 'daniel', name: 'Daniel and the lions', from: 'Daniel 6', beats: 4, answers: ['He prayed to God', 'He slept all day', 'He fed the lions'], ref: 'Daniel 6:22', tiles: ['My God', 'has sent', 'his angel,', 'and has shut', "the lions'", 'mouths.'] },
  { id: 'jesus', name: 'Baby Jesus', from: 'Luke 2 and Matthew 2', beats: 4, answers: ['In a manger', 'In a palace', 'In a boat'], ref: 'Luke 2:11', tiles: ['For there is born', 'to you today,', "in David's city,", 'a Saviour,', 'who is', 'Christ the Lord.'] },
  { id: 'bread', name: 'Five loaves and two fish', from: 'John 6', beats: 4, answers: ['He shared it', 'He hid it', 'He sold it'], ref: 'Acts 20:35', tiles: ['It is', 'more blessed', 'to give', 'than', 'to receive.'] },
  { id: 'storm', name: 'Jesus calms the storm', from: 'Mark 4', beats: 4, answers: ['Peace! Be still!', 'Go away!', 'Good morning!'], ref: 'Mark 4:41', tiles: ['Even', 'the wind', 'and', 'the sea', 'obey', 'him.'] },
];
