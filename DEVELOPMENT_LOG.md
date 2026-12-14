# Development log

## 2026-12-14

- Started from the supplied specification. Built a distinct BMX game with independent assets and 90 authored course sequences.
- Verified full pickup routes and all checkpoint starts with deterministic input. Added compressed player recordings and a regression fixture for each finish.
- Inspected Chrome screenshots and moved the title rider below the audio controls. Added screenshot baselines. Corrected a cloud wrap discontinuity and reduced the density of desert cacti.
- A 2× canvas sampled about 50 frames/s on a phone profile. Capping coarse-pointer raster scale at 1.25× raised that run to about 60 frames/s. Desktop was roughly 60 frames/s. Samples span 90 animation callbacks in headless Chrome, with 960 × 540 desktop and 844 × 390 mobile emulation at DPR 2. These are short local measurements. Real phones, Firefox, Safari and Edge still need device testing.
- Checked a Vite preview with the deployment headers, including local fonts, keyboard input after resume and absence of development hooks. No live deployment or original-game parity certification was performed.
- Clean npm ci from the local package cache, TypeScript, ESLint, seven unit tests, five Chrome scenarios, eight image comparisons, Vite production build and production smoke passed. npm audit reported zero known vulnerabilities. Initial production JavaScript measured about 342 KB gzipped. The full static output is about 1.2 MiB.

## Audio pass

- Composed a 16-bar, 126 BPM swing loop with a mallet lead, offbeat chords, bass, drums and a riding-only shaker. Scheduled notes against the Web Audio clock.
- Added pitch slides, softer crash sounds, rising star sequences and result jingles. Split the music and effects outputs so saved mute settings fade immediately and pause stops the backing track.
- Added a Chrome test that samples both audio outputs during play, pause and mute changes.

## Supplied music

Replaced the synthesized backing loop with the supplied Vorbis track and an MP3 compatibility copy. Kept sound effects and jingles on their separate channel. Verified playback, pause, mute and fallback in Chrome. Playwright now starts a dedicated server on port 15173 to avoid testing unrelated apps.
