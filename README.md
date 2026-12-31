# Arjun: Gandiva

A 3D Mahabharat archery game that runs in a browser from one HTML file.
You play Arjun. Walk free across the land, shoot, and pick your arrows back up.

**Created and made by Parikshit Khanna.**
Inspired by the Mahabharat and told with respect. It is not a retelling of the full epic.

**Play it here: https://pkhanna123.github.io/arjun-gandiva/**

![The duel with Karna](pics/karna.jpg)
![Kurukshetra](pics/kurukshetra.jpg)

## Play

Open the link above, or `docs/index.html`, in Chrome or Edge.

| Key | Does |
|---|---|
| W A S D, Shift, Space | walk, run, jump |
| Hold left mouse, release | draw the bow, shoot |
| E | talk, use, pick up arrows |
| 1 to 5 | choose an astra |
| Q | focus (slows time, uses Tej) |
| C / F | dodge / strike with the bow |
| V / K / M / Esc | view / skills / map / pause |

Phones get on-screen buttons.

## What is in it

- Six trials, in order: the Eye of the Bird, the Fish in the Oil (aimed in a reflection), the Altar in Khandava, the Kirata, Jayadratha before sunset, Karna.
- The Chakravyuh: endless waves, with your best wave saved.
- Roaming patrols for free fights.
- Five astras, seven skills, three difficulty levels. The hardest is Atimaharathi.
- Arrows are limited. They stick where they land and you walk over and pick them up.

## Build and test

```
node build.mjs
node tools/serve.mjs
```

Then open `http://127.0.0.1:8141/?q=low&nolock&open`, load `/t.js` and `/test.js` in the console and run `await runTests()`. Every line must start with `ok`.

Picture quality: `?q=low`, `?q=med`, `?q=high`.

Credits for libraries, textures, skies, animation clips and fonts are in `THIRD-PARTY.md`.
