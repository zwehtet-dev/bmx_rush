# BMX Rush

A standalone, single-player BMX arcade game with 90 hand-authored trails through Pine Peaks, Red Mesa and Frost Ridge. The fox, courses and artwork are original. Background music comes from the supplied recording. This game is unaffiliated with BMX Boy or its publisher.

![BMX Rush title screen](tests/visual/menu.png)

## Run

Use Node 22.12+ or 24 and npm. Run `npm ci` followed by `npm run dev`. Open the URL Vite prints. For a production preview run `npm run build` then `npm run preview`.

## Play

Select Play → Pine Peaks → 1. Hold Ride, Right or D to accelerate. Release to coast. Tap Jump, Space or Up before an obstacle. A second tap early in the jump extends both legs behind the rider. Tap closer to the apex to do a no-footer instead. Land to bank the bonus. Follow the stars to line up jumps and keep your speed up for long gaps.

Use Escape or the pause icon for the menu. R restarts the current level. The three hearts are attempts. Flags mark recovery points. Reach the checkered flag to unlock the next trail. Music and effects can be toggled independently. The sliders icon opens settings, where clearing progress requires confirmation.

Progress stays in local storage on this browser and origin. Blocked storage allows play for the current session. Private browsing and clearing site data can remove records. There are no ads, analytics, accounts or network services.

## Verify

Run `npm run lint`, `npm test`, `npm run build`, `npm run e2e` and `node tests/production.mjs`. Browser tests default to locally installed Google Chrome. Alternatively run `npx playwright install chromium` and set CHROME_CHANNEL=chromium. Keep port 15173 available. See [testing notes](docs/engineering.md).

## Deploy on Vercel

Import the repository with this directory as the project root on a personal Hobby account for noncommercial use. Leave the Vite settings supplied by vercel.json. The install command is `npm ci`, the build command is `npm run build` and the output is `dist`. No environment variables, functions or external storage are needed. From a local checkout, `npx vercel` creates a preview and `npx vercel --prod` publishes after authentication. Verify the resulting HTTPS URL by finishing the first trail and refreshing the level selection. Stay within the account's free usage allowance.

See [reference boundaries](REFERENCE_ANALYSIS.md), [asset credits](ASSET_LICENSES.md), [project spec](spec.md) and [development log](DEVELOPMENT_LOG.md).
