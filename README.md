# Ernest Wong: portfolio

The source for [jumiknows.github.io/portfolio](https://jumiknows.github.io/portfolio/).

The page starts at 30 km with the Balloon4 payload and Stitch the cat, and falls to English Bay as you scroll, where you land at sunset. You can also ride up from the sea with Stitch.

## What runs on the page

| Demo | What it is | How it's checked |
| --- | --- | --- |
| The descent | A WebGL view of Vancouver from a parachute, drawn with three.js and custom shaders | Air pressure and temperature are tested against the 1976 standard atmosphere, and the balloon grows by the same numbers |
| Flight computer | Both versions of the [Balloon4](https://github.com/jumiknows/Balloon4-Flight-Computer) logger, ported from Python | Tests cover the endless echo loop in 2024 and the timeout in 2026 |
| Parking garage puzzle | A made-up building that shows how I graded the takeoff agents at Oakmont. Nothing in it comes from a real project | Tests check the score at every step |
| Beat my model | One real week of wildfires in Washington against the [ESPER](https://github.com/jumiknows/dubhacks-2026) model's own picks | `wildfire/build.mjs` makes the data. Tests check every number the site says about it |
| Home server | The rules my server uses to turn itself off, ported from its real script | Tests cover the six quiet checks, and the error that the first version mistook for a no |
| Mind the Nose | A game from its own project, as one finished file. Claude wrote the code from my brief | Browser tests check that it opens, stays off the network and links back here |
| Cartoon studio | Five seconds of a cartoon about Stitch, drawn by a Python and GLSL studio that Claude runs and I direct | Browser tests check that the film only downloads when someone presses play |
| CPU simulator | The C++ from the [pipeline simulator](https://github.com/jumiknows/Processor-Pipeline-Simulator), compiled to WebAssembly | 40 random programs must take as many cycles as the native build |
| ShareGuard | The secret detector from [shareguard](https://github.com/jumiknows/shareguard) | Detector tests |
| Image lab | Dithering and DCT from [multimedia-systems-lab](https://github.com/jumiknows/multimedia-systems-lab) | Output is compared with the original Java |

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Checks, lint, types and unit tests, then builds, writes the rendered page and the notes into `dist` so they can be read without JavaScript, and runs the design lint |
| `npm run test:e2e` | Opens the built site in Chrome, Firefox and Safari's engine, on desktop and phone sizes |
| `CHROME_PATH=/path/to/chrome npm run test:e2e` | The same tests in a Chrome you already have |

Pull requests run all of it. Pushing to `main` builds and deploys.

Add `?scene=high` or `?scene=low` to the address to force the live scene on a machine without a GPU.

## Where things live

```text
src/content.ts        Copy, links, jobs, school and awards
src/components/       Page sections and demos
src/notes/            Engineering write-ups, one file each
src/scene/            Terrain, atmosphere, clouds, payload and parachute
src/lib/              Air model, flight computer, pipeline loader, detector, image transforms, sound
src/styles/           Tokens, descent, sheets, demos. All media queries are in responsive.css
wasm/pipeline/        C++ source, the small bridge and build.sh
wildfire/             The public fire records for the game, and the script that puts them on the model's map
public/scene/         Maps, cut-outs and the stills used when WebGL isn't available
public/photos/        WebP photos with metadata removed
public/projects/      The nine project pictures
public/clips/         The cartoon and its still
public/mind-the-nose/ The game, exactly as its own project built it
scripts/              Quality check, prerendering, share pictures and design lint
public/404.html       What a broken link shows
tests/                Unit tests and their reference data
tests/e2e/            Browser tests: accessibility, keyboard, demos, phones, no JavaScript
```

## Update the resume

`public/Ernest-Wong-Resume.pdf` is the General SWE version from the resume package, with the security clearance line left out because this copy is public. Replace the file to update it. The build also copies it to `resume.pdf`, its old name, so links already sent out keep working. `public/resume.html` is the two-page web version.

## Rebuild the wildfire week

```bash
git clone https://github.com/jumiknows/dubhacks-2026 ../dubhacks-2026
node wildfire/build.mjs ../dubhacks-2026
```

It places each fire on the model's squares, checks that all 1,751 squares are where they should be, writes `src/wildfireWeek.json` and prints the numbers the site uses. The top of the script says where the fire records come from.

## Update the first screen

`profile` in `src/content.ts` holds the greeting, the internships so far, the graduation date and the term he's looking for. Add the next internship to the top of `jobs` as soon as it's confirmed, and change the rows "Now", "In 2027" and "Before" in `quick` with it. Keep it to four rows so phones still fit it under Stitch.

## Add a job

Add it to the second `jobs` list in `src/content.ts`. Jobs go by the month they started, newest first, like the resume. `best` is the one thing to know about it, in one or two sentences. Everything else goes in `more` and opens on a click.

## Write a note

Notes are short engineering write-ups at `notes/<slug>/`. Add a file to `src/notes/`, list it in `src/notes/index.ts`, link to it from the section it belongs to, and add its slug to `tests/e2e/notes.spec.ts`. The build turns each one into a page with no JavaScript. Run `npm run cards` after a build to make the picture LinkedIn shows when someone shares it, then build again. The same command remakes the picture for the home page.

## Add a project

Add it to the `projects` list in `src/components/Projects.tsx`, with what it is, what he did, and up to four tools. The list goes by what would impress a recruiter most, not by date, and the page shows it: the first project gets a whole row, the next two share one, and the rest go three to a row. Keep it at nine so every row is full.

Put a picture at `public/projects/<id>.webp`, 1200 pixels wide for the first three and 728 for the rest. Pictures in the same row need the same shape: 728 by 401, or 728 by 361 in the last row. Smaller things go in `moreCode` in `src/content.ts`, in the row under the pictures.

## Update the game

Replace `public/mind-the-nose/index.html` with the new single-file build, and `share.jpg` if the title screen looks different. `scripts/prerender.mjs` adds the share picture, the security policy and the link back here, so the file itself never needs editing.

## Update the photos

Export photos as WebP into `public/photos/`, add each name and size to `src/photoSizes.json`, and use `<Photo>`. The wall fills rows in the order of the list in `src/content.ts`, so if one photo ends up alone and huge, swap it with a neighbour. Remove location data first. The quality check fails the build if a photo still has EXIF data or the resume PDF is truncated.
