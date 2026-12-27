(function () {
  'use strict';

  var SolarSystem = (window.SolarSystem = window.SolarSystem || {});

  SolarSystem.BODIES = [
    {
      id: 'sun',
      name: 'The Sun',
      shortName: 'Sun',
      tagline: 'Our Bright Glowing Star',
      type: 'Star',
      color: '#ffba26',
      accentColor: '#ff6f1f',
      glowColor: 'rgba(255, 186, 38, 0.55)',
      orbitRadius: 0,
      orbitSpeed: 0,
      radius: 46,
      lineupSize: 108,
      startAngle: 0,
      spinSpeed: 0.25,
      axialTilt: 0.08,
      orbitInclination: 0,
      soundFreq: 261.63, // C4
      about:
        'The Sun is a giant, glowing ball of hot gas right in the middle of our solar system. It gives Earth warm sunlight so plants can grow and keeps us cozy every day!',
      funFacts: [
        'Over one million Earths could fit inside the Sun! It is super duper huge.',
        'Sunlight travels so fast that it takes only about 8 minutes to reach Earth.',
        'The Sun is actually a star, just like the ones you see at night—only much closer to us!',
        'The Sun is so heavy that its gravity holds all eight planets in our solar system together like a cosmic magnet.',
        'The Sun is about 4.6 billion years old—way older than any dinosaur!',
        'Sometimes dark patches called sunspots appear on the Sun where it is a little bit cooler than the bright parts.',
        'The Sun makes its own giant light by turning hydrogen gas into helium gas deep inside its center.',
        'Even on a cloudy or snowy day, the Sun is still shining bright high above the clouds!'
      ],
      stats: [
        { icon: '⭐', label: 'What Is It?', value: 'A Yellow Star' },
        { icon: '🔥', label: 'How Hot?', value: 'Super Hot!' },
        { icon: '🌍', label: 'Size', value: '109x Wider Than Earth' },
        { icon: '✨', label: 'Superpower', value: 'Light & Warmth' }
      ],
      quizClue:
        'I am a giant glowing star in the middle of the solar system, and I give Earth warm sunlight. Who am I?'
    },
    {
      id: 'mercury',
      name: 'Mercury',
      shortName: 'Mercury',
      tagline: 'The Speedy Little Planet',
      type: 'Rocky Planet',
      color: '#b8b1a7',
      accentColor: '#7f7870',
      glowColor: 'rgba(184, 177, 167, 0.45)',
      orbitRadius: 84,
      orbitSpeed: 0.52,
      radius: 13,
      lineupSize: 44,
      startAngle: 0.7,
      spinSpeed: 0.35,
      axialTilt: 0.03,
      orbitInclination: 0.12,
      soundFreq: 293.66, // D4
      about:
        'Mercury is the closest planet to the Sun and the smallest planet in our solar system. It zooms around the Sun super fast and is covered in rocky craters like our Moon.',
      funFacts: [
        'A year on Mercury is only 88 Earth days! That means you would have way more birthdays there.',
        'Mercury gets super hot in the daytime and freezing cold at night because it has no thick air blanket.',
        'Even though Mercury is closest to the Sun, Venus is actually the hottest planet!',
        'Mercury is only a tiny bit bigger than Earth’s Moon!',
        'Because Mercury has almost no air, the sky looks pitch black even in the middle of a sunny day.',
        'Mercury has giant wrinkles and cliffs on its ground that formed when its insides cooled and shrank.',
        'If you stood on Mercury, the Sun would look about three times bigger in the sky than it does from Earth!',
        'Scientists found hidden ice inside super deep, shadowy craters near Mercury’s north and south poles.'
      ],
      stats: [
        { icon: '📏', label: 'Size', value: 'Smallest Planet' },
        { icon: '🏎️', label: 'Orbit Speed', value: 'Fastest Runner' },
        { icon: '🌡️', label: 'Weather', value: 'Hot Days, Cold Nights' },
        { icon: '🌙', label: 'Moons', value: '0 Moons' }
      ],
      quizClue:
        'I am the smallest planet and the closest one to the Sun. I zoom around really fast! Who am I?'
    },
    {
      id: 'venus',
      name: 'Venus',
      shortName: 'Venus',
      tagline: 'The Bright Cloudy Planet',
      type: 'Rocky Planet',
      color: '#f2c16b',
      accentColor: '#d98c3f',
      glowColor: 'rgba(242, 193, 107, 0.5)',
      orbitRadius: 122,
      orbitSpeed: 0.38,
      radius: 19,
      lineupSize: 58,
      startAngle: 2.35,
      spinSpeed: -0.22,
      axialTilt: 0.05,
      orbitInclination: 0.06,
      soundFreq: 329.63, // E4
      about:
        'Venus is almost the same size as Earth, and it is wrapped in thick, golden clouds. Those clouds trap heat like a cozy blanket, making Venus the hottest planet of all.',
      funFacts: [
        'Venus spins backward compared to most planets! On Venus, the Sun rises in the west.',
        'Venus shines so brightly in our sky that it looks like a super bright star right after sunset.',
        'A single day on Venus is longer than a whole year on Venus!',
        'Venus is hotter than a kitchen oven—hot enough to melt lead!',
        'Scientists think Venus has more volcanoes than any other planet in our solar system.',
        'Because Venus is almost the exact same size as Earth, people sometimes call it Earth’s twin sister.',
        'The thick clouds on Venus are super heavy and push down on the ground like being deep under the ocean.',
        'Spacecraft that land on Venus can only stay working for a short time because it is so hot and squishy there!'
      ],
      stats: [
        { icon: '🔥', label: 'Weather', value: 'Hottest Planet' },
        { icon: '☁️', label: 'Skies', value: 'Thick Golden Clouds' },
        { icon: '🔄', label: 'Spin', value: 'Spins Backward!' },
        { icon: '🌙', label: 'Moons', value: '0 Moons' }
      ],
      quizClue:
        'I am covered in thick golden clouds, I am the hottest planet, and I spin backward! Who am I?'
    },
    {
      id: 'earth',
      name: 'Earth',
      shortName: 'Earth',
      tagline: 'Our Wonderful Home Planet',
      type: 'Rocky Planet',
      color: '#3498f5',
      accentColor: '#48c774',
      glowColor: 'rgba(52, 152, 245, 0.55)',
      orbitRadius: 170,
      orbitSpeed: 0.28,
      radius: 21,
      lineupSize: 64,
      startAngle: 4.1,
      spinSpeed: 0.9,
      axialTilt: 0.41,
      orbitInclination: 0.03,
      soundFreq: 392.0, // G4
      about:
        'Earth is our home! It has sparkling blue oceans, green forests, fluffy white clouds, and fresh air for people, animals, and plants to live and breathe.',
      funFacts: [
        'Earth is the only planet we know about where plants, animals, and kids live!',
        'More than two-thirds of Earth is covered in blue water. From space, it looks like a bright blue marble.',
        'Earth spins all the way around once every 24 hours, which gives us daytime and bedtime.',
        'Earth is tilted just a little bit, and that tilt gives us all four seasons: spring, summer, fall, and winter!',
        'Earth has an invisible magnetic shield that protects us from harmful tiny particles blowing from the Sun.',
        'Earth’s air blanket keeps us warm at night, gives us clouds and rain, and lets us breathe.',
        'Earth takes 365 days—one full year—to travel all the way around the Sun.',
        'Even when you sit super still, Earth is zooming through space around the Sun really, really fast!'
      ],
      stats: [
        { icon: '🏠', label: 'Special Name', value: 'Our Home Planet' },
        { icon: '🌊', label: 'Surface', value: 'Oceans & Green Land' },
        { icon: '⏰', label: 'One Day', value: '24 Hours' },
        { icon: '🌙', label: 'Moons', value: '1 Moon' }
      ],
      quizClue:
        'I have sparkling blue oceans, green land, fluffy white clouds, and I am your home planet! Who am I?'
    },
    {
      id: 'moon',
      name: 'The Moon',
      shortName: 'Moon',
      tagline: "Earth's Friendly Night Neighbor",
      type: "Earth's Moon",
      color: '#e6e8f0',
      accentColor: '#a6adc2',
      glowColor: 'rgba(230, 232, 240, 0.5)',
      orbitRadius: 34, // Orbits around Earth
      orbitParent: 'earth',
      orbitSpeed: 1.4,
      radius: 9,
      lineupSize: 36,
      startAngle: 0.8,
      spinSpeed: 0.3,
      axialTilt: 0.12,
      orbitInclination: 0.18,
      soundFreq: 440.0, // A4
      about:
        'The Moon is Earth’s closest space neighbor and travels in a circle around our planet. It doesn’t make its own light—it glows softly by reflecting sunlight like a big mirror!',
      funFacts: [
        'The Moon changes shape in our sky every night, from a thin banana crescent to a bright round circle.',
        'Astronauts have walked on the Moon and left footprints there that can stay for millions of years because there is no wind.',
        'Gravity is weaker on the Moon, so you could jump much higher there than on Earth!',
        'The Moon’s gravity gently pulls on Earth’s oceans, which makes ocean waves go in and out as tides.',
        'We always see the same side of the Moon from Earth because it spins at the exact same speed it orbits us.',
        'Dark spots on the Moon look a little like a face—some people call it the Man in the Moon!',
        'You could fit about 50 Moons inside Earth.',
        'There is no air on the Moon, so there is no sound, no weather, and no flying birds up there!'
      ],
      stats: [
        { icon: '🌎', label: 'Orbits', value: 'Around Earth' },
        { icon: '👨‍🚀', label: 'Visitors', value: '12 Astronauts Walked' },
        { icon: '🦘', label: 'Jumping', value: 'Super High Hops!' },
        { icon: '🕳️', label: 'Surface', value: 'Dust & Craters' }
      ],
      quizClue:
        'I travel around Earth and shine softly in the night sky by reflecting sunlight. Astronauts have walked on me! Who am I?'
    },
    {
      id: 'mars',
      name: 'Mars',
      shortName: 'Mars',
      tagline: 'The Rusty Red Planet',
      type: 'Rocky Planet',
      color: '#e86842',
      accentColor: '#b33f24',
      glowColor: 'rgba(232, 104, 66, 0.5)',
      orbitRadius: 224,
      orbitSpeed: 0.21,
      radius: 17,
      lineupSize: 52,
      startAngle: 5.4,
      spinSpeed: 0.85,
      axialTilt: 0.44,
      orbitInclination: 0.05,
      soundFreq: 523.25, // C5
      about:
        'Mars is called the Red Planet because its dirt is rusty red, just like an old bicycle left in the rain. It is chilly and dusty, and friendly robot rovers drive around taking pictures!',
      funFacts: [
        'Mars has the tallest volcano in the solar system! Olympus Mons is about three times taller than Mount Everest.',
        'Mars has real robot explorers called rovers that roll around studying rocks and soil.',
        'Mars has two tiny, bumpy moons named Phobos and Deimos that look a bit like potatoes!',
        'A little flying helicopter named Ingenuity became the first aircraft to fly on another planet—right on Mars!',
        'Sunsets on Mars look cool and blue instead of orange and pink like they do on Earth.',
        'Mars has giant dust storms that can sometimes swirl around the whole planet for weeks.',
        'Mars is about half the size of Earth, so a whole year there is almost twice as long as ours.',
        'Scientists think Mars used to have flowing rivers and lakes a very, very long time ago!'
      ],
      stats: [
        { icon: '🔴', label: 'Nickname', value: 'The Red Planet' },
        { icon: '🌋', label: 'Big Surprise', value: 'Tallest Volcano' },
        { icon: '🤖', label: 'Explorers', value: 'Robot Rovers' },
        { icon: '🌙', label: 'Moons', value: '2 Tiny Moons' }
      ],
      quizClue:
        'People call me the Red Planet because of my rusty dirt. Friendly robot rovers roll around exploring me! Who am I?'
    },
    {
      id: 'jupiter',
      name: 'Jupiter',
      shortName: 'Jupiter',
      tagline: 'The Giant Striped Planet',
      type: 'Gas Giant',
      color: '#e6a56e',
      accentColor: '#b85c38',
      glowColor: 'rgba(230, 165, 110, 0.48)',
      orbitRadius: 282,
      orbitSpeed: 0.14,
      radius: 34,
      lineupSize: 96,
      startAngle: 1.55,
      spinSpeed: 1.65,
      axialTilt: 0.06,
      orbitInclination: 0.04,
      soundFreq: 587.33, // D5
      about:
        'Jupiter is the biggest planet in our whole solar system! It is a gas giant made of swirling, colorful clouds with no solid ground to stand on.',
      funFacts: [
        'Jupiter has a famous Great Red Spot, which is a giant swirling storm bigger than all of Earth!',
        'Even though Jupiter is super huge, it spins faster than any other planet. One day is less than 10 hours long!',
        'You could fit over 1,300 Earths inside Jupiter!',
        'Jupiter’s biggest moon, Ganymede, is actually larger than the whole planet Mercury!',
        'Because Jupiter is made mostly of gas, a spaceship couldn’t land on it like on a rocky planet.',
        'Jupiter has giant, super-bright electric lightning bolts up inside its swirling clouds.',
        'Jupiter has faint, dusty rings too—they are just much harder to see than Saturn’s shiny ones!',
        'Jupiter’s icy moon Europa may have a giant hidden ocean underneath its frozen shell.'
      ],
      stats: [
        { icon: '👑', label: 'Size', value: 'Biggest Planet' },
        { icon: '🌀', label: 'Famous Spot', value: 'Great Red Storm' },
        { icon: '⚡', label: 'One Day', value: 'Only ~10 Hours' },
        { icon: '🌙', label: 'Moons', value: '95+ Moons!' }
      ],
      quizClue:
        'I am the biggest planet of all, with colorful stripes and a giant storm called the Great Red Spot! Who am I?'
    },
    {
      id: 'saturn',
      name: 'Saturn',
      shortName: 'Saturn',
      tagline: 'The Jewel With Shiny Rings',
      type: 'Gas Giant',
      color: '#f0d592',
      accentColor: '#c9a65d',
      glowColor: 'rgba(240, 213, 146, 0.5)',
      orbitRadius: 348,
      orbitSpeed: 0.105,
      radius: 29,
      lineupSize: 88,
      startAngle: 3.35,
      spinSpeed: 1.45,
      axialTilt: 0.47,
      orbitInclination: 0.07,
      soundFreq: 659.25, // E5
      about:
        'Saturn is a gorgeous golden gas giant famous for its big, sparkling rings. Those rings aren’t solid—they are made of billions of floating chunks of ice and rock!',
      funFacts: [
        'Saturn is so light and fluffy for a planet that if you had a giant bathtub, it would float on water!',
        'Saturn’s rings stretch way out into space, yet in some places they are thinner than a tall building.',
        'Saturn has the most moons of any planet, including a giant moon named Titan with orange clouds.',
        'Scientists spotted a giant storm shaped like a six-sided hexagon spinning right at Saturn’s north pole!',
        'You can actually see Saturn’s rings from Earth with a small backyard telescope!',
        'Saturn spins super fast too—one day there is only about 10 and a half hours long.',
        'Saturn’s icy moon Enceladus shoots giant sparkly geysers of water straight out into space!',
        'One trip around the Sun takes Saturn more than 29 Earth years.'
      ],
      stats: [
        { icon: '💍', label: 'Famous For', value: 'Giant Icy Rings' },
        { icon: '🛁', label: 'Fun Fact', value: 'Would Float in Water' },
        { icon: '☁️', label: 'Made Of', value: 'Swirling Gases' },
        { icon: '🌙', label: 'Moons', value: '140+ Moons!' }
      ],
      quizClue:
        'I have big shiny rings made of ice and rock, and I am so light I could float in a giant bathtub! Who am I?'
    },
    {
      id: 'uranus',
      name: 'Uranus',
      shortName: 'Uranus',
      tagline: 'The Sideways Ice Giant',
      type: 'Ice Giant',
      color: '#7be3f0',
      accentColor: '#3cb3c9',
      glowColor: 'rgba(123, 227, 240, 0.5)',
      orbitRadius: 412,
      orbitSpeed: 0.075,
      radius: 22,
      lineupSize: 70,
      startAngle: 5.9,
      spinSpeed: 1.05,
      axialTilt: 1.68,
      orbitInclination: 0.05,
      soundFreq: 783.99, // G5
      about:
        'Uranus is a chilly, pale blue-green ice giant that lives far from the Sun. Unlike the other planets, Uranus is tipped all the way onto its side!',
      funFacts: [
        'Because Uranus rolls around on its side, it looks like a giant icy bowling ball zooming around the Sun!',
        'Uranus gets its pretty aqua-blue color from a special gas called methane in its clouds.',
        'Just like Saturn, Uranus also has rings—13 faint, skinny ones!',
        'Uranus is the coldest planet in our whole solar system—even colder than Neptune!',
        'Many of Uranus’s moons are named after fun story characters from famous plays and poems.',
        'Uranus takes 84 Earth years to make just one trip around the Sun.',
        'Because it lies on its side, each pole on Uranus gets about 42 years of sunshine and then 42 years of nighttime!',
        'Uranus was the very first planet ever discovered using a telescope.'
      ],
      stats: [
        { icon: '🤸', label: 'Silly Tilt', value: 'Rolls on Its Side' },
        { icon: '🧊', label: 'Type', value: 'Chilly Ice Giant' },
        { icon: '💎', label: 'Color', value: 'Pale Blue-Green' },
        { icon: '🌙', label: 'Moons', value: '28 Moons' }
      ],
      quizClue:
        'I am a pale blue-green ice giant who tilts all the way over and rolls around the Sun on my side! Who am I?'
    },
    {
      id: 'neptune',
      name: 'Neptune',
      shortName: 'Neptune',
      tagline: 'The Deep Blue Windy Planet',
      type: 'Ice Giant',
      color: '#3f76ff',
      accentColor: '#1f3fa8',
      glowColor: 'rgba(63, 118, 255, 0.55)',
      orbitRadius: 468,
      orbitSpeed: 0.055,
      radius: 21,
      lineupSize: 68,
      startAngle: 2.8,
      spinSpeed: 1.1,
      axialTilt: 0.49,
      orbitInclination: 0.08,
      soundFreq: 880.0, // A5
      about:
        'Neptune is the farthest big planet from the Sun, and it is a rich, deep ocean blue. It is super cold, dark, and home to the fastest, wildest winds in the solar system!',
      funFacts: [
        'Winds on Neptune zoom faster than a supersonic jet airplane!',
        'Neptune takes 165 Earth years to make just one trip around the Sun.',
        'Neptune was discovered using clever math before anyone even spotted it through a telescope!',
        'Neptune is the only major planet you can never see with just your eyes—you always need a telescope!',
        'Only one spacecraft, Voyager 2, has ever flown past Neptune to take up-close pictures.',
        'Neptune’s biggest moon, Triton, zooms backward around Neptune and has icy volcanoes!',
        'Scientists think it might actually rain tiny sparkly diamonds deep down inside Neptune’s clouds!',
        'Neptune is named after the Roman god of the sea because of its gorgeous deep blue color.'
      ],
      stats: [
        { icon: '💨', label: 'Weather', value: 'Windiest Planet' },
        { icon: '🔭', label: 'Distance', value: 'Farthest Planet' },
        { icon: '💙', label: 'Color', value: 'Deep Ocean Blue' },
        { icon: '🌙', label: 'Moons', value: '16 Moons' }
      ],
      quizClue:
        'I am a deep ocean-blue ice giant, the farthest big planet from the Sun, and I have the fastest winds! Who am I?'
    }
  ];

  /**
   * Returns crisp, kid-friendly inline SVG inner markup centered at (0, 0)
   * with approximate body radius `r` so it can be reused inside the orbit map
   * OR wrapped in a standalone `<svg>` by `renderBodySVG`.
   */
  SolarSystem.getBodyArtMarkup = function (id, r) {
    var s = r / 50; // base drawings use radius ~50
    var uid = id + '_' + Math.round(r * 10);

    switch (id) {
      case 'sun':
        return (
          '<defs>' +
          '<radialGradient id="sunGlow_' + uid + '" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0%" stop-color="#fff7b2"/>' +
          '<stop offset="45%" stop-color="#ffd038"/>' +
          '<stop offset="80%" stop-color="#ff851b"/>' +
          '<stop offset="100%" stop-color="#ff5a00" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="sunCore_' + uid + '" cx="38%" cy="35%" r="65%">' +
          '<stop offset="0%" stop-color="#fffbe0"/>' +
          '<stop offset="45%" stop-color="#ffd43b"/>' +
          '<stop offset="88%" stop-color="#ff922b"/>' +
          '<stop offset="100%" stop-color="#e8590c"/>' +
          '</radialGradient>' +
          '</defs>' +
          '<g transform="scale(' + s.toFixed(4) + ')">' +
          '<circle r="76" fill="url(#sunGlow_' + uid + ')"/>' +
          '<g fill="#ffd43b" opacity="0.9">' +
          '<polygon points="0,-64 -7,-50 7,-50"/>' +
          '<polygon points="0,64 -7,50 7,50"/>' +
          '<polygon points="-64,0 -50,-7 -50,7"/>' +
          '<polygon points="64,0 50,-7 50,7"/>' +
          '<polygon points="-45,-45 -32,-40 -40,-32"/>' +
          '<polygon points="45,-45 32,-40 40,-32"/>' +
          '<polygon points="-45,45 -32,40 -40,32"/>' +
          '<polygon points="45,45 32,40 40,32"/>' +
          '</g>' +
          '<circle r="48" fill="url(#sunCore_' + uid + ')"/>' +
          '<circle cx="-16" cy="-14" r="7" fill="#fff9db" opacity="0.55"/>' +
          '<circle cx="14" cy="18" r="9" fill="#f76707" opacity="0.28"/>' +
          '<circle cx="20" cy="-12" r="5" fill="#fff3bf" opacity="0.4"/>' +
          '</g>'
        );

      case 'mercury':
        return (
          '<defs>' +
          '<radialGradient id="merc_' + uid + '" cx="35%" cy="32%" r="68%">' +
          '<stop offset="0%" stop-color="#dcd6cd"/>' +
          '<stop offset="65%" stop-color="#a8a095"/>' +
          '<stop offset="100%" stop-color="#6a635b"/>' +
          '</radialGradient>' +
          '</defs>' +
          '<g transform="scale(' + s.toFixed(4) + ')">' +
          '<circle r="48" fill="url(#merc_' + uid + ')"/>' +
          '<circle cx="-16" cy="-12" r="9" fill="#827a71" opacity="0.65"/>' +
          '<circle cx="-18" cy="-14" r="6" fill="#9a9288" opacity="0.5"/>' +
          '<circle cx="16" cy="14" r="11" fill="#777068" opacity="0.6"/>' +
          '<circle cx="14" cy="12" r="7" fill="#918980" opacity="0.5"/>' +
          '<circle cx="14" cy="-22" r="6" fill="#7c756c" opacity="0.55"/>' +
          '<circle cx="-12" cy="24" r="7" fill="#736c64" opacity="0.55"/>' +
          '<circle cx="2" cy="2" r="4.5" fill="#7c756c" opacity="0.5"/>' +
          '</g>'
        );

      case 'venus':
        return (
          '<defs>' +
          '<radialGradient id="ven_' + uid + '" cx="34%" cy="30%" r="72%">' +
          '<stop offset="0%" stop-color="#fff0c2"/>' +
          '<stop offset="55%" stop-color="#f2ba61"/>' +
          '<stop offset="100%" stop-color="#b86b28"/>' +
          '</radialGradient>' +
          '<clipPath id="venClip_' + uid + '"><circle r="48"/></clipPath>' +
          '</defs>' +
          '<g transform="scale(' + s.toFixed(4) + ')">' +
          '<circle r="48" fill="url(#ven_' + uid + ')"/>' +
          '<g clip-path="url(#venClip_' + uid + ')" opacity="0.55">' +
          '<path d="M-56,-18 Q-12,-30 22,-12 T60,-20" stroke="#fff3cf" stroke-width="11" fill="none" stroke-linecap="round"/>' +
          '<path d="M-58,8 Q-8,-6 26,14 T60,4" stroke="#e09446" stroke-width="12" fill="none" stroke-linecap="round"/>' +
          '<path d="M-54,28 Q-10,16 32,32 T62,24" stroke="#ffe49e" stroke-width="9" fill="none" stroke-linecap="round"/>' +
          '</g>' +
          '<circle r="48" fill="none" stroke="#fff3cf" stroke-opacity="0.3" stroke-width="2"/>' +
          '</g>'
        );

      case 'earth':
        return (
          '<defs>' +
          '<radialGradient id="ear_' + uid + '" cx="35%" cy="30%" r="72%">' +
          '<stop offset="0%" stop-color="#74d0ff"/>' +
          '<stop offset="52%" stop-color="#228be6"/>' +
          '<stop offset="100%" stop-color="#0b468c"/>' +
          '</radialGradient>' +
          '<clipPath id="earClip_' + uid + '"><circle r="48"/></clipPath>' +
          '</defs>' +
          '<g transform="scale(' + s.toFixed(4) + ')">' +
          '<circle r="48" fill="url(#ear_' + uid + ')"/>' +
          '<g clip-path="url(#earClip_' + uid + ')">' +
          '<path d="M-36,-22 C-24,-34 -6,-30 -4,-16 C-2,-2 -14,6 -20,18 C-26,30 -40,22 -42,8 C-44,-4 -42,-16 -36,-22 Z" fill="#40c057"/>' +
          '<path d="M-8,-6 C4,-8 12,2 8,16 C4,30 -6,36 -12,26 C-18,16 -14,0 -8,-6 Z" fill="#37b24d"/>' +
          '<path d="M16,-30 C32,-32 46,-18 42,-2 C38,10 26,8 18,-2 C12,-10 8,-28 16,-30 Z" fill="#51cf66"/>' +
          '<path d="M20,16 C32,12 42,24 34,34 C24,42 14,28 20,16 Z" fill="#40c057"/>' +
          '<ellipse cx="-14" cy="-26" rx="18" ry="5.5" fill="#ffffff" opacity="0.72"/>' +
          '<ellipse cx="22" cy="-6" rx="15" ry="5" fill="#ffffff" opacity="0.65"/>' +
          '<ellipse cx="-4" cy="24" rx="16" ry="4.5" fill="#ffffff" opacity="0.6"/>' +
          '</g>' +
          '<circle r="48" fill="none" stroke="#a5d8ff" stroke-opacity="0.4" stroke-width="2.5"/>' +
          '</g>'
        );

      case 'moon':
        return (
          '<defs>' +
          '<radialGradient id="moon_' + uid + '" cx="35%" cy="32%" r="70%">' +
          '<stop offset="0%" stop-color="#f8f9fc"/>' +
          '<stop offset="65%" stop-color="#ced4e2"/>' +
          '<stop offset="100%" stop-color="#8b94ab"/>' +
          '</radialGradient>' +
          '</defs>' +
          '<g transform="scale(' + s.toFixed(4) + ')">' +
          '<circle r="48" fill="url(#moon_' + uid + ')"/>' +
          '<circle cx="-18" cy="-14" r="10" fill="#a2abc0" opacity="0.65"/>' +
          '<circle cx="16" cy="-18" r="7" fill="#a8b1c4" opacity="0.55"/>' +
          '<circle cx="18" cy="14" r="12" fill="#98a2b8" opacity="0.6"/>' +
          '<circle cx="-10" cy="22" r="8" fill="#a0a9bd" opacity="0.55"/>' +
          '<circle cx="0" cy="-2" r="5" fill="#b4bcd0" opacity="0.55"/>' +
          '</g>'
        );

      case 'mars':
        return (
          '<defs>' +
          '<radialGradient id="mar_' + uid + '" cx="34%" cy="30%" r="72%">' +
          '<stop offset="0%" stop-color="#ff9975"/>' +
          '<stop offset="55%" stop-color="#e85d38"/>' +
          '<stop offset="100%" stop-color="#8f2914"/>' +
          '</radialGradient>' +
          '<clipPath id="marClip_' + uid + '"><circle r="48"/></clipPath>' +
          '</defs>' +
          '<g transform="scale(' + s.toFixed(4) + ')">' +
          '<circle r="48" fill="url(#mar_' + uid + ')"/>' +
          '<g clip-path="url(#marClip_' + uid + ')">' +
          '<ellipse cx="0" cy="-43" rx="22" ry="9" fill="#ffe8de" opacity="0.88"/>' +
          '<path d="M-40,10 Q-16,-6 12,12 T52,4 L52,32 L-40,32 Z" fill="#b83c1f" opacity="0.42"/>' +
          '<circle cx="-18" cy="-10" r="8" fill="#a63218" opacity="0.45"/>' +
          '<circle cx="18" cy="-14" r="6" fill="#c94b2a" opacity="0.48"/>' +
          '<circle cx="14" cy="20" r="9" fill="#962d16" opacity="0.4"/>' +
          '</g>' +
          '</g>'
        );

      case 'jupiter':
        return (
          '<defs>' +
          '<radialGradient id="jup_' + uid + '" cx="34%" cy="30%" r="72%">' +
          '<stop offset="0%" stop-color="#ffe5c4"/>' +
          '<stop offset="65%" stop-color="#d9935d"/>' +
          '<stop offset="100%" stop-color="#8f4d28"/>' +
          '</radialGradient>' +
          '<clipPath id="jupClip_' + uid + '"><circle r="48"/></clipPath>' +
          '</defs>' +
          '<g transform="scale(' + s.toFixed(4) + ')">' +
          '<circle r="48" fill="url(#jup_' + uid + ')"/>' +
          '<g clip-path="url(#jupClip_' + uid + ')">' +
          '<rect x="-52" y="-38" width="104" height="10" fill="#c27a48" opacity="0.72"/>' +
          '<rect x="-52" y="-24" width="104" height="11" fill="#f7dec0" opacity="0.72"/>' +
          '<rect x="-52" y="-9" width="104" height="12" fill="#b85d35" opacity="0.7"/>' +
          '<rect x="-52" y="6" width="104" height="11" fill="#f5d4ad" opacity="0.7"/>' +
          '<rect x="-52" y="20" width="104" height="10" fill="#a85634" opacity="0.72"/>' +
          '<rect x="-52" y="33" width="104" height="10" fill="#d99c6c" opacity="0.72"/>' +
          '<ellipse cx="14" cy="12" rx="14" ry="8.5" fill="#d9482c" stroke="#f7b086" stroke-width="2.2"/>' +
          '<ellipse cx="14" cy="12" rx="7" ry="4" fill="#f0724a" opacity="0.8"/>' +
          '</g>' +
          '</g>'
        );

      case 'saturn':
        return (
          '<defs>' +
          '<radialGradient id="sat_' + uid + '" cx="34%" cy="30%" r="72%">' +
          '<stop offset="0%" stop-color="#fff4d1"/>' +
          '<stop offset="58%" stop-color="#ebd088"/>' +
          '<stop offset="100%" stop-color="#a8843f"/>' +
          '</radialGradient>' +
          '<clipPath id="satClip_' + uid + '"><circle r="40"/></clipPath>' +
          '</defs>' +
          '<g transform="scale(' + s.toFixed(4) + ') rotate(-18)">' +
          '<ellipse cx="0" cy="0" rx="74" ry="18" fill="none" stroke="#f2dc9b" stroke-width="11" opacity="0.62"/>' +
          '<ellipse cx="0" cy="0" rx="59" ry="14" fill="none" stroke="#c9a55c" stroke-width="6" opacity="0.58"/>' +
          '<circle r="40" fill="url(#sat_' + uid + ')"/>' +
          '<g clip-path="url(#satClip_' + uid + ')">' +
          '<rect x="-44" y="-22" width="88" height="8" fill="#d6b46b" opacity="0.55"/>' +
          '<rect x="-44" y="-8" width="88" height="10" fill="#f9ebc2" opacity="0.62"/>' +
          '<rect x="-44" y="8" width="88" height="9" fill="#c79e52" opacity="0.55"/>' +
          '<rect x="-44" y="21" width="88" height="7" fill="#e6cb85" opacity="0.55"/>' +
          '</g>' +
          '<path d="M-74,0 A74,18 0 0,0 74,0" fill="none" stroke="#fae8b4" stroke-width="11" opacity="0.88"/>' +
          '<path d="M-59,0 A59,14 0 0,0 59,0" fill="none" stroke="#c9a55c" stroke-width="5.5" opacity="0.72"/>' +
          '</g>'
        );

      case 'uranus':
        return (
          '<defs>' +
          '<radialGradient id="ura_' + uid + '" cx="35%" cy="30%" r="72%">' +
          '<stop offset="0%" stop-color="#c9fbff"/>' +
          '<stop offset="55%" stop-color="#74dceb"/>' +
          '<stop offset="100%" stop-color="#2a8fa3"/>' +
          '</radialGradient>' +
          '</defs>' +
          '<g transform="scale(' + s.toFixed(4) + ') rotate(72)">' +
          '<ellipse cx="0" cy="0" rx="64" ry="12" fill="none" stroke="#b9f6fc" stroke-width="4" opacity="0.48"/>' +
          '<circle r="44" fill="url(#ura_' + uid + ')"/>' +
          '<ellipse cx="-10" cy="-14" rx="22" ry="6" fill="#d6fcff" opacity="0.32"/>' +
          '<path d="M-64,0 A64,12 0 0,0 64,0" fill="none" stroke="#ccf9ff" stroke-width="4" opacity="0.78"/>' +
          '</g>'
        );

      case 'neptune':
      default:
        return (
          '<defs>' +
          '<radialGradient id="nep_' + uid + '" cx="34%" cy="30%" r="72%">' +
          '<stop offset="0%" stop-color="#8ab8ff"/>' +
          '<stop offset="52%" stop-color="#366ef7"/>' +
          '<stop offset="100%" stop-color="#142d78"/>' +
          '</radialGradient>' +
          '<clipPath id="nepClip_' + uid + '"><circle r="48"/></clipPath>' +
          '</defs>' +
          '<g transform="scale(' + s.toFixed(4) + ')">' +
          '<circle r="48" fill="url(#nep_' + uid + ')"/>' +
          '<g clip-path="url(#nepClip_' + uid + ')">' +
          '<path d="M-54,-18 Q-10,-26 22,-14 T56,-20" stroke="#75a7ff" stroke-width="8" fill="none" opacity="0.58" stroke-linecap="round"/>' +
          '<path d="M-54,4 Q-6,-6 24,8 T58,2" stroke="#1e44ad" stroke-width="9" fill="none" opacity="0.55" stroke-linecap="round"/>' +
          '<path d="M-52,24 Q-12,16 26,28 T56,22" stroke="#99c2ff" stroke-width="6" fill="none" opacity="0.48" stroke-linecap="round"/>' +
          '<ellipse cx="-14" cy="6" rx="11" ry="6.5" fill="#183891" opacity="0.72"/>' +
          '</g>' +
          '</g>'
        );
    }
  };

  /**
   * Returns a complete standalone `<svg>` element string for any body,
   * suitable for cards, modal hero, and bottom dock icons.
   */
  SolarSystem.renderBodySVG = function (body, size) {
    var px = size || 96;
    var viewHalf = 82;
    return (
      '<svg class="body-svg body-svg-' + body.id + '" viewBox="-' +
      viewHalf + ' -' + viewHalf + ' ' + (viewHalf * 2) + ' ' + (viewHalf * 2) +
      '" width="' + px + '" height="' + px + '" aria-hidden="true" focusable="false">' +
      SolarSystem.getBodyArtMarkup(body.id, 50) +
      '</svg>'
    );
  };

  SolarSystem.getBodyById = function (id) {
    for (var i = 0; i < SolarSystem.BODIES.length; i++) {
      if (SolarSystem.BODIES[i].id === id) return SolarSystem.BODIES[i];
    }
    return null;
  };
})();
