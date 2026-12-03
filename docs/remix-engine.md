# Idea: Multi-track Hukum Remix Engine

**Status:** future idea, not built. **Goal:** a 25-minute session that keeps moving. Load
several versions of Hukum, let the timer recognise and sync each one, and have it shuffle
between them on the beat. The last version still lands its finale exactly on `00:00`.

## 1. Which tracks

Anirudh's Hukum exists in several forms. The exact catalogue still needs checking track by track:

| Kind | Likely relationship to the reference | Sync difficulty |
|---|---|---|
| Language versions (Tamil / Telugu / Hindi / Kannada dubs) | Same backing track, different vocals | **Easy**: same tempo, same bar grid |
| Instrumental / BGM cuts from the film score | Same tempo, different arrangement and length | Medium: same tempo, different sections |
| Extended or "theme" edits | Same tempo, re-ordered sections | Medium |
| Live concert versions | Tempo drifts, crowd noise, different key possible | Hard: transition only at a "bridge" (see §4) |

Language versions are the big win. If they share the backing track, you can switch from
Tamil to Telugu **at the same bar** and the beat never moves. It sounds like a DJ mashup
rather than a track change.

## 2. Track manifest (built offline, once per track)

Generalise the analysis scripts used for v1 into `tools/analyze_track.py`. For each reference
file it writes one manifest entry:

```jsonc
{
  "id": "hukum-telugu",
  "label": "Hukum (Telugu)",
  "bpm": 102,
  "grid": { "bar0": 19.411, "barSec": 2.352941 },  // downbeat anchor + bar length
  "fingerprint": { "t0": 15.0, "hop": 0.005, "data": "…" },
  "sections": [                                     // 8-bar phrases, labelled by energy
    { "name": "intro",   "fromBar": -8, "bars": 8,  "energy": 0.3, "vocal": "dialogue" },
    { "name": "drop-A",  "fromBar": 0,  "bars": 8,  "energy": 0.8 },
    { "name": "break",   "fromBar": 23, "bars": 1,  "energy": 0.4 },
    { "name": "reel",    "fromBar": 24, "bars": 8,  "energy": 0.9 }
  ],
  "loop":   { "fromBar": 0, "bars": 60 },
  "finale": { "hit": 204.539, "leadFromBar": 60 },
  "key": "…"                                         // for compatibility checks
}
```

The script reuses the v1 techniques: autocorrelation of spectral flux for tempo,
cross-correlation for the exact loop length, per-bar energy for section labels, and a
transient search for sample-exact anchors. Its output is checked by ear and committed as
`tracks.json`. Only this metadata ships with the site, never audio.

## 3. Recognising user files

Users drop in several files at once. For each decoded file:

1. Score it against **every** fingerprint in `tracks.json` (`HukumCore.align`, which already exists).
2. Give it the best match above 0.6, together with its offset.
3. Show a checklist like "✓ Hukum (Tamil) · ✓ Hukum (Telugu) · ✗ unrecognised file". Each
   track has an on/off toggle, and unrecognised files are left out.

Files are only matched against tracks we've analysed. That keeps the bring-your-own model,
and the site still never hosts audio.

## 4. Planning the set list

Generalise `HukumCore.plan()` from "one loop + finale" to a **set list** of phrase blocks.

1. **Fix the end first.** The finale block (from the chosen finale track) ends exactly on `00:00`.
2. **Fill backwards in 8-bar phrases.** Pick each block (track + section) with a seeded
   weighted shuffle, under these rules:
   - never repeat the same track and section twice in a row;
   - follow an energy curve: settle in for the first ~5 minutes, sustain through the middle,
     build over the last ~3 minutes;
   - prefer switching tracks at phrase boundaries where the sections match (drop → drop);
   - live or other-tempo tracks only join through a **bridge**: the dialogue intro, a
     breakdown bar, or the "Hukum" vocal shout, so a tempo change is covered by a moment
     that has no beat.
3. **Absorb the sub-bar remainder** with the existing pre-roll trick (under 1 bar of silence
   at the start).
4. **Seed the shuffle** with the session's start time, so pause, resume or resync can rebuild
   the *same* plan from "time remaining" with no state to save.

## 5. Transitions

| Case | Technique |
|---|---|
| Same grid (language swaps) | Switch at the same bar index with a 1-bar equal-power crossfade. Both tracks are beat-aligned, so the blend stays tight. A hard 12 ms splice on the downbeat also works. |
| Same tempo, different arrangement | Cut on an 8-bar phrase downbeat with a 12 ms splice (v1 already does this) |
| Different tempo | Bridge sections only (§4). Optionally use small `playbackRate` corrections (≤ 0.5%, too small to hear) to lock a live version to the grid |
| Finale | Always the natural run into the finale track's ending, timed so the hit lands on `00:00` |

All of this reuses the v1 scheduler: one `AudioBufferSourceNode` per block, scheduled
ahead of time on the audio clock. A 25-minute session is about 80 eight-bar blocks, which is
fine to schedule all at once.

## 6. UI

- **Remix** toggle in the audio drawer: *Single loop* (v1) or *Shuffle across loaded tracks*.
- **Up next** strip under the progress bar: small labelled chips for the next few blocks,
  for example `TAMIL · drop` → `TELUGU · drop` → `HINDI · break`.
- **Now playing** line: `Hukum (Telugu) · bar 24 · reel`.
- A **Reroll** button that reshuffles everything from the next phrase boundary onwards.

## 7. Build order

1. `tools/analyze_track.py` plus a `tracks.json` holding just the current track (no behaviour change).
2. Multi-file loading and fingerprint matching, with the checklist UI.
3. Language swaps only (same grid): the biggest payoff for the least risk.
4. Phrase-block set lists with the energy curve and seeded shuffle.
5. Bridge transitions for other-tempo or live versions.

## Risks and open questions

- **Catalogue:** confirm which versions actually share the backing track. Running the
  analysis script on each one answers this quickly.
- **Different masters:** dubs may have their own mixes or slightly shifted edits. Each track
  gets its own fingerprint and anchor, so per-track offsets are handled. Edits that move
  sections around need their own section maps.
- **Testing by ear:** every new track needs a listen to its seams and section labels.
- **Rights:** the bring-your-own model still applies. The site ships only analysis metadata.
