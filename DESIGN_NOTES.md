# Design notes

## Idea

The page is a fall. It opens at 30 km, where Balloon4 went, and ends over English Bay at sunset. Content sits on sheets against the left edge so the payload stays in view on the right. On phones the sheets fill the screen and the fall shows in the gaps.

The route is made up. The real Balloon4 did not come down in English Bay.

## Visual language

- Colour comes from the payload: parachute orange and red, yellow tape, foam white, and the near-black sky at 30 km
- Headings use Anybody at one width. An earlier version tied heading width and size to altitude, and it read as inconsistent, so it went
- The light tells the story. It starts nearly black, turns blue, and the gold is saved for the landing
- Six text sizes and eight spacing steps for the whole page, defined in `tokens.css`. The design lint rejects any other
- Reading text is Atkinson Hyperlegible Next. Both fonts are self-hosted
- Facts between sections sit on strips of payload tape, which also keeps them readable over any scenery

## How the scene works

**Terrain.** One polar grid is centred under the camera, with rings packed near the viewer and spread out toward the horizon. It samples three nested maps, 24, 150 and 700 km from centre to edge, so detail is high close up without one enormous texture. Moving the camera means changing a few numbers, not loading tiles.

**Maps.** The coastline is GSHHS survey data. Summits are placed at their real positions and heights. The slopes between them come from a stream-power erosion simulation, so they look like mountains but aren't a survey. Colour starts from NASA's Blue Marble and ETOPO1. Downtown is 300 generic boxes.

**Sky and haze.** For each vertex, the shader steps along the view ray and adds up sunlight scattered by air (Rayleigh), haze (Mie) and absorbed by ozone. Less air above you means less blue, which is why the sky is nearly black at the top. Doing it per vertex instead of per pixel keeps it fast enough for phones. The ground haze is turned down about a third from the physical value so the land keeps its colour.

**Sunset.** Nothing about it is painted on. The sky, the clouds, the sea and the towers all read the same sun direction, so lowering the sun changes them together. It stays put until 9 km because the maps have their shading baked in for a sun at that height.

| Height | Sun above the horizon |
| --- | --- |
| 30 to 9 km | 25° |
| 1.4 km | 15° |
| 0.4 km | 5° |
| The sea | 4° |

Below 1.4 km the parachute turns around to face it. It never turns faster than 75 degrees a second, or 26 on a ride, however fast someone scrolls. Three things needed help at that low angle: clouds and water get warmer near the sun and violet away from it, land goes dark because you're looking at its shaded side, and the parachute glows in its own colour, so the red stays red. Downtown gets the same orange light as the box, on the walls that face the sun.

People drag to look around on the ride, so check any change to the light in every direction. The first version only looked right facing the sunset, and behind you the towers were still in broad daylight.

**Clouds.** The cloud layers are flat sheets, so from between them there's almost nothing to see, right where the page says "Here come the clouds!". So from 3 km to 1.8 the view fills with mist, made from the same noise as the sheets. Most of it is behind the payload and a little is in front, so Stitch goes hazy but never disappears.

**The balloon.** It's about four times as wide at 30 km as on the ground, worked out from the air pressure and temperature at each height. On a ride you can look up and watch it grow, or tap it to pop it early and fall from there.

**Two passes.** The world is drawn in kilometres and the payload in metres, each with its own depth range. One pass for both would run out of depth precision.

**Keeping it smooth.** On a laptop with Intel graphics, one full-size frame went from about 40 ms to 12, and you can't tell the two pictures apart. Screens refresh every 17 ms, so that's the difference between a stutter and a smooth fall. What made it faster, biggest first:

- Textures seen at a slant were sharpened to the maximum everywhere, even on soft clouds. Now only the ground and the waves get that
- The browser smoothed every edge of every layer. Now the world goes into a plain picture with a light touch on the ridges, and only the payload gets the full treatment. Phones skip this, because their chips do it almost for free
- Nothing is drawn behind a sheet of text, and the view beside it runs at half the frames once scrolling stops
- Clear sky between clouds, and waves too far away to see, are skipped

Merging the three cloud layers would have saved more, but the clouds went flat.

**Getting ready.** Building the shaders blocked the page for most of a second on a first visit. They're now built in the background, and the textures go to the graphics card one at a time.

**Fallbacks.** The page ships as HTML with a still image. The scene loads after that. It is skipped for reduced motion, data saver, no WebGL 2 or a software renderer. Safari hides the renderer's name, so the scene also draws a test frame before it's shown. If frames are slow it lowers resolution first, then goes back to stills.

**Nothing jumps.** Images have a size before they load, and a resized Arial holds the place of the web fonts. A jump can turn a click on one thing into a click on another. Closing one project to open the next keeps the picture you clicked under the mouse.

## How people move through it

- The first screen answers who, what, where he has worked, when he is free and how to reach him. His full name sits once in the corner, and the big heading says what he does. The 30-second version repeats it with a photo
- Stitch is in view on the first screen at every size, because the headline points at him and he's what people remember. A test checks this on phones
- The strip on the right jumps to a height. Ride with Stitch starts on the water, climbs with the balloon until it pops, and falls back down with a note at each height. A test checks that every note stays up long enough to read
- Scrolling is never taken over. The scene reacts to the scroll, and the page always moves at the speed you set
- The header stays visible and marks the current section, so nobody is stuck in the fall
- It has to work for someone who gives it 30 seconds. Every job shows its best result in one row, and the three strongest projects fill the first laptop screen of theirs. The rest opens on a click
- Projects go by strength, not by date, and their size says so. ESPER comes first because it was tested on two years it had never seen. Then a game that four people built in a day and strangers played, and the biggest thing he has led on his own. After those come the tools and the C++, and the lab work is last. Jobs stay in the order they started, because that's how people read a resume
- Each project names its tools, so someone who is scanning for Python or C++ finds it without opening anything
- The 30-second version starts with what he's looking for and his results. The resume and the links sit beside his photo, because at the bottom they needed a scroll on most laptops
- A project opens under the row its picture is in, and on a phone under the one you tapped. Every project has its own link, and the browser's find in page opens the one that holds the match
- The AI work can be played, not only read. The parking garage puzzle sits right under the jobs, because a closed row was hiding the strongest one. It takes about five clicks and ends the way the real work did, on a building the AI had never seen
- Beat my model shows a week the wildfire model lost. The two-year test is right beside it, so nobody has to guess whether it was a bad week or a bad model. Stitch picks at random, which is the baseline any model should have to beat
- The home server starts with something anyone can do, which is switch three things off. Then it breaks one of its own checks. That last step is the point, because an error isn't the same as a no
- Mind the Nose starts with what the game is. After the clip come two short paragraphs: how the quilt works, because that's what an engineer wants to know, and which ideas and finds were his. Claude is named with the tools, because it's true and people ask about it with anything this size
- The cartoon was drawn again for this page in a wide shape. The real ones are upright, for phones. It has no sound and doesn't start by itself. Both clips are only a still and a link until someone wants to watch, because one Safari build in the tests downloaded the films with the page even though preload was off. They stop when they're out of sight
- Mind the Nose is shown, not shared. There's a clip and two pictures, but no play link and no code, because it hasn't been tested on a real phone and might get its own release. The computer plays in the clip, which was filmed from the finished game
- On a phone the text at the landing used to cover Stitch, so the first screen of it is only him and the sunset. Contact links skip straight to the text
- The end leads back to the start. The last button rides the balloon up from the water you just landed on
- Jobs use the browser's own details element, so they open without JavaScript. With scripting off, every project is written out
- Photos beyond the first seven are one click away instead of in everyone's path
- The photo wall fills even rows instead of CSS columns. Tab moves left to right, and Safari scrolls to the wrong place inside columns

The first version was about 19 laptop screens long. This one is about 13, with a quarter fewer words. Four student portfolios that friends sent were three and a half screens at most, which is what started the cut.

Based on Nielsen Norman Group's research on scroll effects, and the Vercel Web Interface Guidelines.

## Access

- Target is WCAG 2.2 AA. axe runs on every project panel in every browser test
- Touch targets are at least 44 pixels, mouse targets at least 24
- Motion can be paused on any screen size and the choice is remembered. Paused, the page shows one still view for each height instead of moving, and a ride only goes where you steer it. Sound starts on the first click, stays quiet in hidden tabs and remembers being muted. It doesn't start by itself for keyboards, reduced motion, or a click that leaves the page
- There are no single-key shortcuts. They fire by accident for people who use voice control
- Reduced motion, data saver, no WebGL or a lost graphics card all show stills
- A broken demo shows a message and leaves the rest of the page alone

## Security

GitHub Pages can't send headers, so the content security policy is a meta tag added by `scripts/prerender.mjs`. The page loads nothing from other sites and has no analytics, cookies or forms.

## Trade-offs

- three.js adds about 139 KB compressed. It loads only after the page is readable, and only if the scene will run
- Maps are about 2 MB on a computer and 1 MB on a phone. Streaming tiles would be lighter at first and heavier in total
- The flight computer demo uses timers, not threads. It shows what each version does when a cable comes out, not how Python schedules it

## Content rules

- Write it the way Ernest would tell a friend. Full sentences that flow, plain words, and jokes about real things like the cat and the chicken suits
- No slogans. Say what happened and who it helped
- Two short sentences can sit together. Three in a row sound like an advert
- Use "we" for team work and "I" only for his own part
- Graduation date and internship term stay in the first screen
- A demo runs real project code, a tested port of it or real project data. The one exception is the parking garage, because the real drawings belong to customers, and it says it's made up
- Use the wording and numbers from the resume package
- Nothing that helps someone find or get into the home server. No addresses, network names, ports or lists of what it runs
- The wildfire map is redrawn from the figure in the ESPER report, without the recorded fires. Brightness follows the square root of the score, so small risks still show
- Photos with other people need their OK first. Strip metadata from every photo

## Design lint

`scripts/design-lint.mjs` fails the build on 29 habits that make a site look generated, such as gradient text, glass panels, fade-in on scroll, badges above the headline, stock icon sets, slogans and em dashes.
