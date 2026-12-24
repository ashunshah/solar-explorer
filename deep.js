// Deep space, text side: black holes, supernovae, nebulae and galaxies. The 3D side is in deep3d.js.
// In prose, [[1234]] is kilometres and [[430C]] a temperature, as in worlds.js. ph = photo in deep/, by = its credit.
const GROUPS_D = { hole: ['Black holes', 'black-holes'], nova: ['Supernovae', 'supernovae'], neb: ['Nebulae', 'nebulae'], gal: ['Galaxies', 'galaxies'] };
const ADAM = 'Adam Block/Mount Lemmon SkyCenter/University of Arizona, CC BY-SA 3.0', SIMH = 'A live simulation. It bends each ray of light the way gravity does around a black hole that is not spinning. The colours are chosen for clarity.';
const DEEP = {
'black-hole': { g: 'hole', kind: 'How it works', n: 'Black hole', c: '#ff9d3c', line: 'So much matter in so little space that not even light can leave.',
  stats: [['The edge', 'Event horizon', 'cross it and there is no way back'], ['Light can orbit at', '1.5 ×', 'the horizon’s radius'], ['Smallest found', 'About 3 Suns', 'left behind by dead stars'], ['Largest found', 'Tens of billions', 'of Suns, in giant galaxies']],
  facts: [['It isn’t a hole', 'It is an enormous amount of matter crushed down by its own gravity. The black disc you see is a shadow, the region whose light never gets out.'],
    ['Why the ring goes over the top', 'The glowing disc is flat. Gravity bends the light from its far side up and over the black hole, so you see the back of the disc above and below the shadow at once.'],
    ['One side is brighter', 'The gas circles at a large fraction of the speed of light. The side coming towards you looks brighter and the side going away looks dimmer.'],
    ['They don’t suck things in', 'From far away a black hole pulls like anything else of the same mass. If the Sun turned into one, Earth would go cold but stay in its orbit.'],
    ['Falling in stretches you', 'Near a small black hole, gravity pulls much harder on your feet than on your head. Astronomers call the result spaghettification.'],
    ['We can hear them collide', 'In 2023 detectors felt ripples in space from two black holes of about 103 and 137 Suns merging into one of about 225. The signal is known as GW231123.'],
    ['Millions are hiding', 'Our galaxy probably holds millions of black holes left by dead stars. Only a few dozen have been found, because a black hole with nothing falling in gives off no light.']],
  tool: 'squeeze', see: SIMH + ' Drop in a star to watch gravity pull it into a stream; that part is a simplified model.' },
'gaia-bh27': { g: 'hole', kind: 'Nearest known black hole', n: 'Gaia BH27', c: '#b9c4d6', line: 'A quiet black hole in our own neighbourhood, announced this month.',
  stats: [['Distance', '421 light-years', 'in Hercules'], ['Mass', '8.9 Suns'], ['Width', 'About [[53]]', 'worked out from its mass'], ['Its partner', 'A white dwarf', 'circling every 16.3 years'], ['Announced', 'December 2026'], ['Found by', 'Gaia', 'ESA’s star-mapping spacecraft']],
  facts: [['Found by a wobble', 'Nothing glows here. Gaia saw a faint white dwarf swinging around something heavy and invisible, and only a black hole fits.'],
    ['A record that moved twice in days', 'Gaia BH1, 1,560 light-years away, had been the closest since 2022. In early December 2026 Gaia’s new data brought it down to 650 light-years, then to 421.'],
    ['Still being checked', 'The result comes from a paper posted on 3 December 2026. The authors say the unseen partner must be a black hole, or a black hole with another dead star beside it.'],
    ['No danger to us', 'At this distance its pull on the solar system is far weaker than that of the ordinary stars nearby.']],
  see: SIMH + ' With no disc around it, all you see is the stars behind it being bent. The white dwarf is drawn much larger and closer than it really is.' },
'cygnus-x1': { g: 'hole', kind: 'Black hole eating a star', n: 'Cygnus X-1', c: '#7fb8ff', line: 'The first object most astronomers agreed was a black hole.',
  stats: [['Distance', 'About 7,000 light-years', 'in Cygnus'], ['Mass', '14 to 21 Suns', 'studies disagree'], ['Its partner', 'A blue supergiant', 'about 23 times as wide as the Sun'], ['One orbit', '5.6 days'], ['Apart by', 'About [[30000000]]', 'a fifth of the Earth–Sun distance'], ['Found', '1964', 'by X-ray detectors on a rocket']],
  facts: [['It feeds on its neighbour', 'Gas blown off the blue star spirals in. Friction heats the inner disc to millions of degrees, hot enough to shine in X-rays.'],
    ['Stephen Hawking lost a bet over it', 'In 1975 he bet Kip Thorne that this was not a black hole. He conceded in 1990.'],
    ['You can find its star', 'The blue supergiant is bright enough to see with binoculars, near the middle of the swan’s neck. The black hole itself is invisible.']],
  see: SIMH + ' The blue star is drawn much smaller and closer than it really is.' },
'sagittarius-a': { g: 'hole', kind: 'Black hole at the centre of our galaxy', n: 'Sagittarius A*', short: 'Sgr A*', c: '#ffc24b', line: 'Everything in the Milky Way turns around the place where this sits.',
  stats: [['Distance', '27,000 light-years', 'in Sagittarius'], ['Mass', '4.3 million Suns'], ['Width', '[[25400000]]', 'about 18 Suns side by side'], ['First picture', '12 May 2022', 'Event Horizon Telescope']],
  facts: [['Stars gave it away', 'A star called S2 loops around an empty-looking spot every 16 years. At its closest it moves at about [[7650]] a second.'],
    ['It won a Nobel Prize', 'Reinhard Genzel and Andrea Ghez shared the 2020 physics prize for tracking those stars. Roger Penrose won the other half for showing that black holes must form.'],
    ['It is on a diet', 'Very little gas is falling in, so for its size it is remarkably faint.'],
    ['Photographing it was hard', 'On the sky it is as small as a doughnut on the Moon. Radio dishes across the world had to work together as one Earth-sized telescope.']],
  see: SIMH + ' Radio view blurs it to roughly the sharpness of the real 2022 picture. It is not that picture.', radio: 1 },
'm87-star': { g: 'hole', kind: 'First black hole ever pictured', n: 'M87*', c: '#ff7a2f', line: 'A giant that fires a jet thousands of light-years long.',
  stats: [['Distance', '53.5 million light-years', 'in Virgo'], ['Mass', '6.5 billion Suns'], ['Width', '[[38400000000]]', 'over 4 times Neptune’s orbit'], ['First picture', '10 April 2019', 'Event Horizon Telescope']],
  facts: [['The first portrait', 'The 2019 picture showed a lopsided orange ring around a dark centre, almost exactly what Einstein’s equations predicted a century earlier.'],
    ['It has a jet', 'Not everything falls in. Magnetic fields fling some of the gas out in a narrow beam at close to the speed of light, for about 5,000 light-years.'],
    ['Big means gentle at the edge', 'The larger the black hole, the softer the stretch at its horizon. You could cross this one in one piece. You still could not come back.'],
    ['It lives in a giant', 'The galaxy around it, <a>Messier 87</a>, holds several trillion stars.', 'messier-87']],
  see: SIMH + ' Radio view blurs it to roughly the sharpness of the real 2019 picture. It is not that picture. The jet is an illustration.', radio: 1 },
'ton-618': { g: 'hole', kind: 'One of the heaviest known', n: 'TON 618', c: '#e9e2ff', line: 'A quasar: a black hole feeding so fast that it outshines whole galaxies.',
  stats: [['Its light left', '10.8 billion years ago', 'before the Sun existed'], ['Mass', '41 to 66 billion Suns', 'two different estimates'], ['Width', '[[240000000000]]', 'about 27 times Neptune’s orbit'], ['Brightness', '140 trillion Suns']],
  facts: [['It isn’t the hole that shines', 'The light comes from gas in the disc, heated as it spirals in. It is far brighter than the galaxy around it.'],
    ['Light needs days to cross it', 'Even using the lower mass, a beam of light would take about nine days to travel the width of the horizon.'],
    ['Nobody knows how they grew so fast', 'Black holes this heavy already existed when the universe was young. Explaining how is one of the big open questions in astronomy.']],
  see: SIMH },
supernova: { g: 'nova', kind: 'How it works', n: 'Supernova', c: '#ff6a4d', line: 'A giant star runs out of fuel and dies in seconds. Press play.',
  stats: [['Which stars', 'Over 8 Suns', 'smaller stars fade away quietly'], ['The core falls at', '[[70000]] a second', 'nearly a quarter of light speed'], ['Core temperature', '[[100000000000C]]', 'for a moment'], ['How often', '2 or 3 a century', 'in a galaxy like ours, roughly']],
  facts: [['It ends with iron', 'Stars shine by fusing light elements into heavier ones. Iron gives no energy back, so when the core turns to iron the fire goes out and nothing holds the star up.'],
    ['Each fuel burns faster', 'A star of 25 Suns burns hydrogen for about 10 million years, carbon for 1,000 years, oxygen for a few months and silicon for about five days.'],
    ['Most of it is invisible', 'About 99% of the energy leaves as neutrinos, ghostly particles that pass straight through you. Only around 1% drives the explosion.'],
    ['It leaves something strange', 'What remains is a neutron star, heavier than the Sun but only as wide as a city. If the star was heavy enough, it leaves a <a>black hole</a> instead.', 'black-hole'],
    ['You are made of this', 'Much of the oxygen you breathe and some of the iron in your blood was made in stars and thrown into space by explosions like this.'],
    ['We are overdue, in a way', 'The last one clearly seen in our own galaxy was in 1604, described by Johannes Kepler. Others have probably happened since, hidden behind dust.']],
  see: 'A simulation, not to scale. A real core is far too small to see beside its star, and the last step covers thousands of years.' },
'white-dwarf-supernova': { g: 'nova', kind: 'The other way to explode', n: 'Type Ia', c: '#ffd34f', line: 'A dead star steals from its neighbour until it blows itself apart.',
  stats: [['What explodes', 'A white dwarf', 'Earth-sized, as heavy as the Sun'], ['The limit', 'About 1.4 Suns'], ['Peak brightness', '5 billion Suns'], ['Debris speed', '[[5000]] to [[20000]] a second']],
  facts: [['Nothing is left', 'Unlike a collapsing giant, the white dwarf is destroyed completely. Its partner is flung away.'],
    ['They work like measuring sticks', 'These explosions reach nearly the same brightness, so how dim one looks tells you how far away it is.'],
    ['They revealed dark energy', 'In 1998 distant ones turned out dimmer than expected. The universe is not just growing, it is speeding up.'],
    ['The trigger is still debated', 'Stealing gas from a partner, as shown here, is one idea. Another is two white dwarfs crashing together.']],
  see: 'A simulation, not to scale. The white dwarf is drawn far too large, or you could not see it.' },
betelgeuse: { g: 'nova', kind: 'Could be next', n: 'Betelgeuse', c: '#ff5a36', line: 'Orion’s red shoulder, a star near the end of its life.',
  stats: [['Distance', '400 to 550 light-years'], ['Width', 'About 760 Suns', 'some estimates are lower'], ['Mass', 'About 14 Suns'], ['Expected to explode', 'Within 100,000 years', 'tonight is very unlikely']],
  facts: [['It would swallow four planets', 'Put it where the Sun is and Mercury, Venus, Earth and Mars would all be inside it. Try the second button.'],
    ['We would see it by day', 'For two or three months the explosion would be about as bright as a half Moon. It is too far away to hurt us.'],
    ['It fooled everyone in 2019', 'It dimmed so much that people wondered if the end had come. It had coughed out a cloud of dust that got in the way.'],
    ['It may have a friend', 'In 2025 astronomers spotted what looks like a small companion star, now named Siwarha. More observations are needed to be sure.']],
  see: 'An illustration of the star’s boiling surface, with the orbits of our planets drawn to the same scale.' },
'sn-1987a': { g: 'nova', kind: 'Seen in 1987', n: 'SN 1987A', c: '#ff8fa3', line: 'The closest supernova in almost 400 years, with three glowing rings.',
  stats: [['Distance', '168,000 light-years', 'in the Large Magellanic Cloud'], ['Seen', '23 February 1987'], ['Star that died', 'A blue supergiant', 'Sanduleak −69 202'], ['Neutrinos caught', '25', 'by three detectors']],
  facts: [['The warning came early', 'A burst of neutrinos reached Earth two to three hours before the light did. They escaped straight away, while the light had to wait for the blast to reach the star’s surface.'],
    ['You could see it without a telescope', 'It peaked in May 1987 at about the brightness of an ordinary star, from the southern half of the world.'],
    ['The rings are older than the blast', 'The star shed that gas thousands of years earlier. The explosion lit it up, and the shock wave then made the inner ring sparkle like a necklace.'],
    ['Webb found the missing core', 'In 2024 the Webb telescope saw glowing argon near the centre, the best sign yet of a newborn neutron star.']],
  see: 'A 3D model of the rings and debris, based on their shape in telescope images.' },
'crab-nebula': { g: 'nova', kind: 'Remains of a supernova', n: 'Crab Nebula', short: 'Crab', c: '#5fd0c5', line: 'A star that people watched explode in the year 1054.',
  stats: [['Distance', '6,500 light-years', 'in Taurus'], ['Width', '11 light-years'], ['Growing at', '[[1500]] a second'], ['Its pulsar spins', '30 times a second']],
  facts: [['A guest star', 'Chinese astronomers recorded a new star on 4 July 1054. It was visible in daylight, and at night for about two years.'],
    ['There is a lighthouse inside', 'The crushed core spins 30 times a second and sweeps beams of light around as it goes. Here it is slowed down so that you can follow it.'],
    ['It is still growing', 'Compare photographs taken years apart and you can see the threads of gas moving outwards.']],
  see: 'A 3D model based on the shape and colours seen in telescope images.' },
'veil-nebula': { g: 'nova', kind: 'Remains of a supernova', n: 'Veil Nebula', short: 'Veil', c: '#f2757b', line: 'Threads of glowing gas, spread wider than six full Moons.',
  stats: [['Distance', '2,400 light-years', 'in Cygnus'], ['Width', 'About 130 light-years'], ['Exploded', '10,000 to 20,000 years ago'], ['Star that died', 'About 20 Suns']],
  facts: [['A bubble seen edge-on', 'The bright threads are thin sheets of gas, seen where the shell curves away from us. They glow as the shock wave ploughs into cooler gas.'],
    ['Colour tells you the gas', 'In pictures like this, red usually marks hydrogen and blue-green marks oxygen.'],
    ['It is huge on the sky', 'If your eyes could see it, it would look about six times as wide as the full Moon.']],
  ph: 'veil', by: 'Jose Mtanous, public domain', see: 'A photograph taken through a telescope on the ground.' },
'rcw-86': { g: 'nova', kind: 'Oldest one on record', n: 'RCW 86', c: '#ff9f8a', line: 'What’s left of the “guest star” of the year 185.',
  stats: [['Distance', 'About 9,100 light-years'], ['Seen', 'December 185', 'by Chinese astronomers'], ['Stayed visible', 'About 8 months'], ['Type', 'Probably Ia', 'an exploding white dwarf']],
  facts: [['The first supernova in writing', 'The Book of the Later Han describes a new star that shone for months and then faded. This cloud is very likely what remains of it.'],
    ['Bigger than it should be', 'It has spread unusually far for its age. The white dwarf may have cleared a hollow around itself first, giving the blast an empty space to race through.']],
  ph: 'rcw-86', by: 'CTIO/NOIRLab/NSF/AURA/T.A. Rector (University of Alaska Anchorage/NSF NOIRLab), M. Zamani and D. de Martin (NSF NOIRLab), post-processing by Sun Shuwei, CC BY 4.0', see: 'A photograph from the Cerro Tololo observatory in Chile.' },
'vela-pencil': { g: 'nova', kind: 'Edge of a supernova', n: 'Pencil Nebula', short: 'Pencil', c: '#8fc7ff', line: 'One small piece of a shock wave still racing through space.',
  stats: [['Distance', '815 light-years', 'in Vela'], ['Speed', '[[644000kmh]]'], ['Part of', 'Vela remnant'], ['Also nearby', 'The Vela pulsar', 'the star’s crushed core']],
  facts: [['It is a ripple', 'The long bright streak is a sheet of gas seen from the side, squeezed and heated as the blast hits it.'],
    ['Part of something much larger', 'The whole Vela remnant covers a patch of sky many times wider than the Moon.']],
  ph: 'pencil', by: 'ESO, CC BY 4.0', see: 'A photograph from the European Southern Observatory’s La Silla site in Chile.' },
nebula: { g: 'neb', kind: 'How it works', n: 'Nebula', c: '#ff8fb0', line: 'A cloud between the stars, where new suns are born. Press play.',
  stats: [['What it’s made of', 'Mostly hydrogen', 'with helium and a pinch of dust'], ['How cold', '[[-263C]]', 'inside a typical dark cloud'], ['How big', 'Often 100 light-years', 'for the largest clouds'], ['To make a Sun', 'About 50 million years', 'from cloud to steady star']],
  facts: [['Emptier than empty', 'Most nebulae are thinner than the best vacuum made on Earth. A piece of one as big as our whole planet would weigh only a few kilograms.'],
    ['Why they glow pink', 'Ultraviolet light from hot young stars energises the hydrogen around them, and hydrogen shines red-pink. A neon sign works in a similar way.'],
    ['Lighting the fire', 'A baby star becomes a real one when its core reaches about [[10000000C]] and hydrogen starts to fuse.'],
    ['Planets come free', 'The leftover disc around a new star can clump into planets. Ours did, about 4.6 billion years ago.'],
    ['Stars end in them too', 'A star like the Sun finishes by puffing its outer layers into a glowing shell, like the <a>Ring Nebula</a>.', 'ring-nebula'],
    ['Up close there is nothing to see', 'Fly inside one and the glow would be too thin and faint for your eyes. Cameras collect its light for minutes or hours.']],
  see: 'A simulation, not to scale. The disc is drawn far too large for its cloud, and the whole story takes millions of years.' },
'orion-nebula': { g: 'neb', kind: 'Star nursery', n: 'Orion Nebula', short: 'Orion', alt: 'Messier 42 M42', c: '#ffb59c', line: 'The brightest nursery of stars in the sky, and you can find it yourself.',
  stats: [['Distance', '1,270 light-years', 'in Orion'], ['Width', 'About 25 light-years'], ['Young stars', 'About 2,800', 'in the wider cluster'], ['Also called', 'Messier 42']],
  facts: [['Find it tonight', 'Look for Orion’s belt of three stars. The fuzzy “star” in the sword hanging below it is this nebula, visible even without a telescope.'],
    ['Four stars light it up', 'Most of the glow comes from a tight group called the Trapezium. Its brightest star may be only about 10,000 years old.'],
    ['Planets in the making', 'Hubble has found more than 150 young stars here wrapped in discs of dust, the stuff that planets are made from.']],
  ph: 'orion-nebula', gas: .75, marks: [['Trapezium', .455, .47], ['Running Man Nebula', .42, .1]], by: 'HG731GZ, cropped, CC BY 3.0' },
'eagle-nebula': { g: 'neb', kind: 'Star nursery', n: 'Eagle Nebula', short: 'Eagle', alt: 'Pillars of Creation Messier 16 M16', c: '#f0a868', line: 'Home of the Pillars of Creation, towers of dust with stars forming inside.',
  stats: [['Distance', 'About 5,700 light-years', 'estimates reach 7,000'], ['Tallest pillar', 'About 4 light-years'], ['Stars in its cluster', 'About 8,100'], ['Cluster’s age', '1 to 2 million years']],
  facts: [['Taller than the gap to our nearest star', 'Light needs about four years to climb the tallest pillar. That is close to the time it takes to reach us from Proxima Centauri.'],
    ['Carved by starlight', 'Fierce light from young stars above is boiling the pillars away. The densest knots resist longest and shade the dust below them.'],
    ['Fingertips bigger than the solar system', 'The small bumps on top are each wider than all our planets’ orbits. Some hide newborn stars.'],
    ['A famous picture, twice', 'Hubble made the pillars famous in 1995. Webb looked again in 2022, and its infrared view showed hundreds of stars through the dust.']],
  ph: 'eagle-nebula', by: 'Sun Gang, cropped, CC BY-SA 3.0', see: 'A 3D model of the three pillars, shaped after telescope images. The photo shows the whole nebula, with the pillars tiny in the middle.' },
'carina-nebula': { g: 'neb', kind: 'Star nursery', n: 'Carina Nebula', short: 'Carina', alt: 'Eta Carinae Cosmic Cliffs', c: '#ff7d9c', line: 'A giant of the southern sky, with a star inside that could explode.',
  stats: [['Distance', 'About 8,500 light-years', 'in Carina'], ['Width', 'About 460 light-years'], ['Heaviest star', 'Eta Carinae', '100 to 150 Suns'], ['Best seen from', 'The southern half', 'of the world']],
  facts: [['A star that nearly blew up', 'In the 1840s Eta Carinae flared until it was the second-brightest star in the sky, then faded behind its own dust. One day it should end as a <a>supernova</a>.', 'supernova'],
    ['The Cosmic Cliffs', 'One of Webb’s first pictures, in 2022, shows an edge of this region. Its tallest “peaks” are about 7 light-years high.'],
    ['Bigger than Orion, less famous', 'It is larger and brighter than the Orion Nebula, but most people live too far north to see it.']],
  ph: 'carina-nebula', gas: .85, by: 'Harel Boren, cropped, CC BY-SA 4.0' },
'trifid-nebula': { g: 'neb', kind: 'Three nebulae in one', n: 'Trifid Nebula', short: 'Trifid', alt: 'Messier 20 M20', c: '#b08cff', line: 'Pink that glows, blue that reflects and black that blocks, side by side.',
  stats: [['Distance', '4,100 light-years', 'in Sagittarius'], ['Width', 'About 42 light-years'], ['Young stars', 'About 3,100'], ['Also called', 'Messier 20']],
  facts: [['Pink means glowing', 'Hydrogen here is lit from inside by a star more than 20 times as heavy as the Sun.'],
    ['Blue means reflecting', 'The blue part makes no light of its own. Its dust scatters starlight, and blue scatters best, just as it does in our own sky.'],
    ['Black means in the way', 'The dark lanes are thick dust in front of the glow. They split it into three, and “trifid” means three-lobed.']],
  ph: 'trifid-nebula', gas: .7, marks: [['Glows', .44, .68], ['Reflects', .44, .22], ['Blocks', .53, .53]], by: 'Hewholooks, cropped, CC BY-SA 3.0' },
'rosette-nebula': { g: 'neb', kind: 'Star nursery', n: 'Rosette Nebula', short: 'Rosette', c: '#ff6f9f', line: 'A rose 130 light-years wide, with a hole blown through its heart.',
  stats: [['Distance', 'About 5,000 light-years', 'in Monoceros'], ['Width', '130 light-years'], ['Mass', 'About 10,000 Suns'], ['Its stars formed', '2 million years ago']],
  facts: [['Its own stars made the hole', 'Winds from the heaviest stars in the middle cluster have swept the centre clean.'],
    ['It won’t last', 'In roughly 10 million years those stars will have scattered the whole cloud.'],
    ['Wider than the Moon', 'It covers more than twice the width of the full Moon in the sky, but it is too faint to see without help.']],
  ph: 'rosette-nebula', gas: .9, by: 'Keesscherer, CC BY-SA 4.0' },
'horsehead-nebula': { g: 'neb', kind: 'Dark nebula', n: 'Horsehead Nebula', short: 'Horsehead', alt: 'Barnard 33', c: '#e0525c', line: 'A cloud so thick with dust that you see it only as a shadow.',
  stats: [['Distance', 'About 1,375 light-years', 'in Orion'], ['Height', 'About 3 light-years'], ['Found', '1888', 'by Williamina Fleming'], ['Time left', 'About 5 million years']],
  facts: [['A shadow, not a hole', 'The dust blocks the red glow of the gas behind it. Infrared telescopes such as Webb can see into it.'],
    ['Spotted on a glass plate', 'Williamina Fleming noticed it on a photograph at Harvard College Observatory. She began there as a housekeeper and became one of its leading astronomers.'],
    ['Slowly wearing away', 'The gas around it has already blown off. This denser lump holds on, but it is eroding too.']],
  ph: 'horsehead-nebula', gas: .7, marks: [['Horsehead', .555, .47]], by: 'Manuel Peitsch, post-processing by Sun Shuwei, cropped, CC BY 4.0' },
pleiades: { g: 'neb', kind: 'Reflection nebula', n: 'Pleiades', alt: 'Seven Sisters Messier 45 M45 Subaru Matariki', c: '#9cc7ff', line: 'The Seven Sisters, wrapped in blue dust they happen to be passing through.',
  stats: [['Distance', '444 light-years', 'in Taurus'], ['Stars', 'Over 1,000'], ['Age', 'About 125 million years', 'estimates vary'], ['Also called', 'Messier 45']],
  facts: [['A chance meeting', 'This dust is not left over from the stars’ birth. The cluster is just drifting through a dusty patch of space and lighting it up.'],
    ['How many can you count?', 'Most people see about six stars without help. Binoculars show dozens.'],
    ['Known everywhere', 'It is Matariki to the Māori, whose new year it marks, and Subaru in Japan. The car maker’s badge shows its stars.'],
    ['Younger than the dinosaurs', 'When dinosaurs first walked the Earth, these stars had not been born.']],
  ph: 'pleiades', gas: .55, marks: [['Alcyone', .39, .585], ['Merope', .612, .575], ['Electra', .75, .325], ['Maia', .507, .26], ['Atlas', .172, .787]], by: 'HG731GZ, cropped, CC BY 3.0' },
'ring-nebula': { g: 'neb', kind: 'Planetary nebula', n: 'Ring Nebula', short: 'Ring', alt: 'Messier 57 M57', c: '#7fe0c8', line: 'The last breath of a star that was once much like the Sun.',
  stats: [['Distance', 'About 2,570 light-years', 'in Lyra'], ['Width', 'About 1 light-year'], ['Star in the middle', '[[125000C]]', 'at its surface'], ['Growing at', '[[20]] to [[30]] a second']],
  facts: [['Nothing to do with planets', 'Through early telescopes these round clouds looked like planets, so they were named planetary nebulae. The name stuck.'],
    ['Not really a ring', 'It is a barrel of gas and we happen to look almost straight down it. Try the side view.'],
    ['Colours are clues', 'Blue-green light comes from oxygen, and the red rim from hydrogen and nitrogen.'],
    ['Our Sun’s future', 'In about 5 billion years the Sun should swell up, shed its outer layers and leave a hot core, just like this.']],
  see: 'A 3D model based on the shape and colours that telescopes have measured.' },
'helix-nebula': { g: 'neb', kind: 'Planetary nebula', n: 'Helix Nebula', short: 'Helix', alt: 'Eye of God', c: '#ff9a86', line: 'A giant eye in the sky, and one of the closest dying stars.',
  stats: [['Distance', '655 light-years', 'in Aquarius'], ['Main rings', '2.5 light-years wide'], ['Age', 'About 10,600 years'], ['Star in the middle', '[[120000C]]', 'at its surface']],
  facts: [['Forty thousand tadpoles', 'Around 40,000 knots of gas sit inside the ring, each with a tail pointing away from the star. Many are as wide as our solar system.'],
    ['Two rings, not one', 'Two tilted rings overlap, which makes it look like a coil. That is where the name helix comes from.'],
    ['Almost the size of the Moon', 'It looks nearly as wide as the full Moon in the sky, but its light is spread so thin that you need binoculars and a dark place.']],
  ph: 'helix-nebula', by: 'Dylan O’Donnell, public domain', see: 'A 3D model based on telescope studies of its shape. The knots are drawn larger than they are.' },
'cats-eye-nebula': { g: 'neb', kind: 'Planetary nebula', n: 'Cat’s Eye', alt: 'Cats Eye Nebula NGC 6543', c: '#5fe6cf', line: 'Shell inside shell, puffed out by a dying star like smoke rings.',
  stats: [['Distance', '3,000 to 5,000 light-years', 'in Draco'], ['Rings around it', 'At least 11'], ['One ring every', '1,500 years', 'or so'], ['Age of the bright part', 'About 1,000 years']],
  facts: [['A star with hiccups', 'Before the bright eye formed, the star threw off its skin again and again. Each puff became a round bubble, and we see them as rings.'],
    ['It solved a mystery', 'In 1864 William Huggins split its light into colours and found a few bright lines. It proved that some nebulae are glowing gas, not crowds of distant stars.']],
  ph: 'cats-eye-nebula', by: ADAM, see: 'A 3D model based on telescope images, with the faint outer rings made brighter. The photo shows its huge, faint halo.' },
'butterfly-nebula': { g: 'neb', kind: 'Planetary nebula', n: 'Butterfly Nebula', short: 'Butterfly', alt: 'Bug Nebula NGC 6302', c: '#f58fb8', line: 'Two wings of hot gas from one of the hottest stars known.',
  stats: [['Distance', 'About 3,400 light-years', 'in Scorpius'], ['Width', 'Over 3 light-years'], ['Star in the middle', 'Over [[200000C]]'], ['Fastest gas', 'Over [[600]] a second']],
  facts: [['Why it has wings', 'A thick ring of dust circles the star’s waist. Gas can’t push through it, so it bursts out on both sides.'],
    ['The star is hidden', 'That same dust hides the star, which is about 35 times hotter than the surface of the Sun.'],
    ['Made in a hurry', 'Gas in one of the wings was thrown out in a single outburst about 1,900 years ago.']],
  ph: 'butterfly-nebula', by: ADAM.replace(',', ', cropped,'), see: 'A 3D model based on telescope images.' },
'milky-way': { g: 'gal', kind: 'Our galaxy', n: 'Milky Way', c: '#a9c7ff', line: 'A barred spiral of at least 100 billion stars, and we live in it.',
  stats: [['Width', '87,400 light-years', 'the bright part'], ['Stars', '100 to 400 billion'], ['We are', '27,000 light-years', 'from the centre'], ['One lap for the Sun', '240 million years'], ['Type', 'Barred spiral'], ['In the middle', 'Sagittarius A*', '4.3 million Suns']],
  facts: [['One lap ago there were early dinosaurs', 'The Sun carries us around the galaxy at about [[220]] a second. Even so, a single lap takes some 240 million years.'],
    ['It is thin', 'If the disc were a dinner plate, it would be no thicker than the plate. The spiral arms are only about 1,000 light-years deep.'],
    ['Nobody has seen it from outside', 'Every picture of the whole Milky Way is a drawing. We map it from the inside by measuring distances to stars and gas.'],
    ['The band across the night sky', 'That pale streak is this disc seen edge-on. Try the edge-on button for the same view from outside.'],
    ['Will it hit Andromeda?', 'It is a coin toss. A study using Hubble and Gaia put the chance of a merger in the next 10 billion years at about 50%, and only about 2% within the next 4 to 5 billion.']],
  see: 'A 3D model of 40,000 points that follows the bar and four main arms. Each point stands for millions of stars.' },
andromeda: { g: 'gal', kind: 'Spiral galaxy', n: 'Andromeda', alt: 'Messier 31 M31', c: '#d9b8ff', line: 'The nearest big galaxy, and the furthest thing most people can see unaided.',
  stats: [['Distance', '2.5 million light-years'], ['Width', '152,000 light-years'], ['Stars', 'About 1 trillion'], ['Closing in at', '[[110]] a second'], ['Also called', 'Messier 31'], ['Tilt', '77°', 'almost edge-on to us']],
  facts: [['You can see it tonight', 'From a dark place in the northern half of the world, autumn and winter evenings show it as a faint smudge. In photographs it is six times as wide as the Moon.'],
    ['You are looking back in time', 'Its light left 2.5 million years ago, when some of our ancestors were making the first stone tools.'],
    ['It has a family', 'More than 20 small galaxies circle it. Two of them, M32 and M110, show up in most photographs.']],
  ph: 'andromeda', by: 'HG731GZ, CC BY 3.0', see: 'The 3D view is a model of its tightly wound arms and star-forming ring.' },
triangulum: { g: 'gal', kind: 'Spiral galaxy', n: 'Triangulum', alt: 'Messier 33 M33', c: '#9fe0d4', line: 'The third-largest member of our local family of galaxies.',
  stats: [['Distance', '2.9 million light-years'], ['Width', '61,100 light-years'], ['Stars', '40 billion'], ['Also called', 'Messier 33']],
  facts: [['It has no giant black hole', 'Most large galaxies have one in the middle. This one appears not to, or it has one of no more than about 1,500 Suns.'],
    ['A giant nursery', 'NGC 604, a cloud of glowing gas in one arm, is nearly 1,500 light-years across. It is one of the largest known.']],
  ph: 'triangulum', by: 'HG731GZ, CC BY 3.0', disc: 1 },
'large-magellanic-cloud': { g: 'gal', kind: 'Satellite of the Milky Way', n: 'Large Magellanic Cloud', short: 'LMC', c: '#ffb3c9', line: 'A small, ragged galaxy that circles our own.',
  stats: [['Distance', '163,000 light-years'], ['Width', '32,200 light-years'], ['Stars', '20 billion'], ['Best seen from', 'The southern half', 'of the world']],
  facts: [['It looks like a torn-off cloud', 'From southern skies you can see it without a telescope, as a pale patch apart from the band of the Milky Way.'],
    ['Home of the Tarantula', 'The Tarantula Nebula is the busiest star factory in our whole neighbourhood of galaxies. <a>SN 1987A</a> exploded close by.', 'sn-1987a'],
    ['It is falling towards us', 'It is expected to merge with the Milky Way in about 2.4 billion years, long before Andromeda could.']],
  see: 'A 3D model of its off-centre bar and patchy clouds. The bright pink spot is the Tarantula Nebula.' },
m83: { g: 'gal', kind: 'Barred spiral galaxy', n: 'M83', alt: 'Southern Pinwheel Messier 83', c: '#ffc7a1', line: 'The Southern Pinwheel, a close look at what our own galaxy may resemble.',
  stats: [['Distance', '14.7 million light-years'], ['Width', '118,000 light-years'], ['Supernovae seen', '6'], ['Faces us', 'Almost flat on']],
  facts: [['Follow the pink dots', 'The pink knots along the arms are clouds of hydrogen lit up by newborn stars.'], ['A supernova hotspot', 'Six exploding stars have been seen here in the last hundred years or so. In our own galaxy nobody has clearly seen one since 1604.']],
  ph: 'm83', by: 'TRAPPIST/E. Jehin/ESO, CC BY 4.0', disc: 1 },
'spanish-dancer': { g: 'gal', kind: 'Spiral galaxy', n: 'NGC 1566', alt: 'Spanish Dancer', c: '#f7d774', line: 'The Spanish Dancer, with two arms that swirl like a skirt.',
  stats: [['Distance', 'About 69 million light-years', 'estimates vary widely'], ['Width', '118,000 light-years'], ['Its black hole', '13 million Suns'], ['Tilt', '31°']],
  facts: [['A pattern, not a rope', 'Spiral arms are not solid. They work like a traffic jam: stars drift through, and the crowding squeezes gas into new ones.'], ['A restless centre', 'Its black hole is feeding, and the middle of the galaxy brightens and fades as it does.']],
  ph: 'spanish-dancer', by: 'Dark Energy Survey/DOE/FNAL/DECam/CTIO/NOIRLab/NSF/AURA, processed by T.A. Rector, J. Miller, M. Zamani and D. de Martin, post-processing by Sun Shuwei, CC BY 4.0', disc: 1 },
'black-eye': { g: 'gal', kind: 'Spiral galaxy', n: 'Black Eye', c: '#c9b0a0', line: 'A smooth disc with a bruise of dark dust around its bright core.',
  stats: [['Distance', '17 million light-years'], ['Width', '53,800 light-years'], ['Also called', 'Messier 64'], ['Tilt', '60°']],
  facts: [['It spins both ways', 'Its outer gas circles in the opposite direction to its inner gas. It may have swallowed a smaller galaxy that was going the other way.'], ['Stars form at the border', 'Where the two streams of gas rub together, the gas is squeezed and new stars light up.']],
  ph: 'black-eye', by: ADAM, disc: 1 },
sombrero: { g: 'gal', kind: 'Hard to classify', n: 'Sombrero', c: '#e8c990', line: 'A glowing hat with a dark brim of dust.',
  stats: [['Distance', '31 million light-years'], ['Width', '95,000 to 105,000 light-years'], ['Its black hole', '1 billion Suns'], ['Also called', 'Messier 104']],
  facts: [['Half spiral, half ball', 'It has a flat disc like a spiral and a huge glowing halo like an elliptical. Astronomers still argue over which it is.'], ['The brim is a ring', 'The dark line is a ring of cold gas and dust wrapped around the bright middle. Turn the model and you can see it open up.'], ['Crowded with clusters', 'Between 1,200 and 2,000 tight balls of old stars circle it. The Milky Way has about 150.']],
  ph: 'sombrero', by: ADAM.replace(',', ' and Ngc1535, post-processing by Sun Shuwei,'), see: 'The 3D view is a model of its bulge, disc and dust ring.' },
'messier-87': { g: 'gal', kind: 'Elliptical galaxy', n: 'Messier 87', c: '#ffdca0', line: 'A vast ball of old stars with no arms at all.',
  stats: [['Distance', '53.5 million light-years'], ['Width', '132,000 light-years', 'plus a much larger faint halo'], ['Stars', 'Several trillion'], ['Star clusters', '12,000 to 15,000', 'the Milky Way has about 150']],
  facts: [['It grew by eating', 'Ellipticals form when galaxies merge again and again. The collisions scramble the neat spinning discs into a swarm.'], ['Few new stars', 'Most of its gas is used up or too hot to form stars. The ones that remain are old, which gives the galaxy its yellow glow.'], ['It hides a monster', 'The blue streak is a jet from <a>M87*</a>, the first black hole ever pictured.', 'm87-star']],
  see: 'A 3D model. The dots around it are star clusters and the blue line is the jet.' },
'centaurus-a': { g: 'gal', kind: 'Galaxy with an active black hole', n: 'Centaurus A', c: '#f59a7a', line: 'Two galaxies in the middle of a crash, with jets bursting out.',
  stats: [['Distance', '11 to 13 million light-years'], ['Width', '123,000 light-years'], ['Its black hole', '55 million Suns'], ['Radio jets', 'Over 1 million light-years long']],
  facts: [['It swallowed a spiral', 'The dark band is dust from a smaller spiral galaxy that a big elliptical is still digesting.'], ['The jets are enormous', 'Gas leaves the black hole at about half the speed of light. In radio light the jets reach many times further than the galaxy’s own stars.'], ['Easy to find', 'It is the fifth-brightest galaxy in the sky and shows up in binoculars from dark southern sites.']],
  ph: 'centaurus-a', by: 'ESO, CC BY 4.0', see: 'The 3D view is a model. The violet jets shine in radio waves and X-rays, not in light your eyes can see.' },
antennae: { g: 'gal', kind: 'Colliding galaxies', n: 'Antennae', c: '#8fd3ff', line: 'What it looks like when two spirals collide. Press play.',
  stats: [['Distance', 'About 72 million light-years'], ['First pass', '600 million years ago'], ['Cores merge', 'In about 400 million years'], ['Will become', 'An elliptical']],
  facts: [['Stars almost never hit', 'Galaxies are mostly empty space. Two can pass through each other with hardly any stars colliding. Gravity does the damage.'], ['Why it has tails', 'Each galaxy pulls hardest on the near side of the other. The stretching flings out two long streamers of stars.'], ['Crashes make stars', 'Clouds of gas do collide. They are squeezed so hard that thousands of new clusters light up.']],
  ph: 'antennae', by: 'NASA, ESA, the Hubble Heritage (STScI/AURA)-ESA/Hubble Collaboration and A. Evans, public domain', see: 'A simulation of thousands of stars pulled around by two moving centres of gravity. It shows how tails form and is not an exact replay.' },
cartwheel: { g: 'gal', kind: 'Ring galaxy', n: 'Cartwheel', c: '#7fc4e8', line: 'A galaxy with a hole punched through it.',
  stats: [['Distance', 'About 500 million light-years'], ['Width', '188,000 light-years'], ['It was hit', '200 to 300 million years', 'before the moment we see'], ['Type', 'Ring galaxy']],
  facts: [['A ripple in a pond', 'A smaller galaxy dived through the middle. A wave spread outwards, sweeping up gas and lighting new stars along its edge.'], ['It used to be a spiral', 'The faint spokes between the inner and outer rings may be its old spiral arms growing back.']],
  ph: 'cartwheel', by: 'NASA, ESA, the Hubble Heritage (STScI/AURA)-ESA/Hubble Collaboration and A. Evans, public domain', disc: 1 }
};
const DORDER = Object.keys(DEEP), dpic = id => `deep/t-${id}.webp`, inGroup = g => DORDER.filter(i => DEEP[i].g === g);
const linked = f => { const t = prose(f[1]); return f[2] ? t.replace(/&#60;a&#62;(.*?)&#60;\/a&#62;/, `<a href="#${f[2]}">$1</a>`) : t };

function deepPanel(id) {
  const d = DEEP[id], [a, b] = step(id, DORDER);
  const see = d.disc ? 'The 3D view is built from the photograph itself: its pixels are laid flat and given depth, so thickness is a guess.' : d.gas ? 'The 3D view is built from the photograph itself. Its gas and stars are moved nearer or further away, so the depth is a guess.' : d.see;
  return `<div class="crumb">${a ? `<a href="#${a}">← ${esc(DEEP[a].n)}</a>` : '<a href="#deep">← Deep space</a>'}${b ? `<a href="#${b}">${esc(DEEP[b].n)} →</a>` : '<a href="#deep">Deep space →</a>'}</div>
<header><p class="kind">${esc(d.kind)}</p><h1${d.n.length > 7 ? ' class="long"' : ''}>${esc(d.n)}</h1>${sayBig(d.n)}<p>${esc(d.line)}</p></header>
<dl class="stats">${d.stats.map(([k, v, s]) => stat(esc(k), prose(v).replace(/light-years( long)?/, '<span class="nb">$&</span>'), s && prose(s))).join('')}</dl>
${d.tool ? `<section class="you"><h2>Squeeze it</h2><label for="sq">Crush <b id="sqn"></b> into a black hole</label><input id="sq" type="range" min="0" max="8" step="1"><p id="sqo" aria-live="polite"></p></section>` : ''}
<ul class="facts">${d.facts.map(f => `<li><h3>${esc(f[0])}</h3><p>${linked(f)}</p></li>`).join('')}</ul>
${d.tool ? `<section class="you"><h2>Slow down time</h2><label for="td">Hover above the edge, at <b id="tdn"></b> the horizon’s radius</label><input id="td" type="range" min="0" max="100"><p id="tdo" aria-live="polite"></p></section>` : ''}
<section class="note"><p><b>What you’re looking at.</b> ${esc(see)}${d.by ? ` Photo: ${esc(d.by)}.` : ''}</p><a class="btn" href="#deep-${GROUPS_D[d.g][1]}">More ${GROUPS_D[d.g][0].toLowerCase()}</a></section>`;
}
// horizon width = 2 × 2.953 km per solar mass
const SQ = [['the Moon', 3.694e-8, 'a grain of sand'], ['Earth', 3.003e-6, 'a marble'], ['Jupiter', 9.546e-4, 'about the length of a large van'], ['the Sun', 1, 'a small town'], ['a star of 10 Suns', 10, 'a large city'], ['1,000 Suns', 1000, 'nearly half the width of Earth'], ['4.3 million Suns, like Sagittarius A*', 4.3e6, '18 Suns side by side'], ['6.5 billion Suns, like M87*', 6.5e9, 'over 4 times as wide as Neptune’s orbit'], ['41 billion Suns, like TON 618', 4.07e10, 'about 27 times as wide as Neptune’s orbit']];
let sqv = 1, tdv = 40;
function wireDeep() {
  const q = $('#sq'), t = $('#td'); if (!q) return; q.value = sqv; t.value = tdv;
  const wide = km => { if (km >= 1) return dist(sig(km, 2)); const mm = km * 1e6, i = mm / 25.4; return miles ? (i >= 12 ? auto(i / 12) + ' feet' : auto(i) + (i === 1 ? ' inch' : ' inches')) : mm >= 1000 ? auto(mm / 1000) + ' m' : mm >= 10 ? auto(mm / 10) + ' cm' : auto(mm) + ' mm' };
  const a = () => { sqv = +q.value; const [n, m, s] = SQ[sqv]; $('#sqn').textContent = n; $('#sqo').innerHTML = `and it would be only <b>${wide(m * 5.906)}</b> across: ${s}`.replace('only ', sqv > 4 ? '' : 'only '); q.setAttribute('aria-valuetext', n) };
  const b = () => { tdv = +t.value; const r = 1 + .001 * 9000 ** (tdv / 100), k = 1 / Math.sqrt(1 - 1 / r); $('#tdn').textContent = (r < 1.1 ? r.toFixed(3) : r.toFixed(2)) + ' times'; $('#tdo').innerHTML = `One hour for you is <b>${k < 48 ? nf(k, k < 10 ? 2 : 1) + ' hours' : nf(k / 24, 1) + ' days'}</b> back on Earth` };
  q.oninput = a; t.oninput = b; a(); b();
}

PG.deep = sub => {
  const tiles = g => `<ul class="dg">${inGroup(g).map(i => `<li><a href="#${i}" style="--w:${DEEP[i].c}"><img src="${dpic(i)}" alt="" loading="lazy" width="160" height="160"><b>${esc(DEEP[i].n)}</b><span>${esc(DEEP[i].kind)}</span></a></li>`).join('')}</ul>`;
  const far = [['Gaia BH27', 421, 'gaia-bh27', 'around the year 1600'], ['Orion Nebula', 1270, 'orion-nebula', 'in the time of Charlemagne'], ['Crab Nebula', 6500, 'crab-nebula', 'before writing was invented'], ['Centre of the Milky Way', 27000, 'sagittarius-a', 'in the last ice age'], ['Large Magellanic Cloud', 163000, 'large-magellanic-cloud', 'when our species was young'], ['Andromeda', 2.5e6, 'andromeda', 'when the first stone tools were made'], ['Messier 87', 5.35e7, 'messier-87', 'after the dinosaurs died out'], ['Cartwheel', 5e8, 'cartwheel', 'when animal life was new in the sea'], ['TON 618', 1.08e10, 'ton-618', 'long before the Sun existed'], ['MoM-z14, the most distant galaxy confirmed', 1.353e10, 'spanish-dancer', '280 million years after the Big Bang']];
  $('#page').innerHTML = `<div class="band"><h1>Deep space</h1><p class="lead">Leave the solar system behind. Fall towards a black hole, blow up a star, watch new ones being born and fly around other galaxies.</p>
<div class="bar">${Object.values(GROUPS_D).map(([n, h]) => `<a class="chip" href="#deep-${h}">${n}</a>`).join('')}</div></div>
<div class="band hue" id="s-black-holes" style="--c:#ff9d3c"><h2>Black holes</h2><p class="lead">Places where gravity wins completely. Some are the crushed cores of dead stars. The biggest sit in the middle of galaxies.</p>${tiles('hole')}</div>
<div class="band hue" id="s-supernovae" style="--c:#ff6a4d"><h2>Supernovae</h2><p class="lead">Exploding stars. For a few weeks, one of them can shine as brightly as a whole galaxy.</p>${tiles('nova')}</div>
<div class="band hue" id="s-nebulae" style="--c:#ff8fb0"><h2>Nebulae</h2><p class="lead">Clouds of gas and dust between the stars. In some, stars are being born. Others are what a dying star leaves behind.</p>${tiles('neb')}</div>
<div class="band"><h2>Five kinds of nebula</h2><div class="two">
<div><h3>Emission</h3><p>Gas that glows by itself, usually pink, because hot stars energise it. The <a href="#orion-nebula">Orion Nebula</a> is the brightest.</p></div>
<div><h3>Reflection</h3><p>Dust that shines by borrowed starlight, usually blue. See it around the <a href="#pleiades">Pleiades</a>.</p></div>
<div><h3>Dark</h3><p>Dust so thick that it blocks whatever is behind it, like the <a href="#horsehead-nebula">Horsehead</a>.</p></div>
<div><h3>Planetary</h3><p>A shell puffed off by a dying star like the Sun, such as the <a href="#ring-nebula">Ring</a>. It has nothing to do with planets.</p></div>
<div><h3>Supernova remnant</h3><p>The wreckage of a star that exploded, such as the <a href="#crab-nebula">Crab</a> and the <a href="#veil-nebula">Veil</a>.</p></div></div></div>
<div class="band hue" id="s-galaxies" style="--c:#a9c7ff"><h2>Galaxies</h2><p class="lead">Islands of stars, gas and dust held together by gravity. Estimates of how many we could see range from 100 billion to 2 trillion.</p>${tiles('gal')}</div>
<div class="band"><h2>Four shapes of galaxy</h2><div class="two">
<div><h3>Spiral</h3><p>A flat spinning disc with arms where new stars are born. <a href="#andromeda">Andromeda</a> is one. Many have a bright bar through the middle, like our <a href="#milky-way">Milky Way</a>.</p></div>
<div><h3>Elliptical</h3><p>A smooth ball of old stars with little gas left to make new ones. The largest galaxies are ellipticals, such as <a href="#messier-87">Messier 87</a>.</p></div>
<div><h3>Irregular</h3><p>No clear shape, often because a larger neighbour has pulled it about. The <a href="#large-magellanic-cloud">Large Magellanic Cloud</a> is almost one.</p></div>
<div><h3>Colliding</h3><p>Galaxies crash quite often. The results can be tails, as in the <a href="#antennae">Antennae</a>, or a ring, as in the <a href="#cartwheel">Cartwheel</a>.</p></div></div></div>
<div class="band hue" style="--c:#f7d774"><h2>Looking far is looking back</h2><p class="lead">Light takes time to arrive, so you see everything as it was when the light set out. The bars are squeezed: each equal step to the right is ten times longer ago.</p>
<ul class="scale">${far.map(([n, y, i, t]) => `<li style="--w:#0d0c0b"><span><b>${n.startsWith('MoM') ? n : `<a href="#${i}">${n}</a>`}</b><span>${big(y)} years</span></span><i style="width:${(Math.log10(y) - 1.6) / 8.55 * 100}%"></i><em>Its light left ${t}</em></li>`).join('')}</ul></div>
<div class="band"><h2>Where this comes from</h2><ul class="cred">
<li><b>Black holes:</b> <a href="https://arxiv.org/abs/2612.05617">Gaia BH27 paper</a>, <a href="https://www.dlr.de/en/latest/news/2026/gaia-space-telescope-produces-largest-star-catalogue-to-date/dormant-black-holes-found-thanks-to-gaias-fourth-data-release">Gaia’s 2026 data release</a>, and Wikipedia’s articles on <a href="https://en.wikipedia.org/wiki/Sagittarius_A*">Sagittarius A*</a>, <a href="https://en.wikipedia.org/wiki/Messier_87">Messier 87</a>, <a href="https://en.wikipedia.org/wiki/Cygnus_X-1">Cygnus X-1</a>, <a href="https://en.wikipedia.org/wiki/TON_618">TON 618</a> and <a href="https://en.wikipedia.org/wiki/GW231123">GW231123</a>.</li>
<li><b>Supernovae:</b> Wikipedia’s articles on <a href="https://en.wikipedia.org/wiki/Type_II_supernova">Type II</a> and <a href="https://en.wikipedia.org/wiki/Type_Ia_supernova">Type Ia</a> supernovae, <a href="https://en.wikipedia.org/wiki/SN_1987A">SN 1987A</a>, <a href="https://en.wikipedia.org/wiki/Betelgeuse">Betelgeuse</a>, the <a href="https://en.wikipedia.org/wiki/Crab_Nebula">Crab</a> and <a href="https://en.wikipedia.org/wiki/Veil_Nebula">Veil</a> nebulae and <a href="https://en.wikipedia.org/wiki/RCW_86">RCW 86</a>.</li>
<li><b>Nebulae:</b> <a href="https://www.esa.int/ESA_Multimedia/Images/2024/04/Webb_captures_iconic_Horsehead_Nebula_in_unprecedented_detail">ESA on the Horsehead</a>, <a href="https://noirlab.edu/public/news/noirlab2424">NOIRLab on the Rosette</a>, <a href="https://science.nasa.gov/missions/webb/nasas-webb-reveals-cosmic-cliffs-glittering-landscape-of-star-birth/">NASA on the Cosmic Cliffs</a> and <a href="https://science.nasa.gov/asset/hubble/the-cats-eye-nebula-dying-star-creates-fantasy-like-sculpture-of-gas-and-dust">the Cat’s Eye</a>, <a href="https://lco.global/spacebook/protostar/">Las Cumbres Observatory on baby stars</a>, and Wikipedia’s articles on <a href="https://en.wikipedia.org/wiki/Nebula">nebulae</a>, <a href="https://en.wikipedia.org/wiki/Planetary_nebula">planetary nebulae</a>, the <a href="https://en.wikipedia.org/wiki/Pillars_of_Creation">Pillars of Creation</a> and each nebula.</li>
<li><b>Galaxies:</b> <a href="https://science.nasa.gov/missions/hubble/apocalypse-when-hubble-casts-doubt-on-certainty-of-galactic-collision/">NASA on the Andromeda collision odds</a>, <a href="https://www.esa.int/Science_Exploration/Space_Science/Webb/Webb_gazes_further_back_in_time">ESA on MoM-z14</a>, <a href="https://www.livescience.com/space/how-many-galaxies-are-in-the-universe">Live Science on how many galaxies there are</a>, and each galaxy’s Wikipedia article.</li>
<li><b>Photographs:</b> collected by the <a href="https://github.com/Stellarium/stellarium">Stellarium</a> project. Each page names the photographer and licence. They were converted and, for the 3D views, cleaned of stars, then flattened or given depth.</li>
<li><b>Everything else in 3D</b> is a simulation or a model made for this site, not a picture.</li></ul></div>`;
  const s = sub && $('#s-' + sub); if (s) s.scrollIntoView();
};
