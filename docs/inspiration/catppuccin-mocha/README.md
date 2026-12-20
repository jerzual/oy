# Game colors: catppuccin + ramps

**Decision:** game graphics use the [catppuccin](https://catppuccin.com/palette/)
flavor colors (the same as the UI, following the flavor selected in the options),
plus two darker **ramps** of each accent. Implemented in
[`src/generator/colors.ts`](../../../src/generator/colors.ts).

- **Sprites** are designed with color names: `gameColor("green-dark", flavor)`. The
  avatars do (see [avatar-painter-plan.md](../../avatar-painter-plan.md)).
- `fromReference(hex)` maps a color of the reference images to the closest game color
  (the "ramps" recolor below), to help pick names when porting reference art.

## Why ramps

Catppuccin has **no dark, saturated colors**: the 14 accents are light pastels, and
everything dark is a blue-grey (`surface*`, `overlay*`, `base`, `mantle`, `crust`).
Pixel art needs darks for shading, dirt, pants, dark skin…

So each accent gets two extra steps, mixed with black like the UI "lip" shade
(`color-mix(… 65%, black)` in `src/theme/semantic-tokens.ts`):

| name            | value                      |
| --------------- | -------------------------- |
| `<accent>`      | catppuccin color, as is    |
| `<accent>-dark` | accent × 0.65 (35 % black) |
| `<accent>-deep` | accent × 0.40 (60 % black) |

Mixing with black (not with the flavor background) keeps shading pointing the same
way in light flavors (latte) too.

On top of that, pure `white` (`#ffffff`) and `black` (`#000000`), the same in every
flavor, for the few things that must stand out (glasses, sunglasses).

Total: 26 catppuccin colors + 28 ramps + 2 = 56 colors per flavor.

## Recolor experiment

The reference sheets recolored to Mocha, each color swapped for the closest one in
OKLab (pure black → `crust`):

| version            | palette             | matching                                                     |
| ------------------ | ------------------- | ------------------------------------------------------------ |
| nearest            | the 26 Mocha colors | plain OKLab distance                                         |
| hue                | the 26 Mocha colors | lightness weighted ×0.15, so hue counts more than brightness |
| **ramps** (chosen) | Mocha + ramps       | plain OKLab distance                                         |

### Avatars ([darkworld_mini](../darkworld_mini/README.md))

![](./darkworld_mini_compare.png)
![](./darkworld_mini_compare_ramps.png)

### Game screenshot ([exemple_de_jeu](../exemple_de_jeu/README.md))

![](./exemple_de_jeu_compare.png)
![](./exemple_de_jeu_compare_ramps.png)

- **nearest**: dark browns, greens and reds become greys; the dirt nearly disappears.
- **hue**: color comes back but it is all pastel, shading is flattened, dark skin turns peach.
- **ramps**: keeps contrast and most of the shading; muted next to the original.
  Some pairs still collapse (skin and neck both `peach`, red shirt → `peach-deep`),
  which is why new sprites should pick named pairs instead of being mapped.

## Color mapping (reference → game color)

| original  | nearest   | hue       | ramps          |
| --------- | --------- | --------- | -------------- |
| `#000000` | crust     | crust     | crust          |
| `#213542` | surface0  | surface0  | surface0       |
| `#232323` | base      | mantle    | base           |
| `#268d11` | overlay0  | green     | green-dark     |
| `#2b2b2b` | surface0  | surface0  | surface0       |
| `#2d4353` | surface1  | surface1  | blue-deep      |
| `#343434` | surface0  | surface0  | surface0       |
| `#3b6225` | surface2  | surface1  | green-deep     |
| `#3d3d3d` | surface0  | surface0  | surface0       |
| `#3d4856` | surface1  | surface1  | surface1       |
| `#3e2a2a` | surface0  | surface0  | surface0       |
| `#464646` | surface1  | surface1  | surface1       |
| `#4c4c4c` | surface1  | surface1  | surface1       |
| `#51371b` | surface0  | surface0  | maroon-deep    |
| `#56de26` | green     | green     | green          |
| `#584533` | surface1  | surface1  | peach-deep     |
| `#5f7b97` | overlay0  | overlay0  | sapphire-dark  |
| `#606060` | surface2  | surface2  | rosewater-deep |
| `#616b7a` | overlay0  | overlay0  | overlay0       |
| `#696969` | overlay0  | overlay0  | overlay0       |
| `#6e5a3d` | surface2  | surface2  | yellow-deep    |
| `#776286` | overlay0  | overlay0  | overlay0       |
| `#7b4e22` | surface2  | surface2  | peach-deep     |
| `#803900` | surface1  | surface1  | peach-deep     |
| `#838383` | overlay1  | overlay1  | overlay1       |
| `#856d4e` | overlay0  | overlay0  | peach-dark     |
| `#8c8c8c` | overlay1  | overlay1  | flamingo-dark  |
| `#90794c` | overlay0  | overlay0  | peach-dark     |
| `#9199aa` | overlay2  | overlay2  | overlay2       |
| `#959595` | overlay2  | overlay2  | rosewater-dark |
| `#963127` | surface2  | red       | peach-deep     |
| `#9d6434` | overlay0  | peach     | peach-dark     |
| `#9e6c34` | overlay0  | peach     | peach-dark     |
| `#9ebdc9` | subtext0  | subtext0  | subtext0       |
| `#a33729` | surface2  | red       | red-dark       |
| `#a7a7a7` | subtext0  | subtext0  | subtext0       |
| `#a9b1c2` | subtext0  | subtext0  | subtext0       |
| `#ac5004` | overlay0  | peach     | peach-dark     |
| `#b1985b` | overlay2  | peach     | yellow-dark    |
| `#b25a09` | overlay0  | peach     | peach-dark     |
| `#b8a3ce` | subtext0  | subtext0  | subtext0       |
| `#b8b8b8` | subtext0  | subtext0  | subtext0       |
| `#b9640d` | overlay1  | peach     | peach-dark     |
| `#bf6f12` | overlay1  | peach     | peach-dark     |
| `#c1c1c1` | subtext1  | subtext1  | subtext1       |
| `#c1c8da` | subtext1  | subtext1  | subtext1       |
| `#c7b482` | peach     | yellow    | peach          |
| `#dd6643` | red       | peach     | peach-dark     |
| `#dfa229` | peach     | peach     | peach          |
| `#e47d56` | red       | peach     | red            |
| `#e58c00` | peach     | peach     | yellow-dark    |
| `#e5ac2d` | peach     | peach     | peach          |
| `#e6ebff` | rosewater | text      | rosewater      |
| `#ef3b18` | red       | red       | peach-dark     |
| `#f3a07c` | peach     | peach     | peach          |
| `#f6e798` | yellow    | yellow    | yellow         |
| `#f8c290` | peach     | peach     | peach          |
| `#ffc39f` | peach     | peach     | peach          |
| `#ffd640` | yellow    | yellow    | yellow         |
| `#ffffff` | rosewater | rosewater | rosewater      |
