# darkworld_mini — avatar reference

Frames extracted from [`../darkworld_mini.gif`](../darkworld_mini.gif) (credits: thisisellian).
Reference only, not shipped. This is the target style for `src/generator/AvatarPainter.ts`.

The GIF is **not an animation**: it is 8 distinct characters, each 16×16
(upscaled ×5 in the GIF), cycled at 200 ms. Same grid as `AVATAR_SIZE`.

![spritesheet](./spritesheet_x8.png)

- `frame_N.png`: native 16×16 frames
- `spritesheet.png` / `spritesheet_x8.png`: all 8 frames side by side
- [`pixelmap.md`](./pixelmap.md): palette + per-pixel ASCII map of each frame

## Shared template (x, y; origin top-left)

Characters face **left** (eyes on the left of the head, hair mass on the right).

| part       | pixels                                          | notes                                                   |
| ---------- | ----------------------------------------------- | ------------------------------------------------------- |
| head       | `x 6..10, y 3..7` (5×5)                         | skin; hair covers top rows / right column(s)            |
| eyes       | `(6,5)` and `(8,5)`, often also `(6,6)`,`(8,6)` | 1px, 2px vertical, or bicolor (dark top / light bottom) |
| neck       | `(8,8)`                                         | skin darkened (`#ffc39f` → `#f3a07c`)                   |
| torso      | `x 7..9, y 9..11` + `(7,12)`,`(8,12)`           | shirt; column `x=7` rows 9–10 is a lighter highlight    |
| belt/pants | `(9,12)`, `x 7..9, y 13`                        | pants color                                             |
| legs       | `(7,14..15)`, `(9,14..15)`                      | pants color; nothing on row 1 or below 15               |

Rows 0–2 and columns 4–5 / 11–12 are free space for hair, hats and accessories.

## Variations seen

| #   | hair / head                                    | face                                                   | shirt / pants      |
| --- | ---------------------------------------------- | ------------------------------------------------------ | ------------------ |
| 0   | orange long hair + ponytail down to `y 10`     | white glasses spanning `x 5..10`, red earring `(10,8)` | green / dark grey  |
| 1   | brown spiky (tufts on row 1)                   | green bicolor eyes                                     | blue / brown       |
| 2   | brown short                                    | dark shades (black row 5), beard on row 7              | red / dark grey    |
| 3   | none, robot                                    | grey tones, dark slits for eyes and mouth              | grey / dark grey   |
| 4   | purple cap, brim sticks out left `x 4..5, y 3` | small eyes                                             | purple / navy      |
| 5   | bald, side tuft `x 9..11, y 4..5`              | small eyes                                             | khaki / dark brown |
| 6   | bald, dark skin `#9d6434`                      | dark vertical eyes                                     | orange / dark grey |
| 7   | black top hat + red plume, brim `x 4..12, y 3` | yellow skin `#ffd640`                                  | pale blue / navy   |

Colors: the hex values in `pixelmap.md` are the original art. The game does not
use them directly: they are mapped to catppuccin + ramps (`src/generator/colors.ts`,
see [catppuccin-mocha](../catppuccin-mocha/README.md)). The painter's color lists
come from this sheet; still missing: shirt highlights, dark skin, hats, glasses, beards.
