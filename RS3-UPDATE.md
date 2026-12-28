# ScapeJourney • RuneScape 3

Apply this update to the existing GitHub / Cloudflare project after the Krilliscape update. Keep your existing public/api-config.js, wrangler.jsonc, build scripts and OSRS data. The ZIP only contains the changed files. Merge the public folder and review index.html and worker.mjs before replacing any local custom edits.

Run these checks in the repository root.

    node check-rs3.mjs
    node check-handbook.mjs
    node check-player.mjs
    node cloudflare-build.mjs

Commit the files on your connected branch. Cloudflare should use the existing build and deploy commands. Test both games with the header selector. For GitHub Pages, the API requests use your configured Cloudflare Worker. Test the live site over HTTPS. This project loads JSON and modules over HTTP and cannot run directly from Finder.

## Content

Includes December 2026 snapshots of the RuneScape Wiki quest timeline, quest requirements, NPCs, skills, powers, pets, achievements, dungeons and locations. Adaptations are credited to RuneScape Wiki contributors under CC BY-NC-SA 3.0, with links to individual source pages and revision histories. Keep those credits and licence conditions. RuneScape images and marks belong to Jagex. See the Sources screen for links. The market snapshot is from Weird Gloop on 27 December 2026. Individual price refreshes, the news feed, and player data depend on third-party availability and privacy settings.

Skill guides and quest introductions are bilingual. Archive descriptions and in-game names generally retain English. The historical polls cover selected years through 2023. Achievements and pets are tracked manually. Character data is stored per browser and name, separately from OSRS. The action bar is a planning tool. No in-game inputs are automated.

## Storybook update

Merge this folder into your ScapeJourney repository. This cumulative update includes the earlier RS3 handbook. Keep the existing API configuration and the OSRS files. Use the complete public/rs3 directory so item sprites stay aligned with the catalogue. The worker now supports extra item information from the RuneScape Wiki. The full walkthroughs, encounter guides and new training methods are in English. Map markers show areas and may differ from the actual entrances.

The Sources page and each guide link to the original material. Quest dialogue and RuneScape graphics © Jagex Ltd. Adapted guide text, quest information, images and maps from RuneScape Wiki contributors under CC BY-NC-SA 3.0 where applicable. Community strategy links go to the PvM Encyclopedia. Prices are snapshots until refreshed.
