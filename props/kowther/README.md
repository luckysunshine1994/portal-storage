# Kowther home chapter (4 Dec 2026)

Used by `scripts/kowther-home.js` in Lagan Test (third doorway). All new files; nothing existing changed.

| File | What | Source |
|---|---|---|
| `kowther-home-plywood.glb` | Brick wall, door boarded with plywood (Blender default cube removed, textures 1024 JPEG) | Desktop\Open To Stay Website assets\3. Kowther Home Story\home with plywood door.glb |
| `kowther-home-tunnel.glb` | Same wall, open door with black tunnel behind | ...\home with black tunnel..glb |
| `kowther-tower-boat.glb` | Pallet tower with boat, colours kept but darkened (x0.35) | ...\tower with boat.glb |
| `kowther-tower-mosque.glb` | Pallet tower with mosque, darkened (x0.35) | ...\tower with mosque.glb |
| `kowther-grocery-bag-white.glb` | Loaded grocery bag, made white-grey | Downloads\ots_props_split\kowther__kowther__bag-grocery__grocery-bag.glb |
| `../../KowtherRoomDec2026Dark/kowther-room-dark.sog` | Dark room with curtains, darkened so only the curtain light and a hint of curtains remain; 122k of 500k splats kept | ...\Darkened Room with Curtains.spz |
| `../../audio/Kowther_Home_edit_v2_4dec.mp3` | Kowther voice, 96 kbps mono copy | ...\Kowther_Home_edit_v2 4 dec.mp3 |

## Darkening recipe for the room (kept here so it can be put back)
`KowtherRoomDec2026Dark/kowther-room-dark.sog` was made from the original 500k-splat room (converted from the .spz with splat-transform) by changing each splat's colour only:
brightness L = mean(r,g,b) of the base colour; new colour = colour x 0.85 x clamp((L - 0.12) / 0.7, 0, 1)^1.6; then every splat whose new brightness is under 0.008 is dropped (378k of 500k), so only the curtain light and a hint of the curtains are left.
The dropped dark parts are replaced in the headset by a black sphere around you (kowther-home.js), so the gaps stay dark instead of showing your real room.
`KowtherRoomDec2026Original/kowther-room-original.sog` is the same room, undarkened, all 500k splats (4 Dec 2026).

## Added 4 Dec 2026 (evening)
| File | What |
|---|---|
| `kowther-plywood-door.glb` | Just the plywood boards, blocking the doorway at first (from "just plywood door.glb") |
| `kowther-home-wall.glb` | Brick wall with open doorway, no tunnel (from "home without plywood door.glb"); shown behind you once you are inside |
| `curtains-1.jpg` ... `curtains-6.jpg` | Katya's six frames, curtains open -> swung shut, cropped to the curtain wall (wall corners to ceiling/floor) |
| `../../KowtherRoomDec2026Original/kowther-room-open-300k.sog` | Original room with its own curtain wall removed (splats within 0.12 m of the wall plane) so the painted frames show there; 300k splats |
