# Scripts

Copies of the PlayCanvas scripts used with the splats in this repo, so they're versioned and easy to find.

| File | Used in (PlayCanvas project) | What it does |
|---|---|---|
| `glass-sphere.js` | **Glass Sphere Test** (on the Camera) | Shows a splat inside a floating glass ball in Quest 3 passthrough. Splat is cropped to the ball; glossy see-through shell. Based on PlayCanvas's official glass-refraction example, without the screen-grab refraction (doesn't run in WebXR). Tap to enter AR; trigger/pinch re-places the ball in front of you. |
| `ormeau-door.js` | **Ormeau Test** (on the Camera, after xrPortal) | The white balcony door from Lagan Test (copied from `lagan-sunset.js`, unchanged there) as the way into the Ormeau Park bench scan (`OrmeauParkBenchNov2026Stream5M`). Puts the cube + door in front of you; you step through on the path ~1 m in front of the bench, facing it. Touch the handle to open the door. Palm farm change still run by `xr-portal.js`. Desktop Launch shows a preview with the door. |

Change the splat by editing the `splatUrl` attribute on the Camera in PlayCanvas (a `lod-meta.json` link from this repo). See `SPLATS_INDEX.md` in the repo root.
