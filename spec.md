# BMX Boy — Web Recreation Specification

## 1. Project Overview

**Project name:** BMX Boy Web Recreation

**Project type:** Childhood game recreation

**Target platforms:** Desktop, mobile and tablet web browsers

**Hosting:** Vercel Hobby (Free)

**Primary objective:** Faithfully recreate the original BMX Boy mobile game as a fully playable browser-based game.

The purpose of this project is to bring back childhood gaming memories by recreating the original gameplay, controls, graphics, animations, environments, sound effects, level progression and overall atmosphere.

This is not a modern remake, sequel, reimagining or expanded edition.

The original game is the primary reference throughout development.

## 2. Core Development Principles

- Nostalgia over innovation.
- Original gameplay behavior over realistic physics.
- Faithful graphics over modern visual effects.
- Original controls over complicated mechanics.
- Accuracy over unnecessary architectural complexity.
- Completeness over development speed.
- Quality over feature quantity.

Every design and implementation decision should prioritize fidelity to the original game.

Do not introduce features that were not present in the original game, except necessary browser compatibility and accessibility improvements.

## 3. Reference Research

Original game reference:

https://play.google.com/store/apps/details?id=com.game.BMX_Boy

Research publicly available screenshots, gameplay videos, walkthroughs and historical versions of the original game.

Analyze and document:

- Main menu appearance.
- Terrain selection screen.
- Level selection screen.
- Gameplay interface.
- Character appearance and proportions.
- Bicycle appearance and proportions.
- Character and bicycle animations.
- Acceleration and deceleration.
- Jump height and trajectory.
- Airborne tricks.
- Landing behavior.
- Collision and crash behavior.
- Camera position and movement.
- Terrain geometry.
- Collectible types and placement.
- Checkpoint behavior.
- Level completion conditions.
- Failure conditions.
- Scoring rules.
- Difficulty progression.
- Background music and sound effects.

Create `REFERENCE_ANALYSIS.md` containing reference sources, verified observations, measurements and unresolved questions.

Do not rely solely on existing AI knowledge of the original game.

Do not invent original game behavior and present it as verified fact.

## 4. Technology Stack

- **Language:** TypeScript with strict mode.
- **Game engine:** Phaser 3.
- **Physics:** Custom deterministic 2D arcade physics.
- **Rendering:** WebGL with Canvas fallback where supported.
- **Build tool:** Vite.
- **Styling:** CSS.
- **Audio:** Web Audio API.
- **Persistent storage:** LocalStorage.
- **Unit testing:** Vitest.
- **Browser testing:** Playwright.
- **Code quality:** ESLint and Prettier.
- **Package manager:** npm.
- **Version control:** Git.
- **Repository:** GitHub.
- **Deployment:** Vercel Hobby.

The application must be completely client-side.

No backend, external database, paid API, authentication service or serverless function is required.

## 5. Game Architecture

Implement separate game scenes for:

- BootScene
- PreloadScene
- MainMenuScene
- TerrainSelectScene
- LevelSelectScene
- GameplayScene
- PauseScene
- LevelCompleteScene
- GameOverScene
- SettingsScene, if necessary

Separate responsibilities between:

- Game state management.
- Physics engine.
- Input management.
- Rendering.
- Animation management.
- Audio management.
- Collision detection.
- Level management.
- Scoring.
- Save management.

Use a reusable level engine instead of hardcoding individual gameplay implementations for every level.

Avoid unnecessary architectural complexity.

## 6. Gameplay Mechanics

### 6.1 Bicycle Movement

Reproduce the original BMX Boy arcade-style bicycle movement.

Implement:

- Horizontal acceleration.
- Maximum movement speed.
- Natural deceleration.
- Uphill and downhill movement.
- Terrain following.
- Bicycle wheel rotation.
- Character pedaling animation.
- Airborne movement.
- Jumping.
- Landing.
- Crashing.
- Respawning.
- Bicycle and character rotation.

All physics parameters must be configurable.

Calibrate the following against reference gameplay:

- Acceleration.
- Maximum speed.
- Gravity.
- Jump velocity.
- Ground friction.
- Air movement.
- Landing tolerance.
- Terrain slope behavior.
- Collision boundaries.

Avoid realistic bicycle simulation when it negatively affects the original arcade gameplay experience.

### 6.2 Controls

Preserve the original two-button control system.

Verify the original button positions and behavior through reference research.

Mobile:

- Jump button.
- Accelerate button.
- Simultaneous button presses.
- Continuous button holding.
- Repeated button tapping.
- Multi-touch support.

Desktop:

- Space or Arrow Up: Jump.
- Arrow Right or D: Accelerate.
- Escape: Pause.
- R: Restart.

Desktop keyboard controls are browser compatibility additions and must not alter the original gameplay mechanics.

Do not introduce braking, steering or dedicated trick controls unless verified in the original game.

### 6.3 Jumping and Tricks

Implement:

- Responsive jumping.
- Accurate jump trajectory.
- Appropriate airborne bicycle rotation.
- Character stunt animations.
- Trick detection.
- Trick-based score bonuses.
- Successful landing detection.
- Crash detection.

Match the original trick triggers, animation sequences and scoring behavior wherever references allow.

### 6.4 Collision Detection

Support:

- Ground surfaces.
- Sloped terrain.
- Platforms.
- Ramps.
- Walls.
- Static obstacles.
- Moving obstacles present in the original game.
- Gaps.
- Collectibles.
- Checkpoints.
- Finish markers.

Prevent collision tunneling and inconsistent collision responses.

Collision boundaries must correspond naturally to visible game objects.

### 6.5 Crashes and Respawning

Reproduce the original game's failure and recovery mechanics.

Implement:

- Crash animations.
- Checkpoint activation.
- Respawn positioning.
- Remaining attempts or lives, where applicable.
- Score retention or reset.
- Level restart.
- Game-over conditions.

Do not introduce health bars, shields or other modern survival mechanics.

## 7. Level System

### 7.1 Campaign Structure

The original campaign structure is the target:

- Three terrain environments.
- 90 playable levels.
- Progressive difficulty.
- Sequential level unlocking.
- Persistent completion records.

Verify the original terrain names, appearance and progression order.

### 7.2 Level Design

Levels must be hand-authored and deterministic.

Each level must support:

- Starting position.
- Finish position.
- Terrain geometry.
- Platforms.
- Ramps.
- Gaps.
- Obstacles.
- Collectibles.
- Checkpoints.
- Background configuration.
- Difficulty configuration.

Preserve the original game's level design philosophy, terrain rhythm, obstacle placement patterns and jumping challenges.

Where reproduction rights are available, accurately reproduce the original level layouts.

Otherwise, create independently authored layouts that preserve the original gameplay characteristics.

Do not substitute procedural generation for the original campaign structure.

### 7.3 Level Data Format

Store levels using structured JSON or TypeScript data files.

Each level should contain:

- Level ID.
- Terrain ID.
- World width.
- Spawn coordinates.
- Finish coordinates.
- Terrain segments.
- Platforms.
- Obstacles.
- Collectibles.
- Checkpoints.
- Background settings.
- Physics overrides.

Implement automatic level validation.

A development-only level editor may be implemented to improve accuracy and maintainability.

## 8. Visual and Art Direction

Preserve the classic early-2010s mobile game aesthetic.

Requirements:

- Classic 2D cartoon graphics.
- Familiar color palettes.
- Original-style landscape composition.
- Familiar rider and bicycle proportions.
- Simple character animations.
- Recognizable terrain objects.
- Original-style backgrounds.
- Minimal gameplay interface.
- Appropriate background parallax.
- Consistent sprite scale.

Do not modernize the graphics.

Avoid:

- Photorealistic rendering.
- 3D graphics.
- Neon lighting.
- Glassmorphism.
- Excessive particle effects.
- Cinematic effects.
- Modern dashboard-style interfaces.
- Unnecessary visual enhancements.

### 8.1 Asset Requirements

Provide properly licensed or independently created assets for:

- Rider.
- Bicycle.
- Bicycle wheels.
- Pedaling animations.
- Jumping animations.
- Trick animations.
- Crash animations.
- Terrain tiles.
- Platforms.
- Ramps.
- Obstacles.
- Collectibles.
- Checkpoint markers.
- Finish markers.
- Background layers.
- Menu buttons.
- Gameplay controls.
- Fonts.
- Background music.
- Sound effects.

Prioritize visual fidelity to the original reference.

Use sprite sheets and texture atlases where appropriate.

Document asset sources and permissions in `ASSET_LICENSES.md`.

## 9. Camera System

Reproduce the original side-scrolling camera behavior.

Requirements:

- Follow the player horizontally.
- Maintain appropriate forward visibility.
- Preserve consistent world scale.
- Match reference camera offsets.
- Handle jumping naturally.
- Clamp camera movement to level boundaries.
- Reset correctly after respawning.
- Support reference-accurate background parallax.

Avoid unnecessary camera shaking, zooming or cinematic transitions.

## 10. Scoring and Progression

Reproduce the original scoring system.

Implement:

- Collectible-based points.
- Trick-based bonus points.
- Level completion results.
- High scores.
- Level unlocking.
- Best results per level.
- Completion status.

Research exact collectible types, scoring values and progression rules.

Do not introduce:

- Experience points.
- Skill trees.
- Upgrade currencies.
- Equipment progression.
- Daily rewards.
- Modern achievement systems unless present in the original.

## 11. User Interface

Recreate the original menu flow and gameplay presentation.

### Main Menu

- Original-style title presentation.
- Play button.
- Sound controls.
- Other verified original menu elements.

### Terrain Selection

- Three terrain environments.
- Original-style navigation.
- Appropriate terrain illustrations.

### Level Selection

- Level grid.
- Locked and unlocked states.
- Completion indicators.
- Navigation between terrain environments.

### Gameplay HUD

- Score.
- Level information.
- Remaining attempts, where applicable.
- Collectible indicators, where applicable.
- Pause button.
- Jump button.
- Accelerate button.

### Pause Screen

- Resume.
- Restart.
- Return to level selection.
- Sound settings, where applicable.

### Level Completion Screen

- Completion results.
- Score information.
- Next-level navigation.
- Retry option, where applicable.

### Game Over Screen

- Retry option.
- Return to level selection.

Match the original layout, colors, proportions and interaction flow as closely as possible.

## 12. Audio System

Preserve the nostalgic audio atmosphere.

Implement:

- Background music.
- Bicycle movement sounds, where applicable.
- Jump sounds.
- Collectible sounds.
- Trick sounds.
- Crash sounds.
- Checkpoint sounds.
- Level completion sounds.
- Button interaction sounds.

Use authorized original audio or independently produced audio with appropriate licensing.

Provide music and sound controls.

Initialize audio after user interaction to comply with browser autoplay restrictions.

Prevent duplicate audio playback during scene transitions.

## 13. Save System

Use LocalStorage for persistent game progress.

Save:

- Save schema version.
- Unlocked levels.
- Completed levels.
- Best scores.
- Collectible records, where applicable.
- Music preferences.
- Sound preferences.

Requirements:

- Automatically save level completion.
- Restore progress after refreshing.
- Recover gracefully from invalid save data.
- Support save schema migrations.
- Provide a confirmed reset-progress option.

No accounts, cloud saves or external databases.

## 14. Responsive Design and Browser Compatibility

Support:

- Android Chrome.
- iOS Safari.
- Desktop Chrome.
- Firefox.
- Microsoft Edge.
- Safari.
- Tablet browsers.

Prioritize landscape gameplay.

Preserve the original game aspect ratio through proportional scaling and letterboxing when necessary.

Do not stretch graphics to fill the viewport.

Implement:

- Responsive canvas scaling.
- Touch controls.
- Keyboard controls.
- Multi-touch input.
- High-DPI display support.
- Safe-area insets.
- Browser resize handling.
- Fullscreen support where available.
- Landscape orientation guidance for portrait devices.

Prevent accidental scrolling, text selection and unwanted touch gestures within the gameplay area.

## 15. Performance Requirements

- Target stable 60 FPS.
- Use a fixed physics timestep.
- Maintain deterministic physics behavior.
- Use sprite atlases.
- Reuse frequently created objects.
- Minimize unnecessary memory allocations.
- Optimize texture sizes.
- Compress audio and images.
- Load terrain-specific assets when required.
- Target an initial download below 5 MB where practical.
- Target total production assets below 30 MB where practical.
- Pause gameplay when the browser tab becomes hidden.
- Prevent memory leaks during scene transitions.
- Avoid unnecessary third-party dependencies.

Measure performance on desktop and mobile browsers.

## 16. Project Structure

    bmx-boy-web/
    ├── public/
    │   └── assets/
    │       ├── characters/
    │       ├── bicycles/
    │       ├── terrains/
    │       ├── backgrounds/
    │       ├── obstacles/
    │       ├── collectibles/
    │       ├── ui/
    │       ├── fonts/
    │       └── audio/
    ├── src/
    │   ├── game/
    │   │   ├── scenes/
    │   │   ├── entities/
    │   │   ├── physics/
    │   │   ├── systems/
    │   │   ├── input/
    │   │   └── config/
    │   ├── levels/
    │   ├── storage/
    │   ├── types/
    │   ├── utils/
    │   ├── styles/
    │   └── main.ts
    ├── tests/
    │   ├── unit/
    │   ├── e2e/
    │   └── replays/
    ├── docs/
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── vercel.json
    ├── AGENTS.md
    ├── SPEC.md
    ├── REFERENCE_ANALYSIS.md
    ├── ASSET_LICENSES.md
    ├── DEVELOPMENT_LOG.md
    └── README.md

## 17. Automated Testing

### 17.1 Unit Testing

Test:

- Acceleration.
- Maximum speed.
- Gravity.
- Jumping.
- Landing.
- Collision detection.
- Crash detection.
- Checkpoint activation.
- Respawning.
- Score calculation.
- Level unlocking.
- Save serialization.
- Invalid save recovery.
- Level data validation.

### 17.2 Browser Testing

Use Playwright to verify:

- Successful game loading.
- Main menu navigation.
- Terrain selection.
- Level selection.
- Keyboard input.
- Touch input.
- Simultaneous button presses.
- Level restart.
- Pause and resume.
- Level completion.
- Game-over behavior.
- Save persistence after refreshing.
- Responsive layouts.
- Asset loading.
- Browser console errors.

### 17.3 Automated Gameplay Simulation

Implement a deterministic gameplay simulation and replay system.

The system must be capable of:

- Recording player input.
- Replaying input sequences.
- Simulating complete levels.
- Detecting impossible jumps.
- Detecting unreachable collectibles.
- Detecting broken checkpoints.
- Identifying collision bugs.
- Identifying inconsistent physics.
- Validating level completion paths.
- Reproducing reported gameplay bugs.

Maintain successful replay recordings for regression testing.

Every shipped level must have a verified completion path.

### 17.4 Visual Regression Testing

Capture screenshots of:

- Main menu.
- Terrain selection.
- Level selection.
- Gameplay.
- Character animations.
- Terrain environments.
- Level completion.
- Game-over screen.

Compare screenshots and gameplay recordings against original reference material.

Identify and correct significant visual deviations.

## 18. Vercel Deployment

Deploy the game as a static Vite application.

Configuration:

- Hosting plan: Vercel Hobby.
- Framework preset: Vite.
- Install command: npm ci.
- Build command: npm run build.
- Output directory: dist.
- Environment variables: None.
- Backend services: None.
- Serverless functions: None.
- External database: None.
- Custom domain: Not required.

All game assets must be served as static files.

The game must work through a standard Vercel subdomain.

Configure `vercel.json` with:

    {
      "$schema": "https://openapi.vercel.sh/vercel.json",
      "framework": "vite",
      "installCommand": "npm ci",
      "buildCommand": "npm run build",
      "outputDirectory": "dist"
    }

Keep the project non-commercial and within Vercel Hobby usage limits.

Ensure the production build works without any paid infrastructure.

## 19. Security and Privacy

- Do not collect personal information.
- Do not implement user tracking.
- Do not include advertisements.
- Do not require registration.
- Do not expose API keys or credentials.
- Do not include unnecessary external scripts.
- Validate saved game data.
- Review dependencies for known vulnerabilities.
- Commit the dependency lockfile.
- Use HTTPS in production.
- Configure appropriate security headers.

The game must remain fully playable without third-party analytics or tracking services.

## 20. Explicitly Out of Scope

Do not implement:

- Multiplayer.
- Online leaderboards.
- User registration.
- In-app purchases.
- Advertisements.
- Battle passes.
- Character customization.
- Bicycle upgrades.
- Open-world exploration.
- Daily challenges.
- Endless mode.
- Modernized graphics.
- Procedural campaigns.
- Blockchain or NFT features.

Do not introduce features absent from the original game unless required for browser compatibility.

## 21. Fidelity Acceptance Criteria

The recreation must:

- Feel familiar to original BMX Boy players.
- Preserve the original two-button gameplay.
- Reproduce comparable acceleration and movement behavior.
- Reproduce comparable jumping and landing behavior.
- Preserve familiar bicycle and character animations.
- Maintain the classic 2D visual atmosphere.
- Preserve familiar terrain characteristics.
- Reproduce verified scoring and progression mechanics.
- Maintain familiar camera movement.
- Preserve the original menu flow.
- Avoid unnecessary modern features.
- Work on desktop and mobile browsers.
- Preserve progress after refreshing.
- Operate without known game-breaking bugs.

Compare reference gameplay and recreated gameplay using measurable characteristics.

Document every significant deviation from the original.

## 22. Definition of Done

The project is complete when:

- All core gameplay mechanics are functional.
- All three original terrain environments are represented.
- All 90 target levels are implemented and validated.
- Every shipped level has a verified completion path.
- Character and bicycle animations are complete.
- Menus and navigation are functional.
- Sound effects and background music are implemented.
- Saved progress persists correctly.
- Mobile and desktop controls function correctly.
- Automated tests pass.
- Visual regression checks are completed.
- Performance requirements are evaluated.
- The production build succeeds.
- No placeholder assets remain.
- No known critical or game-breaking bugs remain.
- Asset permissions are documented.
- Deployment instructions are complete.
- Fidelity limitations are documented.

Do not consider a basic prototype to be a finished product.

## 23. Intellectual Property and Publishing

This is an unofficial childhood game recreation project.

An exact public reproduction of the original assets, branding, music and protected level designs requires appropriate permission from the rights holder.

Where authorization is available, prioritize accurate reproduction of the original content.

Otherwise, use independently implemented code, independently authored levels, properly licensed assets and a distinct public title while preserving the original gameplay characteristics.

Do not represent the recreation as an official release.

## 24. Documentation

Maintain:

- `README.md`: Installation, usage and deployment instructions.
- `SPEC.md`: Complete project requirements.
- `AGENTS.md`: AI coding agent instructions.
- `REFERENCE_ANALYSIS.md`: Original game research and verified observations.
- `ASSET_LICENSES.md`: Asset sources and permissions.
- `DEVELOPMENT_LOG.md`: Implementation decisions, discoveries and fixes.
- `docs/`: Architecture, physics, level format and testing documentation.

Keep documentation consistent with the actual implementation.

## 25. Long-Term Project Vision

BMX Boy is the first entry in a collection of childhood game recreations.

Future projects should be able to reuse relevant components, including:

- Input management.
- Audio management.
- Save management.
- Responsive canvas scaling.
- Browser compatibility utilities.
- Gameplay simulation.
- Automated testing infrastructure.

Keep each game independently deployable.

Do not overengineer a shared gaming platform during the first project's development.

The primary mission is to preserve childhood gaming memories through accessible browser experiences.

The goal is not to create a better version of BMX Boy.

The goal is to bring back the BMX Boy experience that players remember from their childhood.