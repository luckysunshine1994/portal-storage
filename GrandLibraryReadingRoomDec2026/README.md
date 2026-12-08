# Grand Library Reading Room (Dec 2026) — ceiling only

- Source: `Grand Library Reading Room.spz` in `Desktop\Open To Stay Website assets\4. Israel Library Story and establishing new sanctuaries` (500,000 splats, base colour only). Not changed.
- `reading-room-ceiling-45k.sog`: only the splats more than 6 m above the scan's origin (the ceiling and the top of the walls, 87,593 splats), reduced to 45,000 with splat-transform 3.13.1 (`-d 45000`). The floor, tables and the man at the far end are not in it.
- Used by `scripts/israel-library.js` (Chapter 4) for the kaleidoscope: six copies turned around you. Scan is already upright (y up, metres); floor at y ≈ -1, middle of the ceiling above x 0.95, z -4.2.
- Roll back: new folder only.

## 360 photo (8 Dec 2026)
- `reading-room-panorama-4096.jpg`: Katya's `rgb_0library panorama.png` (4608 x 2304, same folder as the scan), resized to 4096 x 2048, JPEG quality 85.
- Used by `scripts/israel-library.js` v2 instead of the splat ceiling: a sphere around you shows the room, then folds the ceiling into a kaleidoscope. The splat ceiling stays available (empty `panoUrl`).

## Room without tables (8 Dec 2026)
- `reading-room-no-tables-300k.sog`: the whole scan with everything between 0.15 m and 2.6 m above the floor taken out inside the room (x -8.3..7.8, z -14.3..4.3), except within 0.5 m of the 18 columns; 166,760 splats removed, then reduced to 300,000. Walls, columns, galleries, ceiling and the carpet stay.
- Used by `scripts/israel-library.js` v3 at 1:39 (you stand in the middle of the room, facing the arched door).
