# Unnatural Selection

A 3D laboratory for building chimeras. Take any body, head, limb, wing, tail or oddity, stretch it, cover it in any skin, infuse it with an element, and choose how it is held on: grown, stitched, stapled, soldered, zipped, glued with slime. Then throw the switch and let it walk, or turn it into a flat picture.

**[Play it here](https://geoff-maddock.github.io/unnatural-selection/)**

[![Night Trawler, an anglerfish on striped tentacles, dripping slime on a brass laboratory table](docs/share.jpg)](https://geoff-maddock.github.io/unnatural-selection/)

## Things that have been built

| | | |
| --- | --- | --- |
| ![Leobeast: a lion's head with its brain showing, a green fish's body, one human hand and a peacock's tail](docs/leobeast.jpg) | ![Landlord: a snail with a grinning human head, a chimney and a shell held on with slime](docs/landlord.jpg) | ![Lampmoth: a desk lamp for a head, moth wings and piston legs](docs/lampmoth.jpg) |
| **Leobeast**, one press of Surprise me | **Landlord**, a starter | **Lampmoth**, one press of Surprise me |
| ![Crocaero: a horned wooden crocodile head, a feathered body, a turtle on its back and red elephant legs](docs/crocaero.jpg) | ![Hothouse: a cactus with two flytrap heads, a sunflower that has an eye, and fern wings](docs/hothouse.jpg) | ![Anglerling: an anglerfish and a goat sharing a pink body, with cutlery along the spine and a candelabra](docs/anglerling.jpg) |
| **Crocaero**, one press of Surprise me | **Hothouse**, a starter | **Anglerling**, one press of Surprise me |
| ![Chimera: lion, goat and snake with bolted bat wings](docs/chimera.jpg) | ![Vitrine: a goat of clear flesh with its bones and organs showing](docs/vitrine.jpg) | ![Night Trawler seen from the side](docs/night-trawler.jpg) |
| **Chimera**, the original | **Vitrine**, clear flesh and organs | **Night Trawler**, a starter |
| ![Hydra: five snake heads on one scaly green body](docs/hydra.jpg) | ![Dragon: red scales, horns and wide bat wings](docs/dragon.jpg) | ![The Dreamer Below: an octopus-headed figure with wings and claws](docs/dreamer.jpg) |
| **Hydra**, one of sixteen starter monsters | **Dragon**, a starter monster | **The Dreamer Below**, a starter monster |
| ![A tiger standing, with black stripes on orange](docs/tiger.jpg) | ![A bay horse with a black mane and tail](docs/horse.jpg) | ![An eagle owl with orange eyes and ear tufts](docs/owl.jpg) |
| **Tiger**, one of thirty real animals | **Horse**, before anybody does anything to it | **Owl**, a real animal |
| ![A red fox with black legs and a white-tipped tail](docs/fox.jpg) | ![A lion with a full mane](docs/lion.jpg) | ![A monarch butterfly with orange wings](docs/butterfly.jpg) |
| **Fox**, a real animal | **Lion**, a real animal | **Butterfly**, a real animal |
| ![Griffin in a crown, a yellow cape, pearls and bird-sized slippers](docs/worn-griffin.jpg) | ![Minotaur in a boater and a jumper, holding a parasol](docs/worn-minotaur.jpg) | ![Chimera in a fez, a ruff, a waistcoat and a red nose](docs/worn-chimera.jpg) |
| **Griffin**, dressed as Royalty | **Minotaur**, off to the Seaside | **Chimera**, joined the Circus |
| ![Griffin painted as a night sky with a purple cloud and glowing stars](docs/painted-griffin.jpg) | ![Hydra covered in handprints, a sun and a smile](docs/painted-hydra.jpg) | ![Chimera painted black with a glowing skeleton](docs/painted-chimera.jpg) |
| **Griffin**, painted as a Night sky | **Hydra**, covered in Finger paints | **Chimera**, painted as a Skeleton |

## The lab

| | |
| --- | --- |
| ![The shelf of heads beside a chimera on the table](docs/lab-parts.jpg) | ![A diagram of how a hippogriff's parts are joined](docs/lab-shape.jpg) |
| Take parts off the shelf | See how they connect, and move them |
| ![Four creatures meeting in a ring with a brass fence](docs/lab-pen.jpg) | ![The Video panel beside a close-up of a flytrap creature](docs/lab-video.jpg) |
| Let them loose together in the Pen | Film them |
| ![The Wardrobe beside a hippogriff in a bowler, necktie and boots](docs/lab-wardrobe.jpg) | ![The Paint panel with twenty stamps beside a hippogriff painted with flowers](docs/lab-paint.jpg) |
| Dress them, if you like | Paint on them, by hand or with a design |

`npm install && npm run build` writes `index.html`, a single file that opens straight from disk. GitHub Pages serves that file from `main`, so build before you commit, and every push to `main` updates the game.

Creatures are kept in your browser. The cabinet can copy any of them as a code to paste somewhere else.

## How it works

A creature is a small JSON tree of parts (`src/genome.js`). `assemble.js` turns it into bones and soft shapes, `mesh.js` grows one skin over all of them and cuts it cleanly where two parts meet, and `joins.js` builds the thread, bolts or solder along that cut. Work happens in a worker; dragging shows a coarse skin first and a fine one when you stop.

| File | What is in it |
| --- | --- |
| `parts.js` | The shelf: every part, built from bones, flesh, horn and feathers |
| `monsters.js` | The starter monsters in the Cabinet, from Dragon to Old Stump |
| `animals.js`, `wild.js` | Thirty real animals in the Cabinet, from Dog to Butterfly, and the parts shaped for them |
| `strange.js` | More of the shelf: the parts that were never animals |
| `skins.js`, `gl.js` | Skins, patterns, elements, and the shader that paints them |
| `joins.js` | Fourteen ways to attach things |
| `organs.js` | Hearts, lungs, a goldfish and the rest, and the bones inside clear flesh |
| `serums.js` | Mutations: how far a dose travels through the joins, and what grows because of it |
| `paint.js`, `stamps.js`, `painter.js` | Painting on skin: strokes and how they are laid on, the stamps, and the Paint panel with its ready-made designs |
| `wear.js`, `clothes.js`, `wardrobe.js` | Clothes: how a body is measured and cloth is cut to it, the pieces and outfits, and the Wardrobe panel |
| `anim.js`, `fx.js` | Walking, flapping, looking about, flames, drips and sparks |
| `plates.js`, `gif.js` | Engraving, bestiary page, card, sprite sheet, X-ray, sticker |
| `text.js` | Field notes, traits, orders |
| `sound.js` | Lab noises, and a voice made from the creature's heads and size |
| `help.js`, `coach.js` | The words of the help, and the walkthrough, guide, settings and tips that show them |
| `export.js` | GLB with a skeleton, STL for printing |
| `film.js`, `films.js`, `pack.js` | Videos: the recorder and its panel, the six films, and the MP4, WebM and GIF writers |
| `main.js`, `style.css` | The lab itself |

## Adding a part

Add an entry in `parts.js`, then `npm run shelf` to photograph the shelf again (needs Playwright), then build.

Parts that were never animals go in `strange.js`, with a `kind` (`plant`, `furniture`, `instrument` or `kitchen`). The kind gives them their heading in the Parts panel and their notes, and lets the Household mood pick them. Hard and thin pieces such as strings, tines and petals are drawn as solid shapes on top of the skin, each in a color zone: 1 second color, 3 dark, 4 ivory, 5 metal. All of them can be changed in the Color panel. A leg that doesn't reach its full length when standing says so with `reach`. `node tests/strange.cjs [desktop|phone]` tries them with real clicks.

To add a real animal, add a line to `animals.js`: its name, a note, how it is put together, and its Latin name. `breed` in `genome.js` recognizes one that has not been changed, so its notes and tag say what it really is until somebody operates on it.

## The views under Shape

`src/views.js` draws the row at the top of Shape and four of its five views: the diagram (`tree`), the list, the flat map and the sizes. The sliders are still in `main.js`. What they do to a creature is in `src/rig.js`, which knows nothing about the page: `refuse` says why a part cannot go somewhere, `put` and `swap` move parts and keep their size, `split` turns a pair into a left and a right (`flip` marks the mirrored one), and `slide` turns a point on the flat map into a place on the host, with snapping. In the diagram, `plan` lays the cards out by where each part really sits, and wide rows are split.

Parts can carry `lock` and `hide`, which are saved and shared. `held` in `genome.js` says whether chance has to leave a part alone, and `keepLocked` carries locked parts over to a new random creature. `veil` in `assemble.js` leaves out what is hidden. Show alone is `only` on the engine and is never saved. `node tests/hide.mjs` checks these without a browser, and `node tests/views.cjs [desktop|phone] [tree|list|map|care]` works through the views by hand.

## Adding a feature

Update the in-game help in the same change. All of its words are in `src/help.js`: add or extend a page in `GUIDE`, raise `REV` and give the page that number as `since` so returning players see a New mark, and add a tip if there is a new tool. `node tests/help.cjs desktop cover` fails if a tool, a panel heading, a group of parts, a top button or a kind of drawing is not explained, or if the help points at something that is gone.

## Checks

`node tests/help.cjs [desktop|phone] [cover|walk|walk2|leave|start|again]` checks the help and goes through the walkthrough by hand.

`node tests/keep.cjs [phone]` checks keeping, saving over and Keep as new.

`node tests/heads.mjs` builds every starter and checks that each one's eyes sit on its heads, however the necks lean.

`node tests/wear.cjs [phone]` works the Wardrobe and the New button by hand. `node tests/outfits.mjs [1/3]` puts every piece and outfit on every starter and some random creatures (or a share of them, to run several at once).

`node tests/hands.cjs` and `node tests/hands.cjs phone` play the built page with a mouse and with touch. `node tests/ui.cjs W H out.png 'code'` takes staged screenshots. `node tests/many.mjs` builds many random creatures and looks for broken geometry.

`node tests/film.cjs [desktop|phone] [play|save|undo]` runs every film to its end, saves real files and checks them, and checks that nothing about the creature or the lab has changed afterward.

## Paint

`part.paint` is a list of strokes: the tool, colors, finish and size, and the points it went through. A point is kept as how far along the part it was and how far out, so paint stays put when the part is moved, stretched or bent, and a whole design fits in a link. `Paint` in `paint.js` lays the strokes into a grid of small cubes that only exist where there is paint, each part having its own, so paint never leaks from a wing onto the flank behind it. The shader looks each spot up in that grid (`coat` in `gl.js`), which is why fur, feathers, scales and clear flesh all take paint the same way. Drawing by hand updates only the cubes under the brush. A whole part in one color takes no cubes at all.

To add a stamp, add a line to `stamps.js`. To add a design, add a block to `design` in `painter.js` and its name to `DESIGNS`.

`node tests/paint.cjs [phone]` tries every brush and design by hand, then undo, reshaping, links and saved models.

## Clothes

`G.wear` lists what a creature has on, and it is absent until somebody dresses it. Each piece keeps its kind, colors, pattern, size, a small offset, and optionally the part it was put on. `dress` in `wear.js` runs after the skin is finished: it measures the real surface, cuts each piece to fit, hangs loose cloth on bones of its own and flattens the fur underneath. The creature's own skin, traits and codes are never touched.

To add a piece, add a `W(...)` line to `clothes.js`, then run `node tests/bake.mjs wears` for its shelf picture.

## Videos

The Video tool plays a film on the stage, then draws it again frame by frame into a file, so a slow computer takes longer but drops nothing. `film.js` holds `Reel`, the clock a film runs on: `shot` places the camera, `cue` does something once, `each` does something every step, `text` puts words over the picture, and `undo` puts things back. A film in `films.js` is a function that fills in a reel. To add one, give it an entry in `FILMS`, a function, and a line in the help. Sounds are written down while the frames are drawn (`S.tape` in `sound.js`) and mixed afterward. MP4 and WebM are encoded by the browser and wrapped by [mediabunny](https://mediabunny.dev) (MPL-2.0). GIFs are written by `pack.js`.

## Pictures and link previews

The pictures above are in `docs/`. `node tests/photos.cjs [name ...]` takes them again from the built page (needs Python with Pillow). `docs/share.jpg` is the picture shown when somebody shares the link. It is named in the `og:` and `twitter:` tags and in the JSON-LD at the top of `src/index.html`, with full addresses, because sites that show previews don't follow relative ones.

## The Pen

`src/pen.js` puts up to six creatures (five on a phone) in one ring. Each has its own `Creature`, its own `Life` and its own set of shader values (`ownU` in `gl.js`). What they do is a set of small scripts written as generators, such as `*sniff`, `*fight` and `*court`, stepped once a frame. `choose` picks the next one from a creature's traits, how tired it is, and `feel(a, b)`, which starts from parts, elements and temperament (`chem`) and shifts with everything that happens. Opinions and the last group are kept in the browser. The lines in the keeper's log are in `src/pentext.js`. Poses such as bowing, rearing, crouching and lunging are the `aim` values in `Life`.

`node tests/pen.cjs 6 chimera,mothbear` lets a group loose for six minutes without drawing and reports what happened, `node tests/penhands.cjs [phone]` clicks through it, and `node tests/penshot.cjs` photographs a staged moment.

## Color and varieties

`src/coats.js` holds the named coats (color and pattern, never material), the builds for each kind of part, and the default colors of claws, noses and teeth. `Gn.vary` rolls another of the same part. After adding a coat run `npm run shelf` to photograph it.

## Clear flesh and organs

A part is see-through when it wears the `clear` skin or has the Glass serum in it; `clearOf` in `serums.js` says how much. The shader leaves clear flesh out of the solid pass and draws it afterward over whatever is inside, using the same surface. `skeleton` in `organs.js` puts bones in clear bodies, heads, limbs and tails. Organs are ordinary parts in the category `organ` with `orient:'in'`: they sit between the spine and the skin at `depth` (0 is the middle, 1 the skin) and are scaled to the room there. They are not built while the flesh around them is opaque. `stock` in `genome.js` adds the usual set the first time a body or head turns clear and marks it `st`, so organs you take out stay out. `assemble(G, true)` is the light version the page uses for placing and picking; the workers build the full one. `node tests/insides.cjs [desktop|phone] [1|2]` tries all of it with real clicks.

## Mutations

`G.serums` holds what has been injected: which serum, where, how much, and whether it spreads, stays in one part or covers everything. `travel` walks the joins from the injection site (`PASS` says how much each join lets through), `dosed` changes the parts it reaches, and `growths` adds the extra heads, eyes and crystals as parts marked `v`, which exist only while the creature is built. Quills and drips are made in `erupt` in `assemble.js`, and the surface changes are in the shader in `gl.js`. `node tests/serums.mjs` builds every serum on every specimen, and `bash tests/look.sh out.jpg 3 'chimera|melt:.6|spread'` photographs any mix.
