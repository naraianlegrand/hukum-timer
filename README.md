# HUKUM — Tiger's Timer

A noir Pomodoro timer that loops **Hukum** (Jailer, music by Anirudh Ravichander) on the beat
and lands the song's finale exactly as the clock hits `00:00`.

**Live:** https://naraianlegrand.github.io/hukum-timer/ · **Story & engine write-up:** [/about](https://naraianlegrand.github.io/hukum-timer/about/)

**Bring your own audio.** This site hosts no music. Load your own copy of the track from the
music button (top right) or drag it onto the audio drawer. The file stays in your browser and
is never uploaded.

## How the sync works

- The track map (102 BPM, 60-bar loop, finale and reel hit points) was measured from the
  reference master with tempo tracking and waveform cross-correlation.
- A 6-second energy fingerprint is embedded in the page. Any copy you load (an MP3 with
  encoder delay, a rip with extra silence, a 48 kHz decode) is lined up against it automatically.
- When you press Start, the whole session is planned up front: intro dialogue, one whole-bar
  jump, then 60-bar loop laps with 12 ms splices, ending on the finale. Everything is
  scheduled on the Web Audio clock, and that clock also drives the timer, so pausing can't
  cause drift.

Drawer tools: **Test Loop Seam** previews the exact loop join. **Test Finale** runs the last
~50 s of a real session (or ~25 s in Reel mode).

Shortcuts: `Space` start/pause · `R` reset · `N` next quote · `M` mute · `Esc` close drawer.

## Development

```bash
npm install
npm run build    # rebuild tailwind.css after changing any classes in index.html
npm run watch    # rebuild on save
```

Serve the folder over HTTP (for example with VS Code Live Server). If `hukum.wav`, `Hukum.wav`,
`hukum.mp3` or `hukum.m4a` sits next to `index.html`, it loads automatically. Audio files are
gitignored and must never be committed.

## Deploying

This is a static site (`index.html` + `tailwind.css`), served with GitHub Pages from `main`.

## Remix mode (beta, `remix-mode` branch)

Load Hukum plus any of the recognised songs (select them all at once). Turn on **Remix Mode** in the
audio drawer: Hukum opens, the songs shuffle with crossfades, and whichever song plays last lands its
high point on `00:00`. For local testing, put the mp3s in `remix-songs/` (gitignored); Live Server
loads them automatically on localhost.

## Roadmap

- [Multi-track remix engine](docs/remix-engine.md): auto-sync several Hukum variants and
  shuffle between them on the bar grid.

## Disclaimer

Unofficial, non-commercial fan project. Not affiliated with Sun Pictures, Anirudh Ravichander
or the makers of Jailer. All music rights belong to their owners.
