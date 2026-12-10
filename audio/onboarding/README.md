# Onboarding voice (test, 10 Dec 2026)

Cut from Katya's WhatsApp voice note `WhatsApp Audio 2026-12-10 at 00.01.26` (mono MP3, 128 kbps, loudness-normalised to -16 LUFS).

| File | Length | Source span | Used in |
|---|---|---|---|
| `onboarding_01_touch_screen_loop.mp3` | 0:21 | 0:03.0 - 0:22.75 ("To start this game, touch the screen here ... poke again") + 1.5 s silence | **Lagan Test** (ormeau-gate.js v10-v11): loops on the launch page while the "Touch the screen here to begin" button shows |
| `onboarding_02_welcome.mp3` | 1:35 | 0:24.3 - 1:59.6 ("Welcome to Open to Stay ... the birds might follow you") | **Lagan Test**: plays once you are in the headset. Cues (seconds into this file): 23.9 flash Chapter 1 label green, 29.7 flash footprints, 38.9 and 55.5 flash the Next chapter arrow + text. Stops as soon as a story starts |
| `onboarding_02_welcome_tight.mp3` | 1:02 | same as above with every pause over 0.3 s shortened to 0.3 s | **Lagan Test** (ormeau-gate.js v11, replaces the file above). Cues: 16.0 Chapter label, 19.2 footprints, 27.9 and 37.1 Next chapter arrow (flash white) |
| `onboarding_02_welcome_v3.mp3` | 1:12 | same span; only pauses longer than 0.9 s shortened, to 0.55-0.85 s (longer pauses stay a bit longer), cut in the middle of the pause so the room tone runs on both sides, joined with 60 ms equal-power crossfades; 0.28 s of the original pause kept next to every word; nothing under 0.9 s touched | **Lagan Test** (ormeau-gate.js v13, replaces `_tight`, which chopped words and left dead silence). Cues: 18.8 Chapter label, 22.3 footprints, 32.0 and 43.0 Next chapter arrow |

Link: `https://raw.githubusercontent.com/luckysunshine1994/portal-storage/main/audio/onboarding/<file>`
