# Arjun: Gandiva

## [Play Arjuna • The Mahabharata](https://pkhanna123.github.io/arjun-gandiva/saga/)

![Krishna drives Arjuna's chariot at Kurukshetra](docs/saga/courser.webp)

### [Enter the Day 14 battle](https://pkhanna123.github.io/arjun-gandiva/saga/?battle=14)

Ride through the front line, bring water to the horses, get past the elephant guard and break through to Jayadratha before sunset. Lord Krishna gives on-screen guidance in English or Hindi. Choose **हिन्दी** during play to switch.

| Action | Mouse or touch | Keyboard |
|---|---|---|
| Shoot | Tap a warrior. Hold for a stronger shot. | Tab to select, hold and release Enter |
| Steer | Hold the left or right arrow | A / D or left / right arrows |
| Guard | Press Guard when the red warning appears | Space |
| Volley | Land three hits and press Volley | V |
| Pause or retry | Press the pause button | P or Escape |

The 3D battle requires WebGL. It is an alternate route through Chapter 15. Complete either the battle or the original chariot race to progress. The two routes share a best score. On the battle results screen choose **Complete chapter** to save and continue.

The four encounters condense the journey into a timed game. The [Gita, chapter 1](https://www.vedabase.net/bg/1/) describes the white horses and the emblem of Hanuman. The water episode draws on [Drona Parva, section XCVIII](https://wiswo.org/books/_resources/book-reference-pdfs/Ganguli-1896-The-Mahabharata.pdf#page=2785). The tactical instructions and game dialogue are original.

## Story campaign

A 20-chapter adventure by Parikshit Khanna. Follow the story from the wooden bird to the final ascent, or choose any chapter from the map.

- Take aim at the golden fish, guard the herds of Virata and face Karna.
- Escape the house of lac, build irrigation channels for Indraprastha and solve the Yaksha’s riddles.
- Align the Chakravyuha, race against sunset with Krishna and face Duryodhana in a mace duel.
- Rebuild after the war, escort the royal horse and make the final climb with Yudhishthira.

Use a mouse or touch. The journeys also support arrow keys. The best score for each chapter stays in the current browser. Go to **Chapters** to replay a mission.

[Practice archery](https://pkhanna123.github.io/arjun-gandiva/saga/Arjuna-Training.html) · [Play the original six 3D trials](https://pkhanna123.github.io/arjun-gandiva/)

The campaign in `docs/saga/` runs as static HTML, CSS and JavaScript. Serve that folder or open its `index.html` with the surrounding files intact. Three.js r160 is included under [MIT](docs/saga/Three-LICENSE.txt). The campaign uses original AI-generated landscape art and procedural game graphics. Its trials are an abridged interpretation of the [Mahabharata](https://sacred-texts.com/categories/mahabharata), with imaginative gameplay and paraphrased dialogue. The numbering is for this game.

## Original free-roam game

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

