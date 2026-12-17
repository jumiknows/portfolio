# Design notes

## Idea

The page is a fall. It opens at 30 km, where Balloon4 went, and ends over English Bay. Content sits on sheets against the left edge so the payload stays in view on the right. On phones the sheets fill the screen and the fall shows in the gaps.

The route is made up. The real Balloon4 did not come down in English Bay.

## Visual language

- Colour comes from the payload: parachute orange and red, yellow tape, circuit board green, foam white, and the near-black sky at 30 km
- Headings use Anybody at one width. An earlier version tied heading width and size to altitude, and it read as inconsistent, so it went
- Six text sizes and eight spacing steps for the whole page, defined in `tokens.css`. The design lint rejects any other
- Reading text is Atkinson Hyperlegible Next. Both fonts are self-hosted
- Facts between sections sit on strips of payload tape, which also keeps them readable over any scenery

## How the scene works

**Terrain.** One polar grid is centred under the camera, with rings packed near the viewer and spread out toward the horizon. It samples three nested maps, 24, 150 and 700 km from centre to edge, so detail is high close up without one enormous texture. Moving the camera means changing a few numbers, not loading tiles.

**Maps.** The coastline is GSHHS survey data. Summits are placed at their real positions and heights. The slopes between them come from a stream-power erosion simulation, so they look like mountains but aren't a survey. Colour starts from NASA's Blue Marble and ETOPO1. Downtown is 300 generic boxes.

**Sky and haze.** For each vertex, the shader steps along the view ray and adds up sunlight scattered by air (Rayleigh), haze (Mie) and absorbed by ozone. Less air above you means less blue, which is why the sky is nearly black at the top. Doing it per vertex instead of per pixel keeps it fast enough for phones. The ground haze is turned down about a third from the physical value so the land keeps its colour.

**Two passes.** The world is drawn in kilometres and the payload in metres, each with its own depth range. One pass for both would run out of depth precision.

**Fallbacks.** The page ships as HTML with a still image. The scene loads after that. It is skipped for reduced motion, data saver, no WebGL 2 or a software renderer. Safari hides the renderer's name, so the scene also draws a test frame before it's shown. If frames are slow it lowers resolution first, then goes back to stills.

**Nothing jumps.** Images have a size before they load, and a resized Arial holds the place of the web fonts. A jump can turn a click on a tab into a click on the paragraph below it.

## How people move through it

- The first screen answers who, what, where he has worked, when he is free and how to reach him. His full name sits once in the corner, and the big heading says what he does. The 30-second version repeats it with a photo
- Scrolling is never taken over. The scene reacts to the scroll, and the page always moves at the speed you set
- The header stays visible and marks the current section, so nobody is stuck in the fall
- Projects are one set of markup with two layouts. Wide screens get a single row of tabs. Phones get an accordion, because hidden tabs are easy to miss on a small screen
- The strongest project is open by default. Every project has its own link, and the browser's find in page opens the project that holds the match
- Photos beyond the first eight are one click away instead of in everyone's path
- The photo wall fills even rows instead of CSS columns. Tab moves left to right, and Safari scrolls to the wrong place inside columns

Based on Nielsen Norman Group's research on tabs and scroll effects, and the Vercel Web Interface Guidelines.

## Access

- Target is WCAG 2.2 AA. axe runs on every project panel in every browser test
- Touch targets are at least 44 pixels, mouse targets at least 24
- Motion can be paused on any screen size and the choice is remembered. Sound starts on the first click, stays quiet in hidden tabs and remembers being muted. It doesn't start by itself for keyboards, phones or reduced motion
- There are no single-key shortcuts. They fire by accident for people who use voice control
- Reduced motion, data saver, no WebGL or a lost graphics card all show stills
- A broken demo shows a message and leaves the rest of the page alone

## Security

GitHub Pages can't send headers, so the content security policy is a meta tag added by `scripts/prerender.mjs`. The page loads nothing from other sites and has no analytics, cookies or forms.

## Trade-offs

- three.js adds about 137 KB compressed. It loads only after the page is readable, and only if the scene will run
- Maps are about 2 MB on a computer and 1 MB on a phone. Streaming tiles would be lighter at first and heavier in total
- The flight computer demo uses timers, not threads. It shows what each version does when a cable comes out, not how Python schedules it

## Content rules

- Graduation date and internship term stay in the first screen
- A demo runs real project code, a tested port of it, or it doesn't ship
- Use the wording and numbers from the resume package
- Photos with other people need their OK first. Strip metadata from every photo

## Design lint

`scripts/design-lint.mjs` fails the build on 27 habits that make a site look generated, such as gradient text, glass panels, fade-in on scroll, badges above the headline, stock icon sets and em dashes.
