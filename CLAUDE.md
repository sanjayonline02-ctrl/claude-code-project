# Project notes for Claude

## Voiceover (ElevenLabs) - saved defaults, do not ask again
- Voice: **Sanjay sahu** (voice_id `ESOazfMbAFrLsEIzGETo`, cloned, Hindi, male). Use it for every voiceover unless the user names another voice for that video.
- Model: `eleven_v4` with inline tags ([tense], [whispers], [nervous] ...).
- Make **only 1 take** (`generations_count: 1`). Never make 2 takes.
- Scripts: few pauses, slightly fast delivery.
- elevenlabsusercontent.com is blocked here: download from `fallback_download_url` (storage.googleapis.com). Never repeat a generation call to retry (it charges again).

## Video defaults
See the ricks-clips skill "Saved defaults" (Roman Hindi captions, Lite light, 1080x1920 30 fps, SFX at 30 %, procedural music ducked under the voice, 3 s LIKE/SHARE/SUBSCRIBE end card, keep every version).

## Action shorts (stick-figure story format, from Dec 2026)
- On-screen text and titles in **English** (this overrides the Roman Hindi captions for these videos). Reply to the user in Hindi.
- No voiceover, only action; no LIKE/SHARE/SUBSCRIBE end card; 1080x1920 at 60 fps, about 35 s, loud mix (about -10 LUFS).
- Engine to reuse: `videos/seed/anim/` (`art.js` painted artwork, `scene.js` acting and camera, `render.js`, `audio.py`).
