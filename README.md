# Tudi Games

A small, game-like site for the Tudi team and their families, including kids. It is plain HTML, CSS, and JavaScript: no build step and no server. Open `index.html`, or host the folder on GitHub Pages.

The look is a dark control-room display: navy background, Tudi red and cyan glows, and glass panels. Headings use Orbitron. Brand colors are still the variables at the top of `css/styles.css`.

Scores, players, age groups, and avatars stay in this browser for now (`localStorage`). A storage module keeps that behind one API so it can later be swapped for a shared leaderboard.

## Run it

Any static file server works. From this folder:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

You can also open `index.html` directly. The games use ordinary script tags and relative paths, so that works, and so does hosting the folder at a sub-path on a plain static server. The chiller hunt loads Three.js from a CDN, so that one game needs a network connection. Fonts come from Google Fonts and fall back to system fonts offline.

Sound is off until someone turns it on. The choice is remembered on this device.

## Folder structure

```
index.html              Shell, font, and one script tag per game
css/styles.css          All styling. Brand colors live at the top.
js/app.js               Welcome, hub, play runs, leaderboard
js/storage.js           Players, scores, levels, badges, ghost runs
js/difficulty.js        Age-group labels
js/levels.js            Levels 1–10, fair scoring, how-to art
js/avatar.js            Illustrated avatar builder
js/costumes.js          Photo face, costumes, character animation
js/registry.js          Game plug-in list
js/audio.js             WebAudio effects, generated music, read-aloud
js/geo.js               Map projection for branch pins
js/ui.js                Small DOM helpers and the pausable timer
js/games/               One file per game
js/data/trivia.js       Question banks, including picture choices
DESIGN.md               Fun goal, levels, and scoring for each game
manifest.webmanifest    Home-screen install (standalone)
assets/santas/          Boss reference photo and Santa portraits
assets/offices/         Office exterior photos
assets/maps/us.svg      Lower-48 map for Pin the Branches
assets/models/          Drop a chiller-plant .glb here
```

## Add a game

1. Create `js/games/my-game.js`:

```javascript
(function (Tudi) {
  'use strict';
  Tudi.games.register({
    id: 'my-game',
    title: 'My Game',
    description: 'One sentence on the hub card.',
    icon: '🎯',
    tag: 'quick',
    accent: '#3768A0',
    start: function (container, ctx) {
      // ctx.player, ctx.level, ctx.params, ctx.arm, ctx.onFinish({ accuracy, speed })
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Finish';
      button.addEventListener('click', function () { ctx.onFinish(Tudi.score.pack(700, 300)); });
      container.appendChild(button);
      return function cleanup() {};
    }
  });
})(window.Tudi = window.Tudi || {});
```

The home screen has **Play · 8** and **Quick run · 4**. A run alternates quick, brain, and action games. Guess the Tudi Office is parked: set `OFFICE_VISIBLE` in `js/games/guess-office.js` to show it again. Each game opens on an intro card with a picture how-to, the level badge, and Start. The timer starts when Start is pressed and pauses if the app is backgrounded. After the score splash, Next game opens the next intro. A combo builds when a round scores 600 or more (+50 on the run total for each extra step). The run total is saved as **Best run**, and the per-round cumulative totals are kept as a ghost for other players on this device. **Exit to home** stops the run without saving it.

`start` receives `{ player, level, params, difficulty, arm, onFinish }`. `params` is the level row from `js/levels.js`. Call `ctx.arm(seconds, onTimeout)` for the pausable clock. Call `onFinish` once with `{ accuracy, speed }` from `Tudi.score.pack` or `Tudi.score.fromRatio` (accuracy up to 700, speed up to 300, no level multiplier). Set `tag` to `quick`, `brain`, or `action`. Return a cleanup function if you start timers or a renderer.

On a phone, targets are at least 44px, the page avoids sideways scrolling, and game surfaces use `touch-action: none` so drawing, wiring, the map, and the chiller joystick are not stolen by the browser. Add it to the home screen from Safari or Chrome; `manifest.webmanifest` opens it fullscreen.

2. Add one line to `index.html`, next to the other games, **before** `js/app.js`:

```html
<script src="js/games/my-game.js"></script>
```

Add a row for the new id in `js/levels.js` (`params`, `tag`, and `howTo`) so the run and the intro know how to present it. The hub saves the best score per player and a total (the sum of bests).

## Avatars and costumes

New players build an illustrated avatar while they sign up: skin, hair, eyes, brows, mouth, facial hair, glasses, hat, outfit, and background. **Use my photo** takes a picture from the camera or the library, crops it to a circle on this device, and stores a small image with the player. The note in the builder says the photo stays on this device. If storage is full, the save explains that and keeps the illustrated look.

The illustrated head or the photo sits in a costume: Elf, Reindeer, Santa, Snowman, Gingerbread, Penguin, Nutcracker, Tudi Tech, Walking Chiller, Inflatable Yard Santa, Green Monster, or Christmas Tree. The default is the illustrated avatar body. The character shows on intros, score splashes, and as a small mascot during play. The artwork for the illustrated head is [Avataaars by Pablo Stanley](https://avataaars.com/) via DiceBear, vendored in `js/vendor/dicebear-avataaars.js`. The code is MIT; the artwork is free for personal and commercial use. See `js/vendor/LICENSE-dicebear-avataaars.txt`. Older saved avatars still load.

## Levels and scores

Age is a number from 3 to 99. It picks a starting level only: 3–4 start at 1, 5–6 at 2, 7–8 at 3, 9–10 at 4, 11–12 at 5, 13–17 at 6, and 18+ at 7. A 3-year-old and an 8-year-old play different levels. Each score is 0–1000 for the level they are on. Read aloud is off until someone turns it on under Me → Settings or Edit profile. The full age table is in `DESIGN.md`. Each game then keeps its own level from 1 to 10. After a game, the average of the last three scores decides the next level: 800 or more goes up one, under 500 goes down one, and the middle holds. One odd round cannot move it.

The score is accuracy plus speed inside that level, from 0 to 1000. The level is a badge on the intro, the splash, and the per-game leaderboard. A child playing well at level 2 and an adult playing well at level 9 land in the same range. Stars are 1, 2, or 3 from that score. Badges (First Run, Perfect Wire, Santa Spotter, Streak ×5) show on the home screen.

Profile difficulty can hold play in Easy, Normal, Hard, or Expert. Auto follows the stored level. Per-game rows, including level 10 for Wire It Up and Hit the Temp, are in `DESIGN.md` and `js/levels.js`.

Sound is off until a player turns it on. That choice is saved on the player. Effects and a light looping bed are generated in the browser. No audio files are shipped.

## Scores and the leaderboard

The hub keeps the best per game. The leaderboard has an Overall tab (sum of bests), a Best run tab, and a tab per game that shows the skill level. It reads `js/storage.js` only. Ghost runs for the race lane live on the same player record as `ghosts[length] = { rounds, total }`.

Candy Jar Guess is an event on the home grid, outside Play. Each player on this device locks one whole-number guess. The host PIN (default 2026) opens the host screen, where the count of guesses stays hidden until Reveal. Scores use `max(0, 1000 * (1 - |guess-actual| / actual * 2))`. The jar record is `{ id, pin, actual, revealed, guesses }` in local storage. For now guesses combine only on one device; a future backend can collect that same record from many devices.

To move to a shared backend later, replace these functions and keep the same shapes: `listPlayers`, `getPlayer`, `createPlayer`, `updateAvatar`, `updateProfile`, `removePlayer`, `recordScore`, `recordRun`, `ghosts`, `awardBadge`, `leaderboard`. Callers in `js/app.js` are the only UI that uses them. `ghosts` can later return live opponents in the same `{ id, name, avatar, rounds, total }` shape.

## Brand colors

Set these at the top of `css/styles.css`. They match the Tudi site:

- `--tudi-red: #E82429` — logo red. This is the correct swatch in Guess the Tudi Red, and the main button color.
- `--tudi-crimson: #A41935` — darker red, used as a decoy and an accent.
- `--tudi-blue: #3768A0` — accent, and the obvious decoy for the youngest players.

On current browsers the pressed-button shadow and soft red tint follow `--tudi-red` automatically.

## Photos, the map, and the 3D plant

**Guess the Santa.** There is no reference photo. `assets/santas/santa-boss.jpg` is the correct portrait. Decoys are `santa-decoy-1.jpg` through `santa-decoy-12.jpg`. Drop a new file in `assets/santas/` with the next number and the game picks it up; missing numbers are skipped. The grid is shuffled every round. Counts and timers for each level are in `DESIGN.md`.

**Guess the Tudi Office.** `assets/offices/office-tampa.jpg` is the Tampa shop at 5615 E Adamo Dr. The round starts zoomed into the warehouse wall and eases out. The focal point is `originX` / `originY` on that office in `js/games/guess-office.js`. A Pittsburgh photo is not in the set yet: add `assets/offices/office-pittsburgh.jpg` and an `OFFICES` entry (there is a commented example in the file) and it joins the rotation.

**Pin the Branches.** The map is the lower 48 in `assets/maps/us.svg`. Branches, with Census coordinates:

- Pittsburgh — 343 Munson Ave, McKees Rocks, PA 15136 (40.47451, -80.05910)
- Tampa — 5615 E Adamo Dr, Tampa, FL 33619 (27.95214, -82.39114)

Add another by appending to `BRANCHES` in `js/games/pin-branches.js` (`name`, `address`, `lat`, `lon`). Pins are scored by miles from the real point. Younger players get a hint ring and a wider scoring radius. Alaska and Hawaii are not drawn on this map.

**Chiller Plant Scavenger Hunt.** Three.js is loaded from a CDN into a box-room stand-in. Drag to look, WASD or the on-screen pad to move, and tap the glowing parts. To use a real model, export a `.glb` to `assets/models/chiller-plant.glb` and set `CHILLER_MODEL_URL` at the top of `js/games/chiller-hunt.js`. The placeholder machines hide once that file loads. Move the `ITEMS` positions so the hidden parts sit on the model.

**Draw and Guess** is a same-device round: the artist sees a word, hides it, draws, and someone else types the guess. Faster correct guesses score more. Edit `WORDS` in `js/games/draw-guess.js` for your own prompts.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository. The site root should be the folder that contains `index.html` (not a `docs/` subfolder unless you change the Pages setting to match).
2. On GitHub: **Settings → Pages → Build and deployment → Deploy from a branch**.
3. Choose the branch and `/ (root)`, then save.
4. Open the `https://<user>.github.io/<repo>/` URL GitHub shows. Paths in this project are relative, so a project site works without a build.

No install step and no generated files are required.

## Shared play (Firebase, optional)

Without setup, scores and the candy jar live on each device. To share them across phones and iPads:

1. Go to console.firebase.google.com and create a project (turn Google Analytics off).
2. Build > Realtime Database > Create database > pick a location > **Start in test mode**.
3. Copy the database URL (it ends in `firebaseio.com` or `firebasedatabase.app`).
4. Paste it into `DATABASE_URL` in `js/config.js`, save, and publish.

What it shares: the leaderboard, the candy jar (guesses from every phone, one reveal), and Roof Hoist "Race a friend". Photos never leave the device. Test mode lets anyone with the URL read and write, and expires after 30 days; delete the Firebase project after the party.

First thing on party day: open Me > Candy host on the host phone, set a new PIN, and tap Save PIN so every device uses it.

## Scoring rules

Games with a lot of luck or memorising (Santa, Whodunit, Trivia, Pin the Branches, Sketch Reveal, What's Missing) count half on the Overall board and only score on the first try; later tries are practice. The Candy Jar is a bonus and is not in the Overall total. Edit `ONE_TRY` and `WEIGHTS` in `js/levels.js`.
