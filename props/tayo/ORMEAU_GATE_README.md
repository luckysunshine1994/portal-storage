# Ormeau Park gate, robin and dogs (3 Dec 2026)

Real meshes (GLB), not splats, for the Ormeau Park doorway in **Lagan Test** (script `ormeau-gate.js` on the Camera).
They follow the balcony door: after the Lagan and Gash story, you return to the footprints and this gate appears where the door was, with the park visible through it.

| File | What it is | Size | Source |
|---|---|---|---|
| `park-gate.glb` | Stone park gate with arch and ironwork. Textures cut to 1024 JPEG. | 0.5 MB | `Meshy_AI_Garden_Gateways_20261203_texture.glb` (Katya, Meshy AI), Desktop\Open To Stay Website assets\2. Tayo Park Story |
| `park-gate-seahorse-crest.glb` | Heraldic seahorse crest, one copy on each pillar at eye level. Colour + normal 1024 JPEG, metal map dropped (stone). | 0.55 MB | `Meshy_AI_Stone_Heraldic_Gate_20261024_texture.glb` (Katya, Meshy AI), same folder |
| `robin-rigged.glb` | Rigged robin (head, neck, chest, tail, legs). Animated in code (head turns, tilts, curtsy, tail flicks) from the robin idle brief. Colour only, 512 JPEG; old clip removed. | 1.5 MB | `tayo__tayo__bird-ni-robin__robin.glb` (Sketchfab: kenchoo, CC Attribution), Downloads\ots_props_split |
| `dog-bordercollie-park-30s.glb` | Border collie, 30 s Cascadeur walk/run/sit in the park (v3). Unchanged copy. | 0.97 MB | Downloads\ots_props_split\bordercollie_park_30s_v3.glb |
| `dog-labrador-puppy-park-30s.glb` | Labrador puppy, 30 s Cascadeur play (v3). Unchanged copy. | 0.61 MB | Downloads\ots_props_split\labrador_puppy_park_30s_v3.glb |

Nothing existing in this repo was changed. Originals on the laptop were not changed.

## Added later on 3 Dec 2026

| File | What it is | Size | Source |
|---|---|---|---|
| `tree-cocoa.glb` | Cocoa tree for the palm farm (left of you), 4.5 m. White pods recoloured to the brown of the textured pod; textures 512 WebP. | 1.6 MB | `tayo__tayo__tree-bitterkola-standin-cocoa__cocoa-tree.glb`, Downloads\ots_props_split |
| `tree-mango.glb` | Mango tree for the palm farm (right of you), 6 m. Coloured (bark, leaves, mangoes) and lightened from 156k to 70k points. | 1.9 MB | `tayo__tayo__tree-bitterkola-standin-mango__mango-tree.glb`, same folder |
| `start-footprints.png` | Footprint mark on the floor (Katya's symbol in the glow colour). | 89 KB | Footprints_Inside_Bold_Circle.png from Katya |

`scripts/gash-swap.js` here is a copy of Lagan Test's v15 (Lagan to Gash through dusk).

## Added 10 Dec 2026: v4 dogs (no sliding)

| File | What it is | Size | Source |
|---|---|---|---|
| `dog-bordercollie-road-30s-v4.glb` | Border collie, 30 s, generated directly on the road strip (+x along the road, 0 to 15.6 m; same start spot as the v3 road file). Never turns or travels while standing, sitting or crouching; planted paws never slide; slows down to turn round at the ends of the road. | 0.97 MB | Downloads\ots_props_split\bordercollie_road_30s_v4.fbx (Cascadeur scene: bordercollie_road_30s_v4.casc) |
| `dog-labrador-puppy-road-30s-v4.glb` | Labrador puppy, same rules and road strip as above. | 0.61 MB | Downloads\ots_props_split\labrador_puppy_road_30s_v4.fbx (Cascadeur scene: labrador_puppy_road_30s_v4.casc) |

The v3 road and park files above are unchanged. v4 was tried in Lagan Test on 10 Dec 2026 and rejected (tiny steps, still glides); the Camera's ormeauGate Dog 1 / Dog 2 URLs are back on the v3 road files. Kept here for reference only.

## Added 10 Dec 2026 (evening): v3b dogs = v3 road dogs, cleaned

| File | What changed from `dog-*-road-30s.glb` (v3) |
|---|---|
| `dog-bordercollie-road-30s-v3b.glb` | Same leg, head, tail and body motion and same stretch of road. Travel speed now follows the planted paws (no creeping while the legs walk); paws step into place instead of sliding when she stops or sits; she starts facing the way she is about to walk and never turns more than her steps allow (no spinning on the spot). |
| `dog-labrador-puppy-road-30s-v3b.glb` | Same as above for the puppy. |

To go back: set the Camera's ormeauGate Dog 1 / Dog 2 URLs back to the v3 `dog-*-road-30s.glb` files (or restore the PlayCanvas checkpoint "Before v3b dogs").

## v3c (10 Dec 2026, later): v3b with smoother turning

`dog-*-road-30s-v3c.glb`: same as v3b, plus the heading the dog follows is smoothed over about 2 s and turns need a walking circle of at least 1 m (collie) / 0.6 m (puppy), so the collie no longer swings left and right at 3-4 s. Both start facing the way they first walk. This is the version the Camera's ormeauGate Dog 1 / Dog 2 now point at; v3 and v3b are unchanged.
