# ScapeJourney — A beginner-friendly OSRS wiki

**Just finished Tutorial Island and wondering what to do in Lumbridge?** ScapeJourney helps you pick a first goal in Old School RuneScape, find what you need and remember where you left off. Available in English and German.

## Start here

- **Want a first quest?** Search for *Cook’s Assistant*. Check where to start and what to bring, then use the item guides to track down the ingredients.
- **Want to train combat?** Open the Attack beginner tutorial. It shows you how to equip a bronze shortsword, choose the right combat style and check that you’re earning Attack XP.
- **Wondering what comes next?** Mark completed quests in your journal and browse the quest route for your next goal. You can track progress manually or sync a character.

## Run the handbook locally

1. Clone or download this repository and install Node.js 24 or newer if needed.
2. Open a terminal in the folder containing this README.
3. Run `node start.mjs` and open [ScapeJourney](http://127.0.0.1:4173/).
4. Stop the server with Ctrl+C. Restart it after editing files to rebuild the app.

No npm install, API keys or personal account are required. The server binds to the local computer. To use a different port, set the PORT environment variable before launching it. Opening index.html directly bypasses the backend and will not load the full handbook.

## Features and data

World → Pets covers 83 pets and companions. Play → Achievements covers 492 diary tasks across 12 regions and 655 combat tasks. These guides are a December 2026 snapshot. The lists do not import completion status. The bundled inventory icons and larger previews work offline with the local server. Additional action images load from the Wiki. German guide text includes machine translations.

The collection guides adapt OSRS Wiki contributors’ [Pet](https://oldschool.runescape.wiki/w/Pet), [Achievement Diary](https://oldschool.runescape.wiki/w/Achievement_Diary) and [Combat Achievements](https://oldschool.runescape.wiki/w/Combat_Achievements/All_tasks) pages and individual pages linked in the guide. Text has been condensed, reorganised and translated under [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/). Game imagery © Jagex.

The snowflake switch in the header turns snowfall, holiday lights, holly, pine garlands, icicles and eight winter panoramas on or off. Desert locations keep their sunny scenery and festive lights without snow or ice. With no saved choice, December starts in winter mode unless reduced motion is enabled. If enabled manually with reduced motion, snow is static. The EN/DE switch and winter preference use browser storage. The local site has separate settings and progress from the hosted site. Personal saves are not included.

The handbook ships with the quest, item, location, character and guide datasets. Live prices, player sync, news, polls, Wiki imagery, item icons and map tiles use external services. Internet access is needed for those requests. Availability and rate limits depend on each service. Some German guide text is machine translated.

## Project structure

- `public/index.html`, `public/portal.js` and `public/trail.js` provide the shared layout, navigation and player panel.
- `public/weather.js` and `public/weather.css` provide the switch, seasonal effects and illustrated section titles. The landscape strips are in `public/regions1.webp` and `public/regions2.webp`, with seasonal variants in `public/winter1.webp` and `public/winter2.webp`.
- `public/local.js`, `public/lexicon.js` and `public/de.json` handle translation and item links.
- `worker.mjs`, `atlas-worker.mjs` and `feeds.mjs` provide the backend. Run `node build.mjs` to generate the bundled worker at `dist/server/index.js`. The output is regenerated on startup.
- Run `node check.mjs` from the project directory to check guide data, translations, images and item references.

## Privacy and publishing

New visitors start as **Guest**. Each named character has a separate journal in browser storage. Guest progress stays in the guest journal. Choose **Sync player** to send a character name through the server to the public OSRS HiScores and WikiSync services.

The build uses `feed-snapshot.json` for public news and polls when live feeds are unavailable. Keep personal backups outside `public/`, whose files can be served to visitors.

Use Git to publish the source. Review `git status --short` before committing. Local backups named `backup*.json`, deployment settings in `.openai/`, environment files and generated output in `dist/` are ignored. Manual uploads can still include ignored files.

## Credits

ScapeJourney is an independent fan project. See the handbook footer and the license files in `public/` for credits, attribution and third-party terms.
