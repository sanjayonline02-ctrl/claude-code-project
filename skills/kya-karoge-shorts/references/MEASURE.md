# When the reference video file is available
Ask the user for the MP4 (upload, or a Google Drive link shared with "anyone with the link"). Do not try to get round YouTube's sign-in check.
1. Contact sheet, every 0.5 s: `ffmpeg -i ref.mp4 -vf "fps=2,scale=216:-1,tile=10x12" -frames:v 1 sheet.jpg`. Read it all.
2. Cuts: `ffmpeg -i ref.mp4 -vf "select='gt(scene,0.25)',showinfo" -f null - 2>&1 | grep pts_time`. Check each one by eye: fast camera moves look like cuts.
3. Speech: word timings (ElevenLabs transcribe or Whisper) → words per second, where the hook ends, longest pause.
4. Loudness: `ffmpeg -i ref.mp4 -af ebur128 -f null -`.
5. Fill in: length, number of shots, average shot, time of title → sticker, times the sticker / meter / share strip change, where the joke and the fact land. Replace the (inferred) lines in ANALYSIS.md and correct FORMAT.md where the numbers disagree.
