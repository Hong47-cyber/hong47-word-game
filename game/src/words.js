// words.js — the word list for SERPENT SPELL, written for this game.
// Each word carries a category and a short hint shown while the player hunts
// its letters. Words are grouped by their exact length, so rounds get longer
// as the game goes on (round 1 uses 4-letter words, round 5 uses 8-letter
// words). Every word's length was checked against its group.

export const WORDS_BY_LENGTH = {
  4: [
    { word: 'BEAR', category: 'ANIMALS', hint: 'Big furry forest animal that hibernates' },
    { word: 'WOLF', category: 'ANIMALS', hint: 'Howls at the moon in a pack' },
    { word: 'CRAB', category: 'ANIMALS', hint: 'Walks sideways on the beach' },
    { word: 'FROG', category: 'ANIMALS', hint: 'Croaks and hops near ponds' },
    { word: 'DUCK', category: 'ANIMALS', hint: 'Quacks and waddles' },
    { word: 'LION', category: 'ANIMALS', hint: 'King of the savanna with a mane' },
    { word: 'GOAT', category: 'ANIMALS', hint: 'Climbs mountains and loves to butt heads' },
    { word: 'MOTH', category: 'ANIMALS', hint: 'Night flyer drawn to lamps' },
    { word: 'FISH', category: 'ANIMALS', hint: 'Swims and breathes underwater' },
    { word: 'BIRD', category: 'ANIMALS', hint: 'It sings and flies' },
    { word: 'MOON', category: 'SPACE', hint: 'It lights the night sky' },
    { word: 'MARS', category: 'SPACE', hint: 'The red planet' },
    { word: 'STAR', category: 'SPACE', hint: 'It twinkles far away' },
    { word: 'DRUM', category: 'MUSIC', hint: 'You beat it to keep the rhythm' },
    { word: 'SONG', category: 'MUSIC', hint: 'You sing it in the shower' },
    { word: 'RAIN', category: 'NATURE', hint: 'It falls from clouds' },
    { word: 'WIND', category: 'NATURE', hint: 'You feel it but never see it' },
    { word: 'LEAF', category: 'NATURE', hint: 'It flutters down from a tree' },
    { word: 'ROCK', category: 'NATURE', hint: 'Hard as stone — it is stone' },
    { word: 'CAKE', category: 'FOOD', hint: 'Birthday treat with candles' },
    { word: 'GOLF', category: 'SPORT', hint: 'Clubs, a small ball and eighteen holes' },
    { word: 'BALL', category: 'SPORT', hint: 'Kick it, throw it, catch it' },
    { word: 'FIRE', category: 'NATURE', hint: 'Hot, bright, and crackling' },
    { word: 'SNOW', category: 'NATURE', hint: 'White flakes in winter' },
    { word: 'BOOK', category: 'EVERYDAY', hint: 'Pages full of a story' },
  ],
  5: [
    { word: 'TIGER', category: 'ANIMALS', hint: 'Orange striped hunter of the jungle' },
    { word: 'ZEBRA', category: 'ANIMALS', hint: 'Horse in black-and-white stripes' },
    { word: 'PANDA', category: 'ANIMALS', hint: 'Bamboo-munching bear from China' },
    { word: 'KOALA', category: 'ANIMALS', hint: 'Sleepy eucalyptus climber' },
    { word: 'OTTER', category: 'ANIMALS', hint: 'Playful swimmer that cracks shells' },
    { word: 'EAGLE', category: 'ANIMALS', hint: 'Sharp-eyed bird of prey' },
    { word: 'SHARK', category: 'ANIMALS', hint: 'Ocean hunter with rows of teeth' },
    { word: 'HORSE', category: 'ANIMALS', hint: 'Gallops, neighs, loves carrots' },
    { word: 'SNAKE', category: 'ANIMALS', hint: 'Slithers and flicks its tongue' },
    { word: 'MOUSE', category: 'ANIMALS', hint: 'Tiny squeaker that loves cheese' },
    { word: 'VENUS', category: 'SPACE', hint: 'Hottest planet, morning star' },
    { word: 'COMET', category: 'SPACE', hint: 'Icy traveller with a bright tail' },
    { word: 'PIANO', category: 'MUSIC', hint: '88 keys, played with fingers' },
    { word: 'FLUTE', category: 'MUSIC', hint: 'Silver wind instrument you blow across' },
    { word: 'BANJO', category: 'MUSIC', hint: 'Twanging strings from the porch' },
    { word: 'TEMPO', category: 'MUSIC', hint: 'How fast the music moves' },
    { word: 'RIVER', category: 'NATURE', hint: 'Water that flows to the sea' },
    { word: 'OCEAN', category: 'NATURE', hint: 'Vast salty water, home of whales' },
    { word: 'PIZZA', category: 'FOOD', hint: 'Cheesy slices from Italy' },
    { word: 'PASTA', category: 'FOOD', hint: 'Noodles with sauce' },
    { word: 'APPLE', category: 'FOOD', hint: 'Keeps the doctor away, so they say' },
    { word: 'BREAD', category: 'FOOD', hint: 'Baked from flour, best warm' },
    { word: 'RUGBY', category: 'SPORT', hint: 'Tough game with an oval ball' },
  ],
  6: [
    { word: 'MONKEY', category: 'ANIMALS', hint: 'Swinging through the trees' },
    { word: 'RABBIT', category: 'ANIMALS', hint: 'Hops and twitches its nose' },
    { word: 'TURTLE', category: 'ANIMALS', hint: 'Slow and steady, carries its home' },
    { word: 'JAGUAR', category: 'ANIMALS', hint: 'Spotted jungle cat, fast and silent' },
    { word: 'COYOTE', category: 'ANIMALS', hint: 'Clever desert dog of the wild west' },
    { word: 'BADGER', category: 'ANIMALS', hint: 'Striped digger of the night' },
    { word: 'SATURN', category: 'SPACE', hint: 'Planet wearing a ring' },
    { word: 'GALAXY', category: 'SPACE', hint: 'A huge swirl of stars' },
    { word: 'PLANET', category: 'SPACE', hint: 'Earth is one of these' },
    { word: 'ROCKET', category: 'SPACE', hint: 'Blasts off to the stars' },
    { word: 'COSMOS', category: 'SPACE', hint: 'Another name for the whole universe' },
    { word: 'NEBULA', category: 'SPACE', hint: 'A glowing cloud where stars are born' },
    { word: 'METEOR', category: 'SPACE', hint: 'A shooting star burning up' },
    { word: 'GUITAR', category: 'MUSIC', hint: 'Six strings you strum' },
    { word: 'VIOLIN', category: 'MUSIC', hint: 'Played with a bow under the chin' },
    { word: 'MELODY', category: 'MUSIC', hint: 'The tune you hum' },
    { word: 'RHYTHM', category: 'MUSIC', hint: 'The beat you tap your foot to' },
    { word: 'CHORUS', category: 'MUSIC', hint: 'The part of the song everyone sings' },
    { word: 'FOREST', category: 'NATURE', hint: 'A crowd of trees' },
    { word: 'VALLEY', category: 'NATURE', hint: 'Low land between hills' },
    { word: 'MEADOW', category: 'NATURE', hint: 'Grassy field full of wildflowers' },
    { word: 'FLOWER', category: 'NATURE', hint: 'It blooms and smells sweet' },
    { word: 'SUNSET', category: 'NATURE', hint: 'The sky turns orange at dusk' },
    { word: 'DESERT', category: 'NATURE', hint: 'Dry sand as far as you can see' },
    { word: 'GARDEN', category: 'NATURE', hint: 'Where flowers and vegetables grow' },
    { word: 'BANANA', category: 'FOOD', hint: 'Yellow fruit monkeys love' },
    { word: 'CARROT', category: 'FOOD', hint: 'Orange root rabbits nibble' },
    { word: 'POTATO', category: 'FOOD', hint: 'Mashed, fried or baked' },
    { word: 'TOMATO', category: 'FOOD', hint: 'Red fruit often mistaken for a veggie' },
    { word: 'GRAPES', category: 'FOOD', hint: 'They grow in bunches on vines' },
    { word: 'ORANGE', category: 'FOOD', hint: 'Citrus fruit and a colour' },
    { word: 'BURGER', category: 'FOOD', hint: 'Patty in a bun with all the extras' },
    { word: 'SALMON', category: 'FOOD', hint: 'Pink fish that swims upstream' },
    { word: 'COOKIE', category: 'FOOD', hint: 'Sweet baked treat, best with milk' },
    { word: 'MUFFIN', category: 'FOOD', hint: 'Little cake baked in a cup' },
    { word: 'CHEESE', category: 'FOOD', hint: 'Aged milk, full of holes sometimes' },
    { word: 'SOCCER', category: 'SPORT', hint: 'The beautiful game, played with feet' },
    { word: 'TENNIS', category: 'SPORT', hint: 'Rackets, a net and love-all' },
    { word: 'BOXING', category: 'SPORT', hint: 'Gloves on, twelve rounds' },
    { word: 'SKIING', category: 'SPORT', hint: 'Down the snowy slopes' },
    { word: 'SPRINT', category: 'SPORT', hint: 'A hundred metres, flat out' },
    { word: 'HOCKEY', category: 'SPORT', hint: 'Sticks, a puck and a frozen rink' },
  ],
  7: [
    { word: 'GIRAFFE', category: 'ANIMALS', hint: 'The tallest animal, with a very long neck' },
    { word: 'DOLPHIN', category: 'ANIMALS', hint: 'Clever ocean mammal that clicks and leaps' },
    { word: 'PENGUIN', category: 'ANIMALS', hint: 'Flightless bird in a tuxedo' },
    { word: 'BUFFALO', category: 'ANIMALS', hint: 'Massive horned grazer of the plains' },
    { word: 'LEOPARD', category: 'ANIMALS', hint: 'Spotted climber of African trees' },
    { word: 'OCTOPUS', category: 'ANIMALS', hint: 'Eight arms and three hearts' },
    { word: 'HARMONY', category: 'MUSIC', hint: 'Notes that sound sweet together' },
    { word: 'TRUMPET', category: 'MUSIC', hint: 'Brass horn with three valves' },
    { word: 'RAINBOW', category: 'NATURE', hint: 'Colours arched after the rain' },
    { word: 'VOLCANO', category: 'NATURE', hint: 'A mountain that can erupt' },
    { word: 'PANCAKE', category: 'FOOD', hint: 'Flat, fluffy, drowned in syrup' },
    { word: 'CRICKET', category: 'SPORT', hint: 'Bat, ball, wickets and long days' },
    { word: 'SURFING', category: 'SPORT', hint: 'Riding waves on a board' },
  ],
  8: [
    { word: 'ELEPHANT', category: 'ANIMALS', hint: 'The biggest land animal, with a trunk' },
    { word: 'KANGAROO', category: 'ANIMALS', hint: 'Australian hopper with a pouch' },
    { word: 'HEDGEHOG', category: 'ANIMALS', hint: 'Prickly little garden visitor' },
    { word: 'MOUNTAIN', category: 'NATURE', hint: 'The highest point around, hard to climb' },
    { word: 'BASEBALL', category: 'SPORT', hint: 'Nine innings, bats and home runs' },
    { word: 'MARATHON', category: 'SPORT', hint: 'A 42-kilometre run' },
  ],
};

/** Length of the word for each of the 5 rounds: words grow as the game goes on. */
export const ROUND_LENGTHS = [4, 5, 6, 7, 8];

/** Pick `count` different words, one of each round length, in random order. */
export function pickWords(random = Math.random) {
  return ROUND_LENGTHS.map((length) => {
    const pool = WORDS_BY_LENGTH[length];
    return pool[Math.floor(random() * pool.length)];
  });
}

/** A random uppercase letter, avoiding the given one when possible. */
export function randomLetter(except = '', random = Math.random) {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let letter = letters[Math.floor(random() * 26)];
  if (letter === except) letter = letters[(letters.indexOf(letter) + 7) % 26];
  return letter;
}
