# solar-explorer

Kids learning tool for solar system

An interactive 3D atlas of the solar system and deep space: the Sun, 8 planets, 5 dwarf planets and 465 moons, plus black holes that bend starlight, step-by-step supernovae, nebulae you can fly into, 3D galaxies and a star map of all 88 constellations. It says every name aloud, reads short texts to children, has a picture game and a stamp-collecting passport, tells the story of three space missions, shows the International Space Station in 3D, works out your age, weight and jump on other planets, lets you build a planet and see if anything could live there, has a calm bedtime trip, and shows which planets and constellations are up tonight. It can be installed on a phone and used without internet.

## Run it

It is a static site. It has to be served over HTTP, because opening `index.html` straight from disk blocks the data files.

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. A browser with WebGL 2 is needed for the 3D views.

**After changing any file, run `python3 tools/build_sw.py .`** It lists the files with their fingerprints in `sw.js`. Without it, people who visited before keep seeing the old files. The new version shows up the second time they open the site.

## Host it on GitHub Pages

In the repository, open Settings, then Pages, choose "Deploy from a branch", and pick `main` and `/ (root)`. All paths are relative, so it works from a project address such as `https://<user>.github.io/solar-explorer/`.

## Files

| Path | What it holds |
| --- | --- |
| `index.html`, `style.css` | Page shell and styles |
| `worlds.js` | Facts for the Sun, planets, dwarf planets and main moons |
| `pages.js` | Fact panels, moon catalogue, Compare and Beyond pages |
| `deep.js`, `deep3d.js` | Text and 3D scenes for black holes, supernovae, nebulae and galaxies |
| `sky.js`, `sky.json`, `sky/` | Constellations: facts and 3D scenes, star positions and distances, figure drawings |
| `earth.js`, `plates.json` | The Earth tab: text, tools and 3D scenes, and the plate boundary map |
| `voice.js`, `say.js`, `say.mp3` | Speaker buttons: how each name sounds, and all the recordings in one file. To change one, edit `tools/names.txt` and run `tools/build_say.py` |
| `read.js`, `read-0.mp3` to `read-13.mp3`, `talk.mp3` | "Read to me": the short texts for children, when each sentence starts, and the recordings. To change one, edit `tools/read.txt` and run `tools/build_read.py` |
| `missions.js` | The International Space Station, Apollo 11, Voyager 2 and Perseverance, told step by step in 3D |
| `tex/iss.bin`, `tex/iss.webp` | The station: one packed mesh with the part and the arrival year of every corner, and its picture. Made from NASA's model by `tools/build_iss.mjs`, read by `packed` in `missions.js` |
| `take.js` | Your age on other planets, the backup code for the passport, and the page about installing the site |
| `lab.js` | Weight and jump, Build a planet (up to 12 are kept in the browser; `paint` holds the colours a child picks; temperature and air rules are in `judge`), and Bedtime mode |
| `read-bed.mp3` | The bedtime story with its music, made by `tools/build_read.py` from `tools/bed.txt` |
| `sw.js`, `manifest.json`, `icons/` | The home screen app and offline use. `sw.js` is written by `tools/build_sw.py` |
| `fonts/` | Sofia Sans and Sofia Sans Extra Condensed (SIL Open Font License, see `fonts/OFL.txt`) |
| `fun.js` | The game "Name that world" and the space passport. Scores and stamps stay in the browser |
| `tonight.js` | Tonight's sky for a chosen city: positions of the Sun, Moon and planets, the panel and the view |
| `app.js` | Orbits, globes, routing and search |
| `moons.json`, `stars.json` | Moon orbits and discoveries, background stars |
| `tex/`, `sm/`, `img/`, `deep/` | Globe maps, small maps, thumbnails, deep-space photos |
| `vendor/` | three.js 0.186.1 (MIT) |
| `tools/` | `build_sw.py` is needed after every change. The rest are the one-off scripts that made the images and data. They use fixed paths and source files that are not included, so they need editing before they will run. |

## Credits and licences

Images and data come from many sources with different terms, including CC BY 3.0, CC BY 4.0 and CC BY-SA 3.0. Each object's page in the site names its image source, and the Beyond and Deep space pages list the rest. Keep those credits if you share or reuse the site.

- Moon data: NASA/JPL Solar System Dynamics, through Wakusei Planets (MIT)
- Globe maps: NASA, JPL, USGS, Solar System Scope (CC BY 4.0), NestaEric (CC BY 4.0), Askaniy Anpilogov (CC BY 3.0), ItzImcool (CC BY 4.0)
- International Space Station model: [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources) (the IGOAL model), simplified
- Deep-space photos: collected by the Stellarium project; photographers and licences are in `deep.js`
- Stars: Yale Bright Star Catalogue
- Constellations: `sky.json` combines figure lines from Stellarium's "modern" sky culture and stars from the HYG database, both CC BY-SA 4.0, so the combined file is CC BY-SA 4.0 too. The drawings in `sky/` are by Johan Meuris for Stellarium, resized and turned to WebP, under the Free Art License 1.3
- Plate boundaries: `plates.json` is made from Peter Bird's PB2002 model (2003), converted by [Hugo Ahlenius, Nordpil](https://github.com/fraxen/tectonicplates), under the Open Data Commons Attribution License
- Pronunciations: Wikipedia's tables of moons and star names, and the constellation guides of Sky & Telescope and the International Astronomical Union. The voice is computer-made with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0)

NASA, ESA and the image authors do not endorse this site.
