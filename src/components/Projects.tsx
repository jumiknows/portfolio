import { links, moreCode } from '../content'
import { MediaLabDemo } from './MediaLabDemo'
import { Photo } from './Photo'
import { PipelineDemo } from './PipelineDemo'
import { ProjectBrowser, type Project } from './ProjectBrowser'
import { Safe } from './Safe'
import { ShareGuardDemo } from './ShareGuardDemo'
import { SleepDemo } from './SleepDemo'
import { WildfireGame } from './WildfireGame'

const broken = 'This demo stopped working. The code link still does.'

function Pipeline() {
  return (
    <>
      <h4>Processor pipeline simulator</h4>
      <p className="role">C++17, team course project</p>
      <div className="prose">
        <p>A processor starts the next instruction before the last one is done, until one of them needs an answer that isn’t ready. I wrote the part that spots those conflicts and makes the right one wait.</p>
        <p>This is our C++ code running in your browser with WebAssembly. Change an instruction, or make it wait for the one above, and see how many more cycles it takes.</p>
      </div>
      <div className="block"><Safe message={broken}><PipelineDemo /></Safe></div>
      <p className="links"><a className="link" href="https://github.com/jumiknows/Processor-Pipeline-Simulator">Simulator code</a></p>
    </>
  )
}

function Esper() {
  return (
    <>
      <h4>ESPER</h4>
      <p className="role">DubHacks 2026, team of four. Next.js, FastAPI, scikit-learn</p>
      <div className="beside">
        <div className="prose">
          <p>ESPER helps you plan a camping trip. Tell it where you want to go, and it checks the weather and the wildfire risk. Then it helps you pick your gear, by voice or by waving at the screen.</p>
          <p>I trained the wildfire models on 18,299 U.S. fire reports and NASA data, then tested them on two years they had never seen. With only 20 map squares to watch each day, they caught nearly twice as many fires as counting past fires did.</p>
          <p>I also wrote the adapters that find gear from 11 sources like Best Buy and eBay.</p>
        </div>
        <Photo src="dubhacks-team" alt="Ernest and three teammates in a photo booth that says DubHacks 2026" caption="Our team at DubHacks" />
      </div>
      <div className="block">
        <h4>Beat my model</h4>
        <div className="prose">
          <p>This is Washington State, cut into 1,751 squares that are 10 km wide. My model picks 20 of them to watch each day. In one real week in October 2026, 23 wildfires were reported and it caught none of them. You only need one to beat it.</p>
        </div>
        <Safe message={broken}><WildfireGame /></Safe>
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
      <p className="role">Home project, December 2026. Ubuntu, Docker, Tailscale, Raspberry Pi</p>
      <div className="prose">
        <p>I turned an old PC into a server that runs AI agents, keeps its own backups and plays movies on the TV. I set it up and tested it step by step with Claude, which wrote most of the scripts.</p>
        <p>The agents get their own walled-off space. They can use the internet but can’t see anything else on our network, and one command wipes it clean. I can reach the server from anywhere, but nothing on it is open to the internet.</p>
        <p>It also saves power. After an hour with nothing to do it turns itself off, and I can wake it up from my phone.</p>
      </div>
      <div className="block">
        <h4>Can you get it to sleep?</h4>
        <Safe message={broken}><SleepDemo /></Safe>
      </div>
    </>
  )
}

function MindTheNose() {
  return (
    <>
      <h4>Mind the Nose</h4>
      <p className="role">Solo project with Claude, December 2026. TypeScript, Three.js</p>
      <div className="prose">
        <p>A kid named Nod is asleep, and dust bunnies are climbing onto the bed to make Nod sneeze. You’re the cat hiding under the quilt. Pounce to throw them off, and last until 6 am. Up to four people can play on one screen.</p>
        <p>I wrote the brief and Claude wrote the code. It came up with 25 ideas, scored them by my rules and built the winner. Its first favourite got dropped because someone had already made it.</p>
        <p>The quilt is a real wave simulation. The same moves always give the same night, so a whole game can be saved in a few kilobytes.</p>
      </div>
      <div className="photos photos-2">
        <Photo src="nose-pounce" alt="A lump under a patchwork quilt throws a dozen fluffy dust bunnies off the corner of a sleeping child’s bed" caption="Everybody off the bed" />
        <Photo src="nose-games" alt="The same bed close to midnight, with sparks on the quilt and dust bunnies hanging over the edge" caption="It gets harder as the night goes on" />
      </div>
    </>
  )
}

function FlapOrFlop() {
  return (
    <>
      <h4>Flap or Flop</h4>
      <p className="role">StormHacks 2026, team of four. TypeScript, Phaser, MediaPipe</p>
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
      <h4>3D street walkthrough</h4>
      <p className="role">Capstone with PCI Developments. Unity and C#, desktop and VR</p>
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

function MoreCode() {
  return (
    <>
      <h4>More code</h4>
      <ul className="more-code">
        {moreCode.map((project) => (
          <li key={project.href}>
            <a className="link" href={project.href}>{project.title}</a>
            <p>{project.description}</p>
          </li>
        ))}
      </ul>
    </>
  )
}

/* Each picture needs a line that says what it is and what he did. The strongest projects come first. */
const projects: readonly Project[] = [
  { id: 'wildfire-model', name: 'ESPER', line: 'It checks the wildfire risk before you go camping. I trained the model, and you can try to beat it.', tall: 401, panel: <Esper /> },
  { id: 'home-server', name: 'Home server', line: 'An old PC that turns itself off when nobody needs it. Can you get it to sleep?', tall: 401, panel: <HomeServer /> },
  { id: 'mind-the-nose', name: 'Mind the Nose', line: 'You’re the lump under the blanket. You can play it right here.', tall: 401, panel: <MindTheNose /> },
  { id: 'arm-flap-game', name: 'Flap or Flop', line: 'A game where you flap your arms to fly a pigeon. We built it in 24 hours.', tall: 401, panel: <FlapOrFlop /> },
  { id: 'cpu-simulator', name: 'CPU simulator', line: 'Our C++ code, running right here. Make an instruction wait and see how much slower it gets.', tall: 401, panel: <Pipeline /> },
  { id: 'screen-privacy', name: 'ShareGuard', line: 'It covers your passwords while you share your screen. You can try it here.', tall: 401, panel: <Safe message={broken}><ShareGuardDemo /></Safe> },
  { id: 'street-in-3d', name: '3D street', line: 'Walk around a street that isn’t built yet, in the sun, the rain or at night.', tall: 361, panel: <Street /> },
  { id: 'image-lab', name: 'Image lab', line: 'Image compression, demonstrated by my cat. You can try it here.', tall: 361, panel: <Safe message={broken}><MediaLabDemo /></Safe> },
  { id: 'more-code', name: 'More code', line: 'Five smaller things, from a PDF reader for a jogging professor to a goose.', tall: 361, panel: <MoreCode /> },
]

export function Projects() {
  return (
    <section className="sheet" id="projects" data-km="10" data-view="sheet" aria-labelledby="projects-title">
      <div className="inner">
        <h2 id="projects-title">Things I’ve built</h2>
        <p className="intro">Pick a picture to see more.</p>
      </div>
      <ProjectBrowser projects={projects} />
    </section>
  )
}
