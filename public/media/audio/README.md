# Replacement music (royalty-free, Pixabay Content License)

The original recordings referenced by the reference site (`disrespectful.mp3`, `come-n-go.mp3`) are **not**
included in this project. The WebAudio engine that plays, filters, compresses, sends to reverb and layers
procedural noise / sub-bass / SFX on top is unchanged from the reference runtime. Only the two song files it
cycles through were swapped for royalty-free tracks with the same mood and intensity (moody guitar trap / rap
instrumentals).

## Tracks in the default rotation (config/site.config.js → audio.tracks)

| Order | File | Title | Author | Source page | Retrieved |
|-------|------|-------|--------|-------------|-----------|
| 1 | `guitar-trap-beat-octosound.mp3` | Guitar Trap Beat (2:04) | OctoSound | https://pixabay.com/music/beats-guitar-trap-beat-353466/ | 2026-12-22 |
| 2 | `snow-panda-beats.mp3` | Snow \| trap/rap type beat "guitar" (1:32) | Panda-Beats | https://pixabay.com/music/beats-snow-traprap-type-beatfire-quotguitarquot-278877/ | 2026-12-22 |
| alt | `guitar-trap-beat-anton-vlasov.mp3` | Guitar Trap Beat (3:17) | Anton_Vlasov | https://pixabay.com/music/trap-guitar-trap-beat-108897/ | 2026-12-22 |

License: Pixabay Content License — free for commercial and non-commercial use, no attribution required,
modification allowed (https://pixabay.com/service/license-summary/). Each track page marks the content as
"Content ID Registered"; that is a YouTube Content ID note from the author and is irrelevant to this local
web page. If you publish on YouTube or another platform with automatic music matching, pick a different
track or swap the playlist in `config/site.config.js`.

Files were downloaded directly from Pixabay's CDN (`cdn.pixabay.com/download/audio/...`) from the public
track pages. MD5 checksums at retrieval:

```
8dd5c01ebb224f0dced6c4033a9f2fec  guitar-trap-beat-octosound.mp3
d677aa198d97494bd7e932acfccb3073  snow-panda-beats.mp3
6518f808a28cdf553aa810d7f4c8d2d4  guitar-trap-beat-anton-vlasov.mp3
```

To change the music, drop another MP3 into this folder and update `audio.tracks` in `config/site.config.js`.
Track order is playback order; the runtime cycles to the next track when one ends.
