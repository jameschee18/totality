# Totality

A short top-down narrative game adapted from the short story *Totality*. One playthrough, roughly 10–15 minutes. No build step, no backend, no external art or audio files — every image is drawn with Canvas and every sound is synthesised with the Web Audio API.

## Run

**Option A — open the file**

Double-click `index.html`, or drag it into a browser. All scripts are classic scripts, so it runs directly from `file://`.

**Option B — local server**

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Controls

| Key | Action |
| --- | --- |
| WASD / arrow keys | Walk |
| A / D (ending) | Walk as the girl at the Wall |
| E | Look / interact / advance text / press the stamp |
| Space | Advance text; press the stamp; at the Count, rush him |
| Enter | Start / advance |
| M | Mute / unmute |
| Click | Move the stamp to the pointer and press it; hold a side of the tram panel to brace; Play again on the end screen |

The **Sound on / Sound off** button in the top-right corner also toggles audio. The tracker HUD pulses and chimes while John is confirmed; during the eclipse it fades out and does not return.

Three moments ask for a hand rather than a keypress. In the **Registry**, you steer the stamp with WASD / arrows (or click) and press it inside the marked box on each page. On the **tram**, the car leans and you keep the marker in the gold zone with A / D or by holding click. Neither can block the story: a missed stamp is simply tried again, and the tram steadies itself after a few seconds.

Below the sound button, a ruled **FROM THE WALL** scale always shows the current distance to the Wall: west of it in **W**, east of it in **E**, with the gold marker centred at zero. It stays visible even after John's tracker dot is gone, and it is omitted on the title and ending cards.

## Structure

```
index.html          page shell, canvas, mute control
main.js             boot
core/
  engine.js         scene manager, game loop, fades
  input.js          keyboard and pointer state
  audio.js          Web Audio bells, ticks, thuds, noise, drone
  draw.js           drawing and text helpers
  ui.js             dialogue box and pages
  player.js         movement, collision, player figure
  hud.js            tracker dot, chime, signal loss and wall-distance scale
  atmos.js          rain streaks and haze
data/
  dialogue.js       all dialogue, captions and audit pages
scenes/
  title.js          title screen
  solis.js          Act 1 apartment (stage dispatcher)
  solis-street.js   Act 1 platform and Warden
  solis-tram.js     Act 1 tram ride
  registry.js       audit minigame and the eclipse onset
  eclipse.js        Act 2 frozen terrace
  border.js         Act 3 Wall, sign and Sentinel
  silos.js          Silos streets, school and girl
  count.js          the Count and the choice
  ending.js         dawn, bulletin, log and the Wall
```

Scenes register themselves with `T.register(id, scene)` and share a small global namespace `T`. Scenes implement `enter(params)`, `update(dt)` and `draw(ctx)`; `T.go(id, params)` starts a fade transition. `T.ui.show(pages)` opens a text box and pauses movement.

## Status

Complete. The playable sequence covers all six phases:

1. **Solis** — waking at 6:08, the 6:10 confirmation, the apartment, the platform, the tram.
2. **Registry** — tracker map and the seven-page audit; Stock does not reconcile.
3. **Eclipse** — the light goes, the chimes stop, the tracker dies, the children chant east.
4. **Border** — the SOLIS / SILOS sign and the Sentinel at the Wall.
5. **Silos** — the school, the girl, the cart, and the Count's choice.
6. **Ending** — dawn, the bulletin, the Registry log, and the girl at the Wall.

Play again returns to the title from the end screen.
