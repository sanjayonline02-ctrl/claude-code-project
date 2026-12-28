# Project notes for Claude

## Voiceover (ElevenLabs) - saved defaults, do not ask again
- Voice: **Sanjay sahu** (voice_id `ESOazfMbAFrLsEIzGETo`, cloned, Hindi, male). Use it for every voiceover unless the user names another voice for that video.
- Model: `eleven_v4` with inline tags ([tense], [whispers], [nervous] ...).
- Make **only 1 take** (`generations_count: 1`). Never make 2 takes.
- Scripts: few pauses, slightly fast delivery.
- elevenlabsusercontent.com is blocked here: download from `fallback_download_url` (storage.googleapis.com). Never repeat a generation call to retry (it charges again).

## Video defaults
See the ricks-clips skill "Saved defaults" (Roman Hindi captions, Lite light, 1080x1920 30 fps, SFX at 30 %, procedural music ducked under the voice (kahani reels made in C++: follow the hindi-kahani-reels skill instead - 24 fps, natural ElevenLabs sound effects cut onto exact frames, music far below the voice), 3 s LIKE/SHARE/SUBSCRIBE end card, keep every version).
