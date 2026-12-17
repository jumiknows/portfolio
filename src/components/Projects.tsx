import { moreCode } from '../content'
import { MediaLabDemo } from './MediaLabDemo'
import { Photo } from './Photo'
import { PipelineDemo } from './PipelineDemo'
import { ProjectBrowser, type Project } from './ProjectBrowser'
import { Safe } from './Safe'
import { ShareGuardDemo } from './ShareGuardDemo'

const broken = 'This demo stopped working. The code link still does.'

function Pipeline() {
  return (
    <>
      <h4>Processor pipeline simulator</h4>
      <p className="role">C++17, team course project</p>
      <div className="prose">
        <p>A processor starts the next instruction before the last one is done, until one of them needs an answer that isn’t ready. I wrote the part that spots those conflicts and makes the right one wait.</p>
        <p>This is the project’s C++ running in your browser as WebAssembly. Change an instruction, or make it wait for the one above, and see what it costs.</p>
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
      <div className="beside beside-even">
        <div className="prose">
          <p>Tell ESPER where you want to camp. It checks the weather and the wildfire risk, then helps you pick the gear, by voice or by waving at it.</p>
          <p>With 18,299 U.S. fire reports and NASA data, I trained wildfire models and tested them on two years they had never seen. With only 20 map squares to flag each day, they caught nearly twice as many fires as counting past fires did.</p>
          <p>The surprise was how little NASA’s heat and weather data helped. The season, the terrain and past fires did most of the work.</p>
          <p>I also wrote the adapters that find gear from 11 sources like Best Buy and eBay.</p>
        </div>
        <div>
          <Photo src="wildfire-map" alt="Grid map of Washington State. Brighter cells have higher predicted wildfire risk, with the highest near Spokane and Yakima" caption="My model’s wildfire risk for Washington, summer 2024. Brighter is higher" />
          <Photo src="dubhacks-team" alt="Ernest and three teammates in a photo booth that says DubHacks 2026" caption="The team" />
        </div>
      </div>
      <p className="links">
        <a className="link" href="https://devpost.com/software/g-speak">ESPER on Devpost</a>
        <a className="link" href="https://github.com/jumiknows/dubhacks-2026/blob/main/research/results/wa-discovery-nextday-v1/report.md">How I tested the models</a>
        <a className="link" href="https://github.com/jumiknows/dubhacks-2026">ESPER code</a>
      </p>
    </>
  )
}

function FlapOrFlop() {
  return (
    <>
      <h4>Flap or Flop</h4>
      <p className="role">StormHacks 2026, team of four. TypeScript, Phaser, MediaPipe</p>
      <div className="prose">
        <p>Flap your arms at your webcam and a pigeon flies. We built it in 24 hours, dressed for the job.</p>
        <p>I wrote the game itself: flight physics, obstacles, the cat that swipes at you, and difficulty that climbs with altitude. A teammate got the webcam tracking working first. I rebuilt the arm-flap and head-tilt controls on top of it overnight, to cut the lag between your arm and the bird.</p>
      </div>
      <p className="links">
        <a className="button button-main" href="https://flap-or-flop.tech">Play Flap or Flop</a>
        <a className="link" href="https://github.com/maraliwayway/stormhacks-2026">Game code</a>
      </p>
      <Photo src="flap-crowd" alt="A visitor and two teammates in chicken suits all flapping their arms at a screen" caption="Nobody is too cool to flap" />
      <div className="photos photos-2">
        <Photo src="flap-game" alt="Game screen: a pigeon flies through a kitchen while a cartoon cat marks the lane it will hit" caption="The cat always picks a lane" />
        <Photo src="flap-team" alt="Four teammates posing in matching yellow chicken suits" caption="Business casual" />
      </div>
    </>
  )
}

function Street() {
  return (
    <>
      <h4>Walk a street before it’s built</h4>
      <p className="role">Capstone with PCI Developments. Unity and C#, desktop and VR</p>
      <div className="prose">
        <p>Planning drawings are hard to picture. We turned one development into a place you can walk through, in sun, rain or the middle of the night.</p>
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

/* Labels say what you'll find, not what we named it. The strongest project comes first. */
const projects: readonly Project[] = [
  { id: 'cpu-simulator', tab: 'CPU simulator', panel: <Pipeline /> },
  { id: 'wildfire-model', tab: 'Wildfire model', panel: <Esper /> },
  { id: 'arm-flap-game', tab: 'Arm-flap game', panel: <FlapOrFlop /> },
  { id: 'screen-privacy', tab: 'Screen privacy', panel: <Safe message={broken}><ShareGuardDemo /></Safe> },
  { id: 'street-in-3d', tab: '3D street', panel: <Street /> },
  { id: 'image-lab', tab: 'Image lab', panel: <Safe message={broken}><MediaLabDemo /></Safe> },
]

export function Projects() {
  return (
    <section className="sheet" id="projects" data-km="10" data-view="sheet" aria-labelledby="projects-title">
      <div className="inner">
        <h2 id="projects-title">Things I’ve built</h2>
        <p className="intro">The CPU simulator, screen privacy and image lab all run right here. Try to break them.</p>
      </div>
      <ProjectBrowser projects={projects} />
      <div className="inner more-code">
        <h3>More code</h3>
        <ul>
          {moreCode.map((project) => (
            <li key={project.href}>
              <a className="link" href={project.href}>{project.title}</a>
              <p>{project.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
