# Gaussian splats in 0Y

Status: **exploration / not implemented yet**.

Notes on what Gaussian splats are, how to render them in a pixel-art style, and how
they fit the project rules (procedural, no pre-baked files, strict palette).

## 1. What Gaussian splats are

3D Gaussian Splatting (Kerbl et al., SIGGRAPH 2023) represents a scene as a large
number (often 100k–5M) of small, soft, semi-transparent 3D ellipsoids instead of
triangles.

Each splat stores:

| property         | meaning                                                                |
| ---------------- | ---------------------------------------------------------------------- |
| position `μ`     | center in 3D                                                           |
| scale (3 floats) | ellipsoid radii                                                        |
| rotation (quat)  | orientation; covariance is `Σ = R·S·Sᵀ·Rᵀ`                             |
| opacity `α`      | how solid it is                                                        |
| color            | RGB, or spherical-harmonics coefficients (view-dependent color, shine) |

### Usual pipeline (captured splats, NOT what we do)

1. Shoot photos of a real scene.
2. Structure-from-motion (COLMAP) → camera poses + sparse point cloud.
3. One Gaussian per point, then optimize all parameters by gradient descent
   against the photos with a differentiable rasterizer.
4. Densify / prune.

This produces large, photo-derived files with baked lighting, which goes against our
rules. **We only use splats that are generated in code.**

### How they render (every frame)

1. Project each 3D Gaussian to a 2D ellipse: `Σ' = J·W·Σ·Wᵀ·Jᵀ`
   (`W` = view matrix, `J` = Jacobian of the projection).
2. Sort all splats back-to-front by depth (the expensive part).
3. Draw each one as a camera-facing quad. The fragment shader evaluates
   `α · exp(-½ dᵀ Σ'⁻¹ d)` and alpha-blends.

### Strengths and weaknesses

- ✅ fast, organic, soft volumes (smoke, clouds, blobs), easy to generate from points
- ✅ easy to animate when generated in code (move / scale / fade splats each frame)
- ❌ no surfaces: physics needs a separate proxy (we already have matter-js / tiles)
- ❌ no clean depth / normals, so outlines are hard
- ❌ depth sort cost grows with splat count

## 2. Rendering with three.js

Libraries:

- [Spark](https://sparkjs.dev) (World Labs): recommended. A `SplatMesh` is a regular
  three.js `Object3D`. It can **build splats in code** (no file needed) and has a GPU
  shader graph ("dyno") for editing or animating splats.
- `mkkellogg/GaussianSplats3D`: older, its README now points to Spark.

The game renders everything with three.js, so splats,
tiles and sprites live in one scene: they are depth-sorted together and share a
single low-res target + palette post-pass.

## 3. Pixel-art look

Splats are soft by nature, so the pixel-art look has to be forced:

1. **Low-res render target, nearest upscale.** Render to e.g. 320×180 with
   `NearestFilter`, then draw it fullscreen. Each splat covers only a few pixels.
2. **Harden the falloff.** Threshold alpha so a splat becomes a solid ellipse:
   ```glsl
   float a = opacity * exp(-0.5 * power);
   a = a > 0.3 ? 1.0 : 0.0;
   ```
   (in a Spark dyno, or as an alpha threshold in the post-pass).
3. **Palette + dithering post-pass.**
   ```glsl
   vec3 c = texture(tScene, vUv).rgb;
   c += (bayer4x4(gl_FragCoord.xy) - 0.5) * ditherStrength;
   gl_FragColor = vec4(nearestPaletteColor(c), 1.0); // 1D palette texture lookup
   ```
   The palette texture is generated at runtime from the project palette.
4. **Snap the camera to the pixel grid** (orthographic camera, position rounded to
   whole texels in view space) so pixels don't "swim" when the camera moves.
5. **Voxel feel (optional):** snap splat centers to a grid and use uniform scales.
6. **Outlines (optional, hard):** derive them from alpha/color edges, or render a
   depth-only proxy mesh.

## 4. Planned uses

All of them are generated at runtime, seed-driven when the effect is part of the
level, and quantized to the palette.

### Terrain blobs

- From the level's tile grid (seeded), put clusters of splats along solid tiles
  (surface jitter, per-tile color from palette, noise for size).
- Destructible: when tiles are destroyed (server state), remove or move the
  matching splats. Collision stays on tiles / matter-js.

### Explosions

- Spawn N splats at the impact point with seeded random velocity, scale, color
  ramp (palette: white → yellow → orange → dark grey).
- Each frame: integrate position, grow scale, lower opacity, step color down the
  ramp. Remove when opacity reaches 0.
- Hardened alpha + dithering gives a chunky pixel explosion.

### Smoke, dust, debris

- Same particle approach as explosions, slower, larger, low-opacity splats.
- Debris: small hard splats affected by gravity, optionally matter-js bodies.

### Background / parallax

- Seeded clouds or distant terrain as a slow splat layer behind the level.

## 5. Rules recap

- No pre-baked files (no captured `.ply` / `.spz` / `.splat`, no images).
- Generating splat buffers, textures, palette LUTs at runtime is fine, and they
  can be cached (memory or IndexedDB), keyed by seed.
- Every output goes through the palette quantization pass.

## 6. Next step

A standalone sandbox (three.js + Spark) with:

- procedural splat terrain from a seed
- an explosion effect on click
- 320×180 render target, alpha hardening, palette + Bayer dither pass
- pixel-snapped orthographic camera

Then integrate it into the game's three.js renderer.
