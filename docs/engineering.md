# Engineering notes

## Runtime

Phaser manages the scene lifecycle and renders a single shared canvas texture. The vector artwork uses a 960 × 540 coordinate space. A 1.25× raster cap on coarse pointers and 1.5× desktop cap limit texture upload bandwidth. DOM buttons provide native keyboard focus and pointer capture. The CSS preserves aspect ratio and accounts for safe areas. Sound starts with a user gesture. Web Audio loops the supplied OGG across scenes, with an MP3 fallback. Music resumes from its previous position after pausing, muting or switching tabs.

The gameplay loop accumulates elapsed time and executes 120 simulation steps per second. Frames contribute at most 100 ms so the game cannot advance several seconds when a tab stalls. Visibility loss pauses gameplay. The camera tracks horizontal movement only. Wheel spin follows distance. On slopes the bike aligns with the surface. Horizontal travel per tick is capped at 2.84 units. Obstacle collision uses an inset rider envelope. Falling below the course or landing too deeply inside terrain costs an attempt. Respawning keeps pickups, score and the last grounded checkpoint. Trick points require at least 120 units of progress since the previous credited landing.

## Tracks

Each line of the three route strings in src/courses.ts represents one level. Each symbol expands into fixed geometry and pickups, in order. No random selection is involved.

| Symbol | Section |
| --- | --- |
| . | Straight |
| b | Crate |
| h | Uphill and downhill ramps |
| g | 140-unit gap |
| p | Elevated platform |
| w | Double crate wall |
| m | Bouncing ball |
| x | 212-unit gap |
| Space | Checkpoint with acceleration room |

Keep the row ordering stable because version 2 saves index records by level. The length of the completed prefix determines the next unlock. Version 1 numeric scores migrate to records with an initial pickup count of zero.

## Tests and replays

Ride.step accepts bit 0 for sustained acceleration and bit 1 for a new jump press. Ride.record stores consecutive identical commands with their durations. In development, inspect window.testRide.record during a run. Reproduce a recording by creating a Ride for the same level and stepping each keys value for its ticks duration. The production build removes the window property.

tests/replays.json holds zero-based jump ticks for each level under uninterrupted acceleration. tests/paths.ts derives a path independently of the replay fixture. Unit tests verify all prizes, scores, recovery points and replay finishes. If geometry changes, review the new path and replace only the changed fixture rows. A failed path is a regression signal, not proof that no other solution exists.

Playwright tests exercise actual keyboard and touch events. The first level also runs in real time. Tests accelerate selected failure and recovery paths with the development simulation. Screenshots in tests/visual cover menus, terrains, gameplay and both outcomes. Results in test-results include moving trick and touch frames for manual review. Verify changes before using npm run e2e -- --update-snapshots. The production smoke test runs Vite preview with the headers from vercel.json.
