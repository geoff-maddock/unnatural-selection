# Unnatural Selection

A 3D laboratory for building chimeras. Take any body, head, limb, wing, tail or oddity, stretch it, cover it in any skin, infuse it with an element, and choose how it is held on: grown, stitched, stapled, soldered, zipped, glued with slime. Then throw the switch and let it walk, or turn it into a flat picture.

**[Play it here](https://geoff-maddock.github.io/unnatural-selection/)**

`npm install && npm run build` writes `index.html`, a single file that opens straight from disk. GitHub Pages serves that file from `main`, so build before you commit, and every push to `main` updates the game.

Creatures are kept in your browser. The cabinet can copy any of them as a code to paste somewhere else.

## How it works

A creature is a small JSON tree of parts (`src/genome.js`). `assemble.js` turns it into bones and soft shapes, `mesh.js` grows one skin over all of them and cuts it cleanly where two parts meet, and `joins.js` builds the thread, bolts or solder along that cut. Work happens in a worker; dragging shows a coarse skin first and a fine one when you stop.

| File | What is in it |
| --- | --- |
| `parts.js` | The shelf: every part, built from bones, flesh, horn and feathers |
| `skins.js`, `gl.js` | Skins, patterns, elements, and the shader that paints them |
| `joins.js` | Fourteen ways to attach things |
| `anim.js`, `fx.js` | Walking, flapping, looking about, flames, drips and sparks |
| `plates.js`, `gif.js` | Engraving, bestiary page, card, sprite sheet, X-ray, sticker |
| `text.js` | Field notes, traits, orders |
| `sound.js` | Lab noises, and a voice made from the creature's heads and size |
| `export.js` | GLB with a skeleton, STL for printing |
| `main.js`, `style.css` | The lab itself |

## Adding a part

Add an entry in `parts.js`, then `npm run shelf` to photograph the shelf again (needs Playwright), then build.

## Checks

`node tests/hands.cjs` and `node tests/hands.cjs phone` play the built page with a mouse and with touch. `node tests/ui.cjs W H out.png 'code'` takes staged screenshots. `node tests/many.mjs` builds many random creatures and looks for broken geometry.

## Color and varieties

`src/coats.js` holds the named coats (color and pattern, never material), the builds for each kind of part, and the default colors of claws, noses and teeth. `Gn.vary` rolls another of the same part. After adding a coat run `npm run shelf` to photograph it.
