import type { PhotoDetail } from './components/Photo'

export const links = {
  email: 'ernest_wong@sfu.ca',
  github: 'https://github.com/jumiknows',
  linkedin: 'https://www.linkedin.com/in/jumiknows/',
  resume: './Ernest-Wong-Resume.pdf',
  waitingNote: './notes/waiting-isnt-an-error/',
  wildfireNote: './notes/0-for-23/',
  reviewApp: 'https://oakmont-industries-ltd.github.io/takeoff-review-app/',
} as const

export interface Link { label: string; href: string }

export const profile = {
  name: 'Ernest Wong',
  greeting: 'Hi, I’m Ernest',
  // Phones have no room for the name in the header, so the greeting carries it there
  surname: ' Wong',
  headline: 'I build software, and that’s my cat on the balloon.',
  // By the month they started, newest first, like the resume. Add the next internship at the top.
  jobs: [
    { where: 'Shared Services Canada', what: 'CanAI Garage', when: 'Jan to Aug 2027' },
    { where: 'Oakmont Industries', what: 'AI agents', when: 'Sep to Dec 2026' },
    { where: 'Elections Canada', what: 'AI engineering', when: 'May 2026 to now' },
    { where: 'Government of Canada', what: 'Site reliability', when: 'Jan 2025 to Aug 2026' },
  ],
  proof: 'I cut release setup for 50+ government apps from up to two weeks to a couple of hours.',
  facts: [
    'Computing Science at Simon Fraser University, graduating December 2028',
    'Looking for software and AI engineering internships for summer 2028',
  ],
} as const

/* What a recruiter needs first comes first */
export const quick = [
  { label: 'Looking for', value: 'A software or AI engineering internship for summer 2028' },
  { label: 'Results', value: 'I cut release setup for 50+ apps from up to two weeks to a couple of hours. I worked on AI agents that draft a week of door counting in 1.5\u00a0hours, and raised their accuracy from 76% to 98% on part of a past project. I also led the flight software for a balloon that reached 30\u00a0km.' },
  { label: 'Now', value: 'AI engineer intern at Elections Canada' },
  { label: 'In 2027', value: 'The CanAI Garage at Shared Services Canada from January to August, where students build AI tools for the government' },
  { label: 'Before', value: 'AI agents at Oakmont Industries in fall 2026, 20 months of site reliability work on Canada’s patent filing platform, and AI security research at SFU' },
  { label: 'Projects', value: 'A wildfire model I tested on two years it had never seen, and a webcam game that four of us built in 24\u00a0hours' },
  { label: 'Languages', value: 'Python, Java, C#, TypeScript, JavaScript, C++, SQL, Bash' },
  { label: 'School', value: 'Computing Science at Simon Fraser University, graduating December 2028, after a diploma with Distinction at BCIT' },
] as const

/* Said one at a time while riding with Stitch. First the way up, then the way down. */
export const climbNotes = [
  { km: 0, title: 'Stitch is ready for launch', text: 'Drag to look around, and tap him to say hi.' },
  { km: 1.2, title: 'Up through the clouds', text: 'A real balloon takes over an hour to get to the top, so this one is a bit faster.' },
  { km: 12, title: 'We’re higher than the planes now', text: 'Look up! The balloon gets bigger as the air gets thinner.' },
  { km: 25, title: 'It’s going to pop soon', text: 'It can’t stretch much more. Tap the balloon if you can’t wait.' },
] as const
export const fallNotes = [
  { km: 30, title: 'Pop! We made it to 30 km', text: 'Our real balloon got this high too.' },
  { km: 27, title: 'Almost all the air is below us', text: 'That’s why the sky looks so dark.' },
  { km: 22, title: 'Water would boil at body heat up here', text: 'People need a pressure suit. Stitch says he’s fine.' },
  { km: 17, title: 'This is the coldest part of the fall', text: 'It’s −56 °C, but Stitch brought his own coat.' },
  { km: 11.5, title: 'Planes fly at this height', text: 'Wave to the people in the window seats!' },
  { km: 5.5, title: 'We’re halfway through the air', text: 'Half of it is above us now, and half is still below.' },
  { km: 2.3, title: 'Back into the clouds', text: 'That’s Vancouver down there. We’re almost home.' },
  { km: 0.02, title: 'Splashdown!', text: 'Stitch would like a towel, and I’d like an internship for summer 2028.' },
] as const

export const flight = {
  heading: 'Balloons and satellites',
  intro: 'I spent three years with the SFU Satellite Design Team and UBC Orbit, as Vice President, Embedded Systems Lead and mission operations developer. I loved how much everyone cared about the work and helped each other out.',
  balloon: {
    title: 'Balloon4 flight computer',
    text: 'I led the Python flight software for a weather balloon that reached 30\u00a0km. It ran 10+ sensors and subsystems on a Raspberry\u00a0Pi\u00a0Zero.',
    link: { label: 'Balloon4 code', href: 'https://github.com/jumiknows/Balloon4-Flight-Computer' },
  },
  rewrite: {
    title: 'The bug I found two years later',
    text: 'If the distance sensor missed one echo, it would stop logging for the rest of the flight and nobody would know. I rewrote the logger so every wait has a time limit. It passes its tests with simulated hardware, but it hasn’t flown yet.',
    ask: 'Try it yourself. Unplug the distance sensor, plug it back in, and see what each version does.',
  },
  satellite: {
    title: 'ALEASAT mission control',
    text: 'ALEASAT is a CubeSat built by students. It’s in a European Space Agency test program and planned to launch on SpaceX in 2028. I built the React components that operators use to watch its telemetry and send it commands.',
    links: [
      { label: 'ESA’s story on the tests', href: 'https://education.esa.int/three_weeks_five_tests_aleasat_one_step_closer_to_space/' },
      { label: 'ALEASAT website', href: 'https://www.aleasat.space/' },
    ],
  },
} as const

export const workIntro = 'I like finding the boring part of someone’s day and making it go away, so they can get back to the parts they enjoy.'

/* By the month they started, newest first, like the resume. `best` is the one thing to know if someone reads nothing else. The rest opens on a click. */
export interface Job {
  id: string; where: string; role: string; dates: string; best: string
  more: readonly string[]
  photos: readonly PhotoDetail[]
  links?: readonly Link[]
}
export const jobs: readonly Job[] = [
  {
    id: 'oakmont',
    where: 'Oakmont Industries',
    role: 'Software Engineering Intern, AI Systems Integration',
    dates: 'Sep to Dec 2026',
    best: 'Seven AI agents check every door on a building’s drawings. A draft takes them 1.5\u00a0hours instead of about a week by hand, and I raised their accuracy from 76% to 98% on part of a past project.',
    more: [
      'Oakmont supplies doors and hardware for commercial buildings. To price a job, someone has to check every door, frame and hinge on the architect’s drawings. Seven Anthropic Claude agents do the first pass, and a project manager makes the final call.',
      'I built the React and TypeScript app where the project manager reviews what the agents flag. Each flag opens at the right spot on the drawing, and the drawings never leave their computer. To try it, open the app below and press “Try the demo job”.',
      'My main job was to make the agents more accurate. I built an evaluation pipeline that grades them against 7 past projects, and it showed they were already good at doors and frames. Most of the hardware they missed came from company rules that aren’t on the drawings.',
      'I worked out those rules, checked them with the project manager and graded the agents again. On one project, their accuracy on the parking garage’s door hardware went from 76% to 98%.',
      'In December I got to pitch it to the company’s investors and board. I also designed an import between two of their other systems, so people could stop typing the same prices twice.',
    ],
    photos: [
      { src: 'review-app', alt: 'The takeoff review app: a floor plan with numbered flags on its doors, beside a panel asking the reviewer to decide flag 1', caption: 'The review app, showing an invented project' },
      { src: 'oakmont-desk', alt: 'Ernest at his desk behind a laptop covered in stickers', caption: 'My desk at Oakmont, stickers and all' },
    ],
    links: [
      { label: 'Review app', href: links.reviewApp },
      { label: 'Review app code', href: 'https://github.com/Oakmont-Industries-Ltd/takeoff-review-app' },
    ],
  },
  {
    id: 'elections-canada',
    where: 'Elections Canada',
    role: 'AI Engineer Intern',
    dates: 'May 2026 to now',
    best: 'I wrote a Python tool that turns monthly PDF reports into clean Power BI data, and it recovered metrics that earlier reports had missed.',
    more: [
      'I also built English and French parsers that catch small mistakes, like a zero that should be blank. I checked the numbers against the original HR systems before anyone used them, because a fast report with wrong numbers is worse than no report.',
      'I set up Denodo SQL views so analysts can find HR data issues without writing any SQL.',
    ],
    photos: [],
  },
  {
    id: 'ised',
    where: 'Innovation, Science and Economic Development Canada',
    role: 'Site Reliability Engineer Intern, Cloud Operations',
    dates: 'Jan 2025 to Aug 2026',
    best: 'I cut release setup for 50+ apps from up to two weeks to a couple of hours, and built a tool that checks Canada’s patent filing platform every day.',
    more: [
      'The release scripts are written in Python with Selenium.',
      'The daily check compares 8 environments and emails the team when a setting doesn’t match. I wrote it in Java and GraphQL, and it runs in Docker on Jenkins. The platform brings in $100M+ a year from 30,000+ users.',
      'The hardest part was deciding what not to flag. Some settings are supposed to be different, and if every email was full of those, nobody would trust it.',
      'I launched a training environment with its own servers, CI/CD and databases, so new Trademarks employees can practise without touching production.',
      'I also tracked down a Salesforce bug and shipped the fix that brought French content back to the patent portal.',
    ],
    photos: [
      { src: 'ised-trophy', alt: 'Ernest and two teammates holding golden thumbs-up trophies', caption: 'Our AI hackathon trophies. We built an inclusion course with Gemini in under six hours' },
      { src: 'ai-talk', alt: 'Ernest in suspenders with a briefcase, beside two co-hosts in a lab coat and tie', caption: 'We dressed up for our AI talk to 300 people' },
    ],
  },
  {
    id: 'sfu-research',
    where: 'Simon Fraser University',
    role: 'Research Assistant, AI Cybersecurity',
    dates: 'May to Aug 2024',
    best: 'I built a language model filter that flags personal data in 22,000 essays at over 80%\u00a0F1.',
    more: [
      'The filter is a RoBERTa model running in Spark.',
      'I found the leaks it missed by using prompt attacks that trick AI models into revealing secrets.',
    ],
    photos: [],
  },
]

/* The small version of the Oakmont work that people can play */
export const puzzle = {
  title: 'Can you find what the AI missed?',
  text: 'This is what most of my fall at Oakmont looked like, with a parking garage I made up. The AI read the drawing and listed the parts for all 8 doors. The project manager made his own list, and that’s the answer key.',
} as const

export const moreCode = [
  {
    title: 'CleanListen',
    description: 'Takes page numbers and headers out of research PDFs so screen readers don’t read them aloud. It got 91.2% accuracy on a two-paper prototype.',
    href: 'https://github.com/jumiknows/CleanListen',
  },
  {
    title: 'PDF Audiobook',
    description: 'Reads PDFs aloud. I made it for a professor who wanted to listen on his jogs.',
    href: 'https://github.com/jumiknows/pdf-audiobook',
  },
  {
    title: 'SFU Satellite website',
    description: 'The team’s site in React, with a guide so people who don’t code can take it over.',
    href: 'https://sfusat.org/',
  },
  {
    title: 'Silly Goose',
    description: 'A goose, some reeds and a lot of bonking.',
    href: 'https://jumiknows.github.io/silly/',
  },
  {
    title: 'SereniTea',
    description: 'A peer support app in Figma. It was a top three team design in SFU’s UI/UX course.',
    href: 'https://www.figma.com/proto/HWzXdHgZrj34OYd2ZN5bR5/CMPT-363-Part-3-Vertical-Prototype-Group-34?node-id=2268-535&starting-point-node-id=2268%3A535&t=DknL9qwTm0QqbhWb-1',
  },
] as const

export const community = {
  heading: 'Teaching and volunteering',
  items: [
    { title: 'AI Coffee Chats, ISED', detail: 'Hosted sessions for 300+ colleagues on using Copilot for testing and onboarding.' },
    { title: 'Student Ambassador, SFU', detail: 'Presented to 200 prospective students. Two of them later joined the satellite team.' },
    { title: 'Peer Tutor, SFU', detail: 'Ran weekly three-hour C and Python office hours for up to 10 students.' },
    { title: 'nwHacks', detail: 'Co-taught an Arduino and Raspberry Pi workshop.' },
    { title: 'Computing Instructor, École Montgomery', detail: 'Taught after-school block coding, Python and Minecraft Education.' },
  ],
} as const

export const education = [
  { title: 'Simon Fraser University', detail: 'BSc in Computing Science, graduating December 2028' },
  { title: 'British Columbia Institute of Technology', detail: 'Diploma in Computer Systems Technology with Distinction, 2021' },
  { title: 'University of Glasgow', detail: 'Field studies in cybercrime, August 2024' },
] as const

export const skills = [
  { label: 'Languages', value: 'Python, Java, C#, TypeScript, JavaScript, C++, SQL, Bash' },
  { label: 'Cloud and DevOps', value: 'Linux, AWS, Docker, Kubernetes, OpenShift, Jenkins, Bamboo, GitHub Actions' },
  { label: 'Frameworks and data', value: 'React, Node.js, GraphQL, REST, Pandas, scikit-learn, Spark, Power BI' },
  { label: 'AI and testing', value: 'Anthropic Claude, Langfuse, MediaPipe, Pytest, JUnit, Playwright, Selenium' },
] as const

export const awards = [
  { title: 'AI Hackathon finalist', detail: 'Most Impactful Project and Best Use of Google Gemini' },
  { title: 'SFU CS Undergraduate Society Award', detail: 'One of five recipients a year' },
  { title: 'Global Skills Opportunity Award', detail: 'EDI International Mobility' },
  { title: 'Mayor of Richmond Recognition Award', detail: 'Community contributions' },
  { title: 'AWS Certified AI Practitioner', detail: 'Amazon Web Services' },
  { title: 'Licensed amateur radio operator', detail: 'Call sign VE7 OOH' },
] as const

// Photos fill rows from left to right. This order keeps the rows close to the same height.
export const wall: readonly PhotoDetail[] = [
  { src: 'stitch-desk', alt: 'Ernest coding at his desk while Stitch the tabby cat lies on his closed laptop', caption: 'Pair programming' },
  { src: 'times-square', alt: 'Ernest jumping in the middle of Times Square', caption: 'Jumping in Times Square' },
  { src: 'golden-gate', alt: 'Ernest in an ALEASAT hoodie in front of the Golden Gate Bridge', caption: 'My ALEASAT hoodie in San Francisco' },
  { src: 'y-combinator', alt: 'Ernest pointing at the Y Combinator sign', caption: 'Y Combinator, on SFU’s Silicon Valley trip' },
  { src: 'salmon', alt: 'Ernest on a boat holding a large salmon', caption: 'Salmon fishing, July 2026' },
  { src: 'duck', alt: 'Ernest in a shiny yellow duck costume between two friends in black', caption: 'I’m the duck' },
  { src: 'stitch-lego', alt: 'Stitch the tabby cat lying beside a grey LEGO starship', caption: 'Stitch guarding my LEGO' },
]

export const morePhotos: readonly PhotoDetail[] = [
  { src: 'scotland', alt: 'Ernest and three flatmates holding the Scottish flag outside a stone cottage', caption: 'My flatmates in Glasgow' },
  { src: 'stitch-tunnel', alt: 'Stitch looking out of a rainbow play tunnel', caption: 'Stitch in his tunnel' },
  { src: 'cleanroom', alt: 'Two team members in cleanroom suits and hair nets assembling a cube-shaped satellite', caption: 'Teammates assembling ALEASAT in the cleanroom' },
  { src: 'balloon-review', alt: 'The balloon team around a screen that reads Balloon 4 CDR', caption: 'Our critical design review, May 2024' },
  { src: 'stormhacks-2025', alt: 'Ernest and two teammates at a hackathon table with laptops', caption: 'StormHacks 2025' },
  { src: 'police-academy', alt: 'Field school group in front of a castle with a Scottish flag', caption: 'Scottish Police Academy, cybercrime field school' },
  { src: 'sony-tour', alt: 'A large student group posing with web-shooting hands in the Sony office lobby', caption: 'Capstone class tour of Sony’s office' },
  { src: 'dubhacks-hall', alt: 'A dark hall full of students at the DubHacks closing ceremony', caption: 'DubHacks closing ceremony' },
  { src: 'antenna', alt: 'A ground station antenna on a rooftop under a blue sky', caption: 'Ground station antenna' },
  { src: 'soldering', alt: 'A breadboard and perfboard covered in coloured wires beside a soldering iron', caption: 'Soldering night, July 2024' },
  { src: 'sfu-fas', alt: 'Ernest and a teammate in front of giant light-up letters spelling FAS', caption: 'SFU Applied Sciences' },
  { src: 'club-bbq', alt: 'Ernest helping at the grill while students sit and chat on a campus deck', caption: 'Satellite team barbecue' },
  { src: 'ottawa', alt: 'View over an Ottawa plaza between two grand stone buildings', caption: 'Office view, Ottawa' },
  { src: 'glasgow-cloisters', alt: 'Stone arches of the University of Glasgow cloisters', caption: 'University of Glasgow' },
  { src: 'liberty', alt: 'Ernest with arms wide in front of the Statue of Liberty', caption: 'Liberty Island' },
  { src: 'stitch-laptop', alt: 'Stitch resting his chin on a closed laptop', caption: 'Code review' },
  { src: 'stitch-gift', alt: 'Stitch sitting on top of a wrapped present', caption: 'He thinks it’s for him' },
  { src: 'stitch-sit', alt: 'Stitch sitting upright with one leg out', caption: 'Good posture' },
]
