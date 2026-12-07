# Splat index — portal-storage

Every Gaussian splat used in Katya's PlayCanvas portal projects lives here, so it doesn't use PlayCanvas storage.
PlayCanvas only holds the **address** of a splat (a `lod-meta.json` link). To swap a splat, change that address (see bottom).

Link format: `https://raw.githubusercontent.com/luckysunshine1994/portal-storage/main/<Folder>/lod-meta.json`

| Folder | What it is | Splats | Detail levels | Used in (PlayCanvas) | Added |
|---|---|---|---|---|---|
| `BelfastCityLibraryOutdoorsPoorQualityDec2026Splat300K` | **Belfast Central Library outdoors, poor quality (Dec 2026)**: street-level view of the library front on Royal Avenue (70 iPhone photos, 3 Oct 2026). Not cleaned in SuperSplat yet: still has the inside, sky fog, people, cars and the far back | 300,000 | 1 | Not used yet | 7 Dec 2026 |
| `OrmeauLibraryNov2026Stream5M` | **Ormeau Library (Nov 2026)**: library front, bronze reading-figure sculpture, trees and road (Canon R6 III, 35mm, 19 Nov 2026), full 5 million, streamed | 5,000,000 (+2.5M, 1.25M, 600k, 300k, 150k levels) | 6 | Not used yet | 1 Dec 2026 |
| `OrmeauLibraryNov2026Splat300K` | Ormeau Library (Nov 2026), cut to 300k | 300,000 | 1 | Not used yet (fallback) | 1 Dec 2026 |
| `OrmeauParkBenchNov2026Stream5M` | **Ormeau Park bench (Nov 2026)**: bench in autumn leaves, woodland paths (Canon R6 III, 35mm, 19 Nov 2026), full 5 million, streamed | 5,000,000 (+2.5M, 1.25M, 600k, 300k, 150k levels) | 6 | **Ormeau Test** → `splatUrl` (streamed, budget 300k), since 1 Dec 2026 | 1 Dec 2026 |
| `OrmeauParkBenchNov2026Splat300K` | Ormeau Park bench (Nov 2026), cut to 300k | 300,000 | 1 | Ormeau Test → `ormeauDoor` desktop preview | 1 Dec 2026 |
| `BookshopNov2026Stream5M` | **Bookshop Nov 2026**: second, more detailed bookshop scan (Canon R6 III + 2 iPhones), full 5 million, streamed | 5,000,000 (+2.5M, 1.25M, 600k, 300k, 150k levels) | 6 | **Library Test** → `splatUrl` (streamed, budget 300k) | 15 Nov 2026 |
| `BookshopNov2026Splat300K` | Bookshop Nov 2026, cut to 300k | 300,000 | 1 | Fallback for Library Test | 15 Nov 2026 |
| `LaganRiversideOct2026Stream5M` | **River Lagan riverside** (new detailed scan, 10 iPhone clips, 27 Oct 2026), full 5 million, streamed | 5,000,000 (+2.5M, 1.25M, 600k, 300k, 150k levels) | 6 | **Lagan Test** → `splatUrl` (streamed, budget 300k) | 15 Nov 2026 |
| `LaganRiversideOct2026Splat300K` | River Lagan riverside (Oct 2026), cut to 300k | 300,000 | 1 | Fallback for Lagan Test | 15 Nov 2026 |
| `LaganWaterOccluderNov2026` | Not a splat: invisible shell of the quay walls, railings and bridge from the Lagan 300K scan, so the water layer hides behind them (27 KB) | — | — | **Lagan Test** → `lagan-sunset.js` (water layer) | 18 Nov 2026 |
| `PalmFarmStream2M` | Quiet Nigerian oil palm farm (second scene after Ormeau Park) | 1,920,000 (+960k, 480k, 300k, 150k levels) | 5 | **Ormeau Test** → `riverLaganSplatUrl` (appears after the park burns away) | 24 Oct 2026 |
| `OrmeauParkStream5M` | Ormeau Park woodland paths, full 5 million, streamed | 5,000,000 (+2.5M, 1.25M, 600k, 300k, 150k levels) | 6 | Was **Ormeau Test** → `splatUrl` until 1 Dec 2026 (replaced by `OrmeauParkBenchNov2026Stream5M`); kept in checkpoint "BEFORE Ormeau bench scan + balcony door" | 24 Oct 2026 |
| `OrmeauPark300K` | Ormeau Park, cut to 300k | 300,000 | 1 | Fallback for Ormeau Test | 24 Oct 2026 |
| `LibrarySplat500K` | Bookshop/library scan, cut to 500k (same size as the working scenes) | 500,000 | 1 | Not used now. Ran better than 1M but still overloaded Quest 3 | 21 Oct 2026 |
| `LibrarySplat250K` | Bookshop/library scan, cut to 250k | 250,000 | 1 | **Glass Sphere Test** placeholder; Library Test `riverLaganSplatUrl` (unused); in the GOOD VERSION checkpoint | 21 Oct 2026 |
| `LibrarySplatStream5M` | Bookshop/library scan, full 5 million, streamed with light levels for Quest | 5,000,000 (+2.5M, 1.25M, 600k, 300k, 150k levels) | 6 | Was **Library Test** → `splatUrl` until 15 Nov 2026 (replaced by `BookshopNov2026Stream5M`); kept in checkpoint "BEFORE Bookshop Nov 2026 swap" | 22 Oct 2026 |
| `LibrarySplat1M` | Bookshop/library scan, cut to 1 million | 1,000,000 | 1 | Not used. Too heavy for Quest 3 (see Test results) | 21 Oct 2026 |
| `LibrarySplat5M` | Bookshop/library scan, full 5 million, streamed | 5,000,000 (+2.5M, 1.25M, 600k streaming levels) | 4 | Not used. Was in Library Test `riverLaganSplatUrl`; removed 21 Oct 2026 because the 1M version alone already froze Quest 3 (the portal script has no streaming support, so it would load everything) | 21 Oct 2026 |
| `RiverLaganSplat` | River Lagan | 500,000 | 1 | AR Portal Anchors Experiment (script default) | Aug 2026 |
| `DesertPyramidsSplat` | Desert pyramids | 500,000 | 1 | AR Portal Anchors Experiment → `splatUrl` | Aug 2026 |
| `RiverNileGashSplat` | River Nile / Gash | 500,000 | 1 | — | Aug 2026 |
| `0_0` (root) | Loose copy of the River Lagan chunk (same files as `RiverLaganSplat/0_0`) | 500,000 | — | — | Aug 2026 |

Older entries were filled in from the files themselves; nothing in those folders was changed.

## Palm farm splat — where it came from

- Source: `Downloads\Quiet Nigerian Oil Palm Farm.spz` on the PC (1.92M splats, no extra colour bands). Converted and LOD-streamed here with splat-transform 3.10.1 (`--lod-chunk-extent 8`); the original file was not changed.
- Already upright and roughly real size (y up, ground at y ~ 0.1, palms 8-12 m). Placement in Ormeau Test: `riverTiltX` 0, `riverTiltZ` 0, `riverYawOffset` 0, `riverForwardOffset` 0, `riverVerticalOffset` -1.7.

## Ormeau Park splats — where they came from

- Source: `D:\GaussianSplatting\Projects\OrmeauPark\output\ormeaupark_splat.ply` (5M splats, LichtFeld, 23 Oct 2026, from 8 videos = 4 walks x 2 phones, 16 Oct). Quality PSNR 14.7 (trunks sharp, leaves/sky hazy). Notes in that folder's README.txt.
- Quest versions made in `OrmeauPark\output\quest\` (same LOD method as the library, `--lod-chunk-extent 8`).
- Placement measured from the COLMAP cameras and ground: scan is tilted and about 5x smaller than real size. In Ormeau Test: `skateTiltX` 1.5, `skateTiltZ` 159, `skateYaw` 90 (walk towards the bench; -90 faces the other way down the path), `skateScale` 5.2, `skateVerticalOffset` 0.24 (measured value 1.84 put the ground ~1.6 m too high in the headset, 24 Oct; lowered by 1.6).

## Library splats — where they came from

- Source: `D:\GaussianSplatting\Projects\Library\output\library_splat.ply` on Katya's PC (5,000,000 splats, 1.24 GB, LichtFeld Studio, 4 Oct 2026). **Never edit this file.**
- 500K and 250K were cut from the 1.25M in-between file (`temp\lod2.ply`) with `-d 500000` / `-d 250000`, then packed the same way.
- Converted with `D:\GaussianSplatting\Projects\Library\output\library_test\run_library_test.bat` (splat-transform 3.10.1, needs Node.js).
- Colour detail cut to base colour only (`-H 0`), same as the older scans, to keep Quest 3 light.
- 5M version: 4 levels of detail in ~4 m chunks (`--lod-chunk-extent 4`), so the headset only loads the chunks near and in front of you.
- Inside each `lod-meta.json` and each chunk's `meta.json`, file names were changed to full raw.githubusercontent links (same method as `RiverLaganSplat`), so the splat loads from GitHub wherever the project runs.
- Sizes: LibrarySplat1M ≈ 12 MB, LibrarySplat5M ≈ 100 MB.

## Bookshop Nov 2026 and River Lagan Oct 2026 splats — where they came from

- **Bookshop Nov 2026** source: `D:\GaussianSplatting\Projects\LibraryV2\output\libraryv2_splat.ply` (5M splats, LichtFeld MRNF 100k steps, finished 31 Oct 2026). Footage filmed 27 Oct 2026: Canon R6 Mark III (main) + iPhone 17 Pro + iPhone 13 Pro, 6,005 frames, 99% placed by COLMAP. Notes and weak spots in that folder's README.txt. Replaces the older `Library*` folders in Library Test; those folders are kept unchanged.
- **River Lagan Oct 2026** source: `D:\GaussianSplatting\Projects\LaganRiverside\output\laganriverside_splat.ply` (5M splats, LichtFeld MCMC 60k, 27 Oct 2026, from 10 iPhone clips IMG_9306–9315, 2,505 frames, 100% placed). Not the same as the older `RiverLaganSplat` (Aug 2026), which is kept unchanged.
- Quest versions were made by each project's pipeline (`output\quest\`, splat-transform 3.10.1, base colour only, 6 detail levels down to 150k). Copied here unchanged apart from the file names inside `lod-meta.json` and each `meta.json`, which point at full raw.githubusercontent links (same method as the other folders).
- Sizes: BookshopNov2026Stream5M ≈ 122 MB, LaganRiversideOct2026Stream5M ≈ 109 MB, each 300K ≈ 4 MB. Nothing was added to PlayCanvas storage.

## Ormeau Library and Ormeau Park bench (Nov 2026) — where they came from

- Both filmed 19 Nov 2026 on the Canon R6 Mark III with a 35mm lens (4K 25p, 10-bit, standard BT.709 colour, no LUT), one clip each. Trained in LichtFeld (MRNF, 100k steps, 5M splats, oversized-splat pruning kept on to the last step).
- **Ormeau Library** source: `D:\GaussianSplatting\Projects\OrmeauLibrary\output\ormeaulibrary_splat.ply` (finished 22 Nov 2026). 1,256 frames, 1,255 placed by COLMAP (99.9%); trained on 1,176 (79 motion-blurred frames left out). Quality PSNR 22.5 / SSIM 0.77. Expect some ghosting along the road (passing cars and people) and smeary window reflections.
- **Ormeau Park bench** source: `D:\GaussianSplatting\Projects\OrmeauParkBench\output\ormeauparkbench_splat.ply` (finished 20 Nov 2026). 1,686 frames, 1,382 placed (82%; every unplaced frame is a looking-up shot of branches against white sky, so treetops are thin); trained on 1,267 (8 misplaced cameras and 107 blurred frames left out). Quality PSNR 18.9 / SSIM 0.62. Not the same scan as `OrmeauParkStream5M` (Oct 2026, iPhones), which is kept unchanged.
- Quest versions made by each project's pipeline (`output\quest\`, splat-transform 3.10.1, base colour only `-H 0`, `--lod-chunk-extent 8`, 6 detail levels down to 150k). Copied here unchanged apart from the file names inside `lod-meta.json` and each `meta.json`, which point at full raw.githubusercontent links. Originals and the `.ply` files on the PC were not changed.
- Sizes: OrmeauLibraryNov2026Stream5M ≈ 120 MB, OrmeauParkBenchNov2026Stream5M ≈ 119 MB, each 300K ≈ 4 MB. Nothing was added to PlayCanvas storage.
- Placement (xrPortal on Camera), measured 1 Dec 2026 with `D:\GaussianSplatting\Projects\OrmeauLibrary\scripts\measure_placement.py` (average camera "up" direction → X then Z tilt). The same method gives exactly the headset-tested tilts of the two older scans (bookshop X 4.25 / Z 179, Lagan X 8.75 / Z 182), so the tilts are reliable. A ground-plane fit and a camera-level-axis check agree within ~2–3°.

  | Setting | Ormeau Library | Ormeau Park bench |
  |---|---|---|
  | `skateTiltX` | -0.75 | -11 |
  | `skateTiltZ` | 181 | 185.25 |
  | `skateScale` (guessing) | 1.9 | 1.6 |
  | `skateVerticalOffset` (guessing) | -0.15 | -0.15 |

  - Camera height above the ground in the scan: library 0.85 units, bench 1.00 units (bookshop was 1.69). Scale assumes the Canon was held ~1.6 m above the ground, which puts the camera at 1.6 m in the headset like the bookshop (scale 1, 1.69 units). Check by eye: the bench seat should be at knee height, the library doors about 2.1 m tall; if things look too big or small, change `skateScale`, then re-tune the offset.
  - Offset follows the pattern of the tested scans (offset ≈ 1.45 − camera height in metres: bookshop -0.25 exact, Lagan 0.05 vs tested 0.12). Expect to adjust by ±0.2 in the headset.
  - The bench scan really is tilted ~11° in its own coordinates (all three methods agree), so the large X tilt is expected, not an error.
  - The old `OrmeauParkStream5M` (Oct) splat is in different coordinates from its COLMAP model (LichtFeld output centred differently), so its values can't be reused here; the two new splats were checked to be in the same coordinates as their cameras.
  - Not set: `skateYaw` (direction you face on entry) and the entry point; pick these on desktop in the Editor.
  - Library Test has no `skateScale`; use a project that has it (Ormeau Test or Lagan Test), or leave scale at 1 and the scene will be ~half size.
- Roll back: these are new folders; deleting them (or just not linking them) changes nothing else.

## Belfast Central Library outdoors, poor quality (Dec 2026): where it came from

- Photos: 70 iPhone stills (17 Pro and 13 Pro, wide and ultrawide) taken 3 Oct 2026 on Royal Avenue; 3 Google Maps roof screenshots left out on purpose. Folder on the PC: `Downloads\wetransfer_library_2026-12-07_2106\`. Originals not changed.
- Alignment: pycolmap 4.2.1, 70/70 photos placed, 0.66 px mean error, 45.8k points. World is not levelled (COLMAP default frame); level it in SuperSplat, not in PlayCanvas.
- Training: LichtFeld Studio, MCMC, 30k steps, cap 300,000, SH degree 0 (base colour only), 7 Dec 2026. Source file: `Downloads\wetransfer_library_2026-12-07_2106\library_splat_30k_SH0_300k.ply` (20 MB).
- Packed with splat-transform 3.10.1 (`-H 0`), one level. File names inside `lod-meta.json` and `0_0/meta.json` point at full raw.githubusercontent links, like the other folders. Size about 3.6 MB.
- Why "poor quality": few photos (70) and no cleanup yet. Library front is sharp from the street side; edges, sky and anything behind the camera are smeary. A 4.6M SH3 version of the same scan stays on the PC only (`library_splat_30k_SH3_4.6M.ply`).
- Placement values not measured yet.
- Roll back: new folder only; deleting it (or not linking it) changes nothing else.

## How to swap a splat in a PlayCanvas project

1. Open the project in the PlayCanvas Editor.
2. Select the **Camera** entity (its tags list which splat sits in which slot).
3. In the **xrPortal** script, paste the new `lod-meta.json` link into `splatUrl` (first scene) or `riverLaganSplatUrl` (second scene).
4. Update the Camera's tags and this table.

To add a new splat: put it in a new folder named `<Place>Splat<count>` (e.g. `LibrarySplat1M`), add a row here, and leave existing folders as they are.

## Library Test settings (xrPortal on Camera)

- `skateTiltZ` 180 (and `skateTiltX` 0): flips the upside-down scan. Flipping on X instead (tried first) also turned the library back-to-front, putting it on the room side of the door.
- `skateVerticalOffset` 0.7: puts the scan's floor at the real floor (2.7 was 2 m too high in the headset).
- `dissolveDelay` 100000: switches off the dissolve-and-swap, so after you step through you stay in the library and see your room through the door.
- Code changes in Library Test's own copy of xr-portal.js (the original project is untouched), each marked `// Library Test:`: 80% render resolution, Quest fixed foveation, a 1.5 s lock after each crossing so a jumpy anchor can't flip you back out, a forgiving doorway check, and the walk-in FIX: `_placePortalFrom` no longer resets `_prevCamPos` on every anchor update (Quest anchor updates were wiping the step-through detector every frame, so crossing never registered; bug came in with the anchors version). (A port of the official splat-portal depth method was tried and reverted on 21 Oct.)
- Project setting **Transparent Canvas: ON** (was off in the new project; your Anchors project has it on). Without it the doorway is black from inside instead of showing the room.
- Radial splat sorting on (code, marked `// Library Test:`), as in the official splat-portal example, to reduce colour flicker when turning your head.
- `primarySplatDelay` 0 (was 10 s wait after the button press before the splat loads) and `debugMarkerDuration` 0 (hides the three coloured calibration spheres).

## Ormeau Test (PlayCanvas project)

- Copy of Library Test (same walk-in fixes, transparent canvas, radial sorting, 300k budget), made 24 Oct. Launch scene 2631845.
- Its own copy of xr-portal.js adds, marked `// Ormeau Test:`: `skateScale`, `skateYaw`, and Tayo's voice (`voiceUrl` = `audio/Tayo_01_Ormeau_Park.mp3`, `voiceVolume`). The voice starts on the first green-cube touch (same moment the portal reveal starts), keeps playing inside the park, and stops when you leave AR. It is unlocked silently on the tap that starts AR, because browsers block sound without a tap. Scene change (24 Oct): ~12 s before voice 1 ends, the palm farm (`PalmFarmStream2M`, second slot) starts loading hidden. When voice 1 ends, the park burns away with the existing dissolve shader (`dissolveDuration` 6 s), then the park is unloaded and the farm is revealed around you in the same place. Voice 2 (`voice2Url` = `audio/Tayo_02_Reminds_Me_Of_The_Farm.mp3`) starts `voice2Gap` = 2 s after voice 1 ends. `_applyMaterialState` changed so the second scene also surrounds you inside the door (room still visible through the door; from outside you'd see the farm through the door). PlayCanvas checkpoint saved: "24 Oct 2026: Ormeau Park walk-in + Tayo voice 1; voice end -> park burns away -> palm farm...".
- Timing + colour update (24 Oct, v2): the park starts burning away `dissolveLeadTime` = 7 s before voice 1 ends (light blue edges, 6 s), so it has fully gone when Tayo stops. The palm farm then assembles with the same particle effect in reverse over `appearDuration` = 6 s, with warm orange-red fire edges (`appearEdgeColor`). Voice 2 now starts `voice2Gap` = 2 s after voice 1 actually ends, so "it reminds me..." plays while the farm is still forming. Farm preload moved to ~25 s before voice 1 ends. Checkpoint: "24 Oct 2026 v2: park burns away (blue) 7 s before voice 1 ends; palm farm assembles with orange-red fire...". Desktop sim: blue burn-away, then orange fire particles settle into the farm.
- Desktop check: streams to ~298k splats; standing on the path at real eye height, upright, looking down the path through the door. Scene change simulated on desktop 24 Oct: park dissolves into glowing particles, then the palm farm appears upright at ground level around the viewer (~298k splats).

## Ormeau Test, 1 Dec 2026: bench scan + balcony door

- Checkpoint first: **"BEFORE Ormeau bench scan + balcony door (1 Dec 2026)"** (id 3290873: old OrmeauParkStream5M, tilt X1.5 Z159, turn 90, scale 5.2, offset 0.24). Restore it from Version Control to go back.
- `splatUrl` → `OrmeauParkBenchNov2026Stream5M`; `skateTiltX` -11, `skateTiltZ` 185.25, `skateScale` 1.8 (measured, see the Ormeau Nov 2026 section above); `skateYaw` 0 and `skateVerticalOffset` 0 (both overridden by the start spot). Second slot unchanged: `riverLaganSplatUrl` = `PalmFarmStream2M`, so voice 1 ends → park burns away → palm farm appears, as before.
- New script `scripts/ormeau-door.js` (copy in this repo) on the Camera after xrPortal; xr-portal.js not edited. It brings the white balcony door from Lagan Test (copied from `lagan-sunset.js`; Lagan Test was not changed): door in the portal opening, touch the handle to swing it open, green cube + door placed right in front of you at start.
- **Start spot:** the scan is turned and moved so you step through the door on the path `benchDistance` = 1 m in front of the bench, facing it, standing on the scan's ground. Bench measured from the scan's first-minute cameras (`D:\GaussianSplatting\Projects\OrmeauParkBench\scripts\find_bench.py`; check image `samples\bench_check.jpg`). Seat comes out 0.42 m high at scale 1.8 (real benches ~0.45 m), which supports the scale.
- Desktop check (Launch, no headset): preview loads, scan level (its up = world up), bench straight ahead 1.0 m beyond the door, door renders and swings. Headset not yet tested; the scan's sky "floaters" near the canopy show as white haze in places.
- To tune: `benchDistance` (step-through distance), `doorHingeLeft`, `doorAutoOpen`, `portalInFront` on ormeauDoor; `startSpot` off restores the old turn/offset behaviour.

## Library Test, 15 Nov 2026: Bookshop Nov 2026 swap

- Checkpoint first: **"BEFORE Bookshop Nov 2026 swap (15 Nov 2026)"** (old LibrarySplatStream5M, tiltZ 180, offset 0.7). Restore it from Version Control to go back.
- `splatUrl` → `BookshopNov2026Stream5M`, `riverLaganSplatUrl` → `BookshopNov2026Splat300K` (unused while swap is off). No code change.
- Placement measured from the new scan's 5,945 COLMAP cameras and its floor: `skateTiltX` 4.25 and `skateTiltZ` 179 (flips it upright and removes a ~4° lean), `skateVerticalOffset` -0.25 (floor ~1.7 m below camera height in the scan; offset matched to the old library's headset-tested floor). (Likely) floor within ~0.3 m; adjust `skateVerticalOffset` if it feels high or low.
- Desktop check: loads from GitHub with no errors, streams to ~299k splats under the 300k budget.

### Library Test, 15 Nov 2026 (evening): corridor entry + distance-only detail

- Checkpoint first: **"BEFORE corridor entry + distance-only LOD (15 Nov 2026)"**.
- **Entry point:** you now step in at the dead end of the narrow yellow-carpet corridor, facing along the carpet towards the shop (map: `docs/bookshop_entry_corridor.png`). New xrPortal settings, marked `// Library Test:` in the script: `skateEntryX` -1.357, `skateEntryY` -0.681, `skateEntryZ` -8.826 (that spot in the scan's own coordinates lands at the doorway) and `skateYaw` 180 (turns the scan so the corridor runs away from you). The dead-end wall sits ~0.4 m behind the door. Desktop check: entry point lands exactly at the door, corridor points straight ahead.
- **Head-turn lag fix:** engine 2.23.3 re-picks splat detail every 90° of head turn and gives what's behind you less detail (`lodUpdateAngle` 90, `lodBehindPenalty` 1.5). In the small bookshop that made nearby shelves swap detail late as you turned. Now `lodUpdateAngle` 0 and `lodBehindPenalty` 1: detail depends only on distance, so turning your head changes nothing. Same files, same quality. Undo: set both back, or restore the checkpoint.

## Lagan Test (PlayCanvas project, 15 Nov 2026)

- Fork of Library Test made **before** the bookshop swap, so it has the same walk-in fixes, transparent canvas, radial sorting and 300k budget. Project 1648044, launch scene 2656451. Checkpoint: "Fresh copy of Library Test (15 Nov 2026), before Lagan changes". Adds about 160 KB to PlayCanvas storage (one script).
- `splatUrl` → `LaganRiversideOct2026Stream5M`, `riverLaganSplatUrl` → `LaganRiversideOct2026Splat300K` (unused while swap is off).
- Its own copy of xr-portal.js adds `skateScale` (marked `// Lagan Test:`), because the scan is about 6x smaller than real size.
- Placement measured from 2,505 COLMAP cameras and the path surface: `skateTiltX` 8.75, `skateTiltZ` 182, `skateScale` 6, `skateVerticalOffset` 0.12. (guessing) The scale comes from assuming the phone was held ~1.4 m above the path; if people/benches look too big or small, change `skateScale`, then re-tune the offset. No yaw control yet, so the direction you face on entry is whatever the scan's own forward is.
- Desktop check: loads from GitHub with no errors, streams to ~292k splats under the budget.

## Saved good version

- PlayCanvas checkpoint **"GOOD VERSION 21 Oct 2026"** in Library Test (Version Control panel): walk-in works, room visible through door, LibrarySplat250K, transparent canvas, radial sorting. Restore it from Version Control if a later experiment goes wrong.

## Streaming (in progress)

- Code added (after the checkpoint): splat budget 300,000, and coarse-first loading for any library whose folder name contains `Stream`.
- Desktop test: the existing `LibrarySplat5M` streams, but its coarsest level is 600k, above the 300k budget, so it would still overload Quest.
- `LibrarySplatStream5M` (22 Oct): same scan with extra 300k and 150k levels (`temp\lod4.ply`, `temp\lod5.ply`), made with `run_stream5m.bat`. Desktop test 22 Oct: coarse 150k appears after ~7 s, then sharpens to ~297k within the 300k budget; walk-in still works. Now switched on in Library Test.

## Glass Sphere Test (PlayCanvas project)

- New project, separate from Library Test. Script: `scripts/glass-sphere.js` (copy in this repo). Splat world cropped inside a floating glass ball in passthrough; tap to enter AR, trigger/pinch re-places the ball in front of you.
- Uses `LibrarySplat250K` as a placeholder until the Belfast City Library scan is ready.
- Transparent Canvas ON. No screen-grab refraction (doesn't run in WebXR); glossy shell instead.

## Test results

- 21 Oct 2026, Quest 3, Library Test with LibrarySplat1M: portal black for about a minute while loading, then painterly blur, heavy lag, the portal swims with head movement, and the headset needed a hard reset. 1M is over the limit for this setup. The working scenes are 500k.
- 21 Oct 2026, LibrarySplat500K: better. Portal jumps but returns to its anchor; scene upside down; still overloaded. Stepping through flipped back to the room (dissolve/swap plus possible double crossing).
- 21 Oct 2026, LibrarySplat250K flipped: could look through but not walk in (stayed a flat image). Likely cause: portal sits low, so the head passed above the opening and the crossing never counted. Floor was 2 m too high.
- 21 Oct 2026: ported the official splat-portal example's depth method (previous script showed the library as a flat image in the frame, visible from both sides).
- 21 Oct 2026: official depth method reverted (three spheres, still flat). Flip changed from X to Z.
- 21 Oct 2026: found the walk-in bug by simulating on desktop. With anchor updates every frame the crossing never registered (old code); with the fix it registers. Same bug is in AR Portal Anchors Experiment (not changed).
- 21 Oct 2026: walk-in confirmed working on Quest. Doorway black from inside -> Transparent Canvas turned on. Colour flicker -> radial sorting turned on.
