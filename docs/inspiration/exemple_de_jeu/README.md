# exemple_de_jeu — tiles & sprite analysis

Analysis of [`../exemple_de_jeu.png`](../exemple_de_jeu.png). Reference only, not shipped.

- `native.png`: screenshot downscaled to its native 176×176 (source is ×3)
- `grid_x6.png`: native ×6 with the 16 px tile grid and col/row indices
- `sprites_x6.png`: crops of every sprite / object listed below

## Grid

- Native resolution **176×176 = 11×11 tiles of 16×16** (same size as avatars).
- Terrain is tile-aligned; characters are **not** (free pixel positions).
- Background is pure black `#000000`; there is no fill inside terrain.

## Terrain palette

Original colors; in game they become catppuccin + ramps (dirt `maroon-deep` / `peach-dark`, grass `green-dark` / `green`, embers `peach*`), see [catppuccin-mocha](../catppuccin-mocha/README.md).

| color                                   | use                                     |
| --------------------------------------- | --------------------------------------- |
| `#51371b`                               | dirt, dark (most dots)                  |
| `#9e6c34`                               | dirt, light (top-left of a dirt clump)  |
| `#268d11`                               | grass, dark (stems, under-line)         |
| `#56de26`                               | grass, light (surface line, blade tips) |
| `#dfa229` `#b9640d` `#803900` `#e5ac2d` | embers / lava strip                     |

## Tile types

Terrain is drawn as **outlines**: a dirt strip only along the edges facing empty
space, solid areas are hollow (black inside).

| tile                     | look                                                                                                                                                                                                                                                                                         |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **grass top**            | surface line at the tile's top row (y+0), light/dark alternating `GgGgGG…`; a dark `g` row just below; blades 2–4 px tall poke **up into the tile above** (≈ every 3–6 px, light tip on a dark stem); scattered 1–2 px dirt clumps (`D` over `d`) fill the next ~10 rows, sparser going down |
| **wall**                 | 8 px wide strip of dirt clumps on the half of the tile next to the empty side (left half if open on the left, right half if open on the right); pattern repeats every 16 rows, so it tiles vertically                                                                                        |
| **bottom**               | same clumps in the bottom ~8 rows of the tile, denser at the very bottom; closes hollow shapes                                                                                                                                                                                               |
| **inner corner / slope** | the bottom-middle structure (cols 4–5, row 9) joins wall and bottom with a diagonal of clumps                                                                                                                                                                                                |
| **embers / lava**        | 3 dotted orange rows on the last rows (y 170, 172, 174), alternating dash lengths; a hazard at the bottom of the screen                                                                                                                                                                      |
| **floating island**      | single grass-top tile with dirt clumps hanging below and no walls (col 7 row 2, col 10 row 2)                                                                                                                                                                                                |

### Tilemap (col 0–10 → right, row 0–10 ↓)

```
   0 1 2 3 4 5 6 7 8 9 10
0  H H H H H . . . . . .     H  HUD
1  . . . . . . . . . . .     ^  grass top
2  . . . . . . . ^ . . ^     [ / ]  wall, dirt on left / right half
3  . . . . . . . . . . .     _  bottom edge
4  . . . . ^ ^ ^ ^ . . ^     L  bottom + wall corner
5  . . . . . . . . . . [     /  diagonal joint
6  ^ ^ . . . . . ^ ^ . [     ~  embers / lava
7  . ] . ^ ^ . . [ ] . [
8  . ] . [ ] . . L L . [
9  _ L . [ / / . . . . [
10 ~ ~ ~ [ . ^ ^ ^ ^ ~ ^
```

Hollow shapes: cols 0–1 (ledge plus a right wall dropping to row 9), cols 3–4 (box whose
right wall joins the bottom floor through a diagonal), cols 7–8 (closed hollow box,
grass on top, walls on both sides, bottom at row 8).

## Sprites & states

Coordinates are native pixels (bbox, inclusive). Feet rest on a grass line at
`y = 16·row` (e.g. y=63 → standing on the row-4 grass).

| #   | sprite                                    | bbox (x, y)      | cell | state                                                                   |
| --- | ----------------------------------------- | ---------------- | ---- | ----------------------------------------------------------------------- |
| 1   | HUD avatar (brown spiky hair, green eyes) | 0–15, 0–15       | 0,0  | local player portrait                                                   |
| 2   | orange hair, green shirt (avatar ref #0)  | 149–155, 1–14    | 9,0  | **jumping / airborne**, running pose, facing left                       |
| 3   | robot (ref #3)                            | 106–110, 16–31   | 6,1  | **flying**, jetpack flame (orange) under the feet                       |
| 4   | purple cap (ref #4)                       | 72–79, 50–63     | 4,3  | **idle/aiming**, standing, **facing right**, arm out with gun           |
| 5   | dark skin bald (ref #6)                   | 133–140, 50–62   | 8,3  | **falling** off the platform edge, running pose, arm out                |
| 6   | knocked-out player                        | 163–174, 59–63   | 10,3 | **dead / KO**, lying flat (5 px tall) on the grass                      |
| 7   | brown spiky (ref #1)                      | 32–42, 96–109    | 2,6  | **wall slide**, back to the wall on its left, legs bent, shooting right |
| 8   | yellow skin, top hat (ref #7)             | 102–111, 96–109  | 6,6  | **wall slide / wall jump**, back to the wall on its right, facing left  |
| 9   | blond, white shirt, red tie (new)         | 163–172, 146–159 | 10,9 | **shooting** left, white muzzle flash, standing                         |

Takeaways for the player sprite:

- Sprites are **mirrored** to face right (#4, #7); the base sheet faces left.
- Needed states: idle, run (stride legs), jump/fall, wall-slide, shoot (arm + gun
  sticking out 3–4 px past the 16 px frame), jetpack/fly, dead (lying, rotated 90°).
- Arms only show up while shooting/running (1–2 px of skin/sleeve), so `drawArms` is pose-dependent.

## Other objects

| object                                     | bbox           | notes                                                                                           |
| ------------------------------------------ | -------------- | ----------------------------------------------------------------------------------------------- |
| grey gun, green lights + green `+` sparkle | 82–93, 49–63   | weapon pickup on the ground (green = available?)                                                |
| grey gun, red lights                       | 18–29, 83–95   | same weapon, red lights (empty / cooldown / armed?)                                             |
| projectile trail                           | 61–159, ~88    | white line moving right, fading dashes at the tail, grey impact sparks on the wall at x≈155–159 |
| striped crate (orange / white / grey bars) | 83–93, 137–143 | chest or jump pad, sitting on the hollow box at col 5 row 8                                     |
| white crown / castle icon with grey base   | 163–173, 21–31 | goal / objective pickup on the floating island at col 10 row 1                                  |

## HUD (row 0, cols 0–4)

- 16×16 portrait, then a 1 px white vertical separator.
- `LIFE` label (white, ~5 px pixel font) over 4 pips: 2 full, 1 dimmed, 1 empty outline.
- `SCORE` label over `4321` in grey `#606060`.
- White underline at y≈14 running from x=0 to 79, with a gap under the portrait.
