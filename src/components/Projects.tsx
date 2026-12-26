import { links, moreCode } from '../content'
import { Clip } from './Clip'
import { MediaLabDemo } from './MediaLabDemo'
import { Names } from './Names'
import { Photo } from './Photo'
import { PipelineDemo } from './PipelineDemo'
import { ProjectBrowser, type Project } from './ProjectBrowser'
import { Safe } from './Safe'
import { ShareGuardDemo } from './ShareGuardDemo'
import { SleepDemo } from './SleepDemo'
import { WildfireGame } from './WildfireGame'

function Pipeline() {
  return (
    <>
      <h4>CPU simulator</h4>
      <p className="role"><Names>C++17, team course project</Names></p>
      <div className="prose">
        <p>A processor starts the next instruction before the last one is done, until one of them needs an answer that isn’t ready. I wrote the part that spots those conflicts and makes the right one wait.</p>
        <p>This is our C++ code running in your browser with WebAssembly. Change an instruction, or make it wait for the one above, and see how many more cycles it takes.</p>
      </div>
      <div className="block"><Safe><PipelineDemo /></Safe></div>
      <p className="links"><a className="link" href="https://github.com/jumiknows/Processor-Pipeline-Simulator">Simulator code</a></p>
    </>
  )
}

function Esper() {
  return (
    <>
      <h4>ESPER</h4>
      <p className="role"><Names>DubHacks 2026, team of four. Next.js, FastAPI, scikit-learn</Names></p>
      <div className="beside">
        <div className="prose">
          <p>ESPER helps you plan a camping trip. Tell it where you want to go, and it checks the weather and the wildfire risk. Then it helps you pick your gear, by voice or by waving at the screen.</p>
          <p>I built the wildfire models from 18,299 U.S. fire reports and NASA data, then tested them on two years they had never seen. With only 20 map squares to watch each day, they caught nearly twice as many fires as counting past fires did.</p>
          <p>I also wrote the adapters that find gear from 11 sources like Best Buy and eBay.</p>
        </div>
        <Photo src="dubhacks-team" alt="Ernest and three teammates in a photo booth that says DubHacks 2026" caption="Our team at DubHacks" />
      </div>
      <div className="block">
        <h4>Beat my model</h4>
        <div className="prose">
          <p>This is Washington State, cut into 1,751 squares that are 10&nbsp;km wide. My model picks 20 of them to watch each day. In one real week in October 2026, 23 wildfires were reported and it caught none of them. You only need one to beat it.</p>
        </div>
        <Safe><WildfireGame /></Safe>
        <div className="prose">
          <p>It had a bad week. Over two years of tests it caught about 1 fire in 10, and counting past fires caught 1 in 20. Even then, a week with none happens about one time in ten. The very next day, a fire started in its second favourite square.</p>
        </div>
      </div>
      <p className="links">
        <a className="link" href={links.wildfireNote}>What a bad week taught me</a>
        <a className="link" href="https://github.com/jumiknows/dubhacks-2026/blob/main/research/results/wa-discovery-nextday-v1/report.md">Full test report</a>
        <a className="link" href="https://devpost.com/software/g-speak">ESPER on Devpost</a>
        <a className="link" href="https://github.com/jumiknows/dubhacks-2026">ESPER code</a>
      </p>
    </>
  )
}

function HomeServer() {
  return (
    <>
      <h4>Home server</h4>
      <p className="role"><Names>Home project, December 2026. Ubuntu, Docker, Tailscale, Raspberry Pi</Names></p>
      <div className="prose">
        <p>I turned an old PC into a server that runs AI agents, keeps its own backups and plays movies on the TV. I set it up with Claude and tested it one step at a time.</p>
        <p>The agents get their own walled-off space. They can use the internet but can’t see anything else on our network, and one command wipes it clean. I can reach the server from anywhere, but nothing on it is open to the internet.</p>
        <p>It also saves power. After an hour with nothing to do it turns itself off, and I can wake it up from my phone.</p>
      </div>
      <div className="block">
        <h4>Can you get it to sleep?</h4>
        <Safe><SleepDemo /></Safe>
      </div>
    </>
  )
}

function MindTheNose() {
  return (
    <>
      <h4>Mind the Nose</h4>
      <p className="role"><Names>Solo project with Claude, December 2026. TypeScript, Three.js, GLSL</Names></p>
      <div className="prose">
        <p>A kid named Nod is asleep, and dust bunnies are climbing onto the bed to make Nod sneeze. You’re the cat hiding under the quilt. Pounce to throw them off, and last until 6 am. There are nine games in it, and up to four people can play on one screen.</p>
      </div>
      <Clip name="mind-the-nose" label="Two cats under a patchwork quilt throw dust bunnies off a sleeping child’s bed. After midnight the quilt turns purple and blue, and the bunnies float." caption="Both cats here are played by the computer. This clip has no sound" />
      <div className="prose">
        <p>The quilt is a grid of 10,605 points, and a wave equation moves them 120 times a second. A pounce sends out a ripple that throws off whatever it lifts, and it runs twice as fast through silk as through wool. The same buttons always lead to the same night, so a whole night’s replay fits in a few kilobytes.</p>
        <p>Letting people play as the dust bunnies, adding a second cat and slowly turning the night purple were all my ideas. I also caught two things that every test had missed. It ran at 10 frames a second on my laptop, and now it runs at 57. And some buttons led to the same game, so now a test makes sure all nine are different.</p>
      </div>
      <div className="photos photos-2">
        <Photo src="nose-pounce" alt="A lump under a patchwork quilt throws fluffy dust bunnies off the foot of a sleeping child’s bed" caption="Everybody off the bed" />
        <Photo src="nose-games" alt="The game’s menu, sewn like a sampler, with a picture for each of the nine games" caption="Nine ways to keep Nod asleep, or not" />
      </div>
    </>
  )
}

function CartoonStudio() {
  return (
    <>
      <h4>Cartoon studio</h4>
      <p className="role"><Names>With Claude, started in December 2026. Python, GLSL, Blender</Names></p>
      <div className="prose">
        <p>I’m making short cartoons where Stitch has strange rules. In this one, the sun can’t come up until he wakes up. Nothing is filmed, and there’s no AI video tool behind it. Code draws every frame, right down to the fur.</p>
      </div>
      <Clip name="stitch-tuesday" label="Cartoon Stitch sleeps in a brass bed above the clouds. The captions say: The sun can’t come up until my cat wakes up. It’s been Tuesday for nine days. At first it was great. No school." caption="The first five seconds. This clip has no sound" />
      <div className="prose">
        <p>A team of Claude agents makes the pictures, the music and the sound. I’m the director, so I pick the voices, give notes and have the last word. When I saw things passing through each other like a wall hack, my note became a check that runs on every film.</p>
        <p>Then Gemini plays three grumpy viewers and tears the film apart. They gave one of ours 41 out of 100. Claude also showed them a cartoon with 28 million views, and it got 22. So now we ignore the score and fix the seconds where they’d stop watching.</p>
      </div>
    </>
  )
}

function FlapOrFlop() {
  return (
    <>
      <h4>Flap or Flop</h4>
      <p className="role"><Names>StormHacks 2026, team of four. TypeScript, Phaser, MediaPipe</Names></p>
      <div className="prose">
        <p>Flap your arms at your webcam to make a pigeon fly. We built it in 24 hours and showed it off in chicken suits.</p>
        <p>I wrote the game itself, including the flight physics, the obstacles and the cat that swipes at you. It also gets harder the higher you fly. A teammate got the webcam tracking working first, and I rebuilt the arm-flap and head-tilt controls on top of it overnight to cut the lag between your arms and the bird.</p>
      </div>
      <p className="links">
        <a className="button button-main" href="https://flap-or-flop.tech">Play Flap or Flop</a>
        <a className="link" href="https://github.com/maraliwayway/stormhacks-2026">Game code</a>
      </p>
      <Photo src="flap-crowd" alt="A visitor and two teammates in chicken suits all flapping their arms at a screen" caption="Nobody is too cool to flap" />
      <div className="photos photos-2">
        <Photo src="flap-game" alt="Game screen: a pigeon flies through a kitchen while a cartoon cat marks the lane it will hit" caption="Watch out for the cat" />
        <Photo src="flap-team" alt="Four teammates posing in matching yellow chicken suits" caption="Business casual" />
      </div>
    </>
  )
}

function Street() {
  return (
    <>
      <h4>3D street</h4>
      <p className="role"><Names>Capstone with PCI Developments. Unity and C#, desktop and VR</Names></p>
      <div className="prose">
        <p>It’s hard to picture a new street from planning drawings, so we turned one development into a place you can walk through in the sun, the rain or the middle of the night.</p>
        <p>I worked on the desktop version: the minimap, walking and teleporting, traffic, and the weather and lighting controls.</p>
      </div>
      <Photo src="unity-rain" alt="A cyclist rides down a tree-lined street at night in the rain" caption="With the rain turned on" />
      <div className="photos photos-2">
        <Photo src="unity-day" alt="A 3D plaza with trees and people, with a minimap in the corner" caption="Sunny day, with the minimap" />
        <Photo src="capstone-team" alt="Six capstone teammates in fighting poses in front of a mural" caption="The capstone team" />
      </div>
    </>
  )
}

/* The strongest come first, not the newest: tested on real data, then built with a team and played by
   strangers, then the biggest thing he has led. Each line says what it is and what he did. */
const projects: readonly Project[] = [
  { id: 'wildfire-model', name: 'ESPER', line: 'It checks the wildfire risk before you go camping. I built the model from 18,299 fire reports. On two years it had never seen, it caught nearly twice as many fires as counting past ones did. You can try to beat it.', tech: 'Python, scikit-learn, FastAPI, Next.js', tall: 401, panel: <Esper /> },
  { id: 'arm-flap-game', name: 'Flap or Flop', line: 'Flap your arms at your webcam to fly a pigeon. Four of us built it in 24 hours, and I wrote the game.', tech: 'TypeScript, Phaser, MediaPipe', tall: 401, panel: <FlapOrFlop /> },
  { id: 'mind-the-nose', name: 'Mind the Nose', line: 'You’re a cat under the quilt, throwing dust bunnies off a sleeping kid. The quilt is a real wave simulation, so every pounce ripples across the bed.', tech: 'TypeScript, Three.js, GLSL, Claude', tall: 401, panel: <MindTheNose /> },
  { id: 'screen-privacy', name: 'ShareGuard', line: 'It covers your passwords while you share your screen. You can try it here.', tech: 'JavaScript, Chrome extension', tall: 401, panel: <Safe><ShareGuardDemo /></Safe> },
  { id: 'cpu-simulator', name: 'CPU simulator', line: 'Our C++ code, running right here. Make an instruction wait and see how much slower it gets.', tech: 'C++17, WebAssembly', tall: 401, panel: <Pipeline /> },
  { id: 'home-server', name: 'Home server', line: 'An old PC where AI agents run in their own locked room. Can you get it to sleep?', tech: 'Linux, Docker, Tailscale', tall: 401, panel: <HomeServer /> },
  { id: 'cartoon-studio', name: 'Cartoon studio', line: 'A team of AI agents draws cartoons about my cat, entirely in code. I’m the director.', tech: 'Python, GLSL, Blender, Claude', tall: 361, panel: <CartoonStudio /> },
  { id: 'street-in-3d', name: '3D street', line: 'We turned a property developer’s plans into a street you can walk around.', tech: 'Unity, C#, VR', tall: 361, panel: <Street /> },
  { id: 'image-lab', name: 'Image lab', line: 'Image compression, demonstrated by my cat. You can try it here.', tech: 'Java, no libraries', tall: 361, panel: <Safe><MediaLabDemo /></Safe> },
]

export function Projects() {
  return (
    <section className="sheet" id="projects" data-km="10" data-view="sheet" aria-labelledby="projects-title">
      <div className="inner">
        <h2 id="projects-title">Things I’ve built</h2>
        <p className="intro">Pick a picture to see more. The ones I’m proudest of come first.</p>
      </div>
      <ProjectBrowser projects={projects} />
      <div className="inner">
        <div className="jobs">
          <details className="job" id="more-code">
            <summary>
              <h3>More code</h3>
              <span className="best">Five smaller things, from a PDF reader for a jogging professor to a goose.</span>
            </summary>
            <ul className="more more-code">
              {moreCode.map((project) => (
                <li key={project.href}>
                  <a className="link" href={project.href}>{project.title}</a>
                  <p>{project.description}</p>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </section>
  )
}
