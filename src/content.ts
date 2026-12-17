export const links = {
  email: 'ernest_wong@sfu.ca',
  github: 'https://github.com/jumiknows',
  linkedin: 'https://www.linkedin.com/in/jumiknows/',
  resume: './Ernest-Wong-Resume.pdf',
  waitingNote: './notes/waiting-isnt-an-error/',
} as const

export interface Link { label: string; href: string }

export const profile = {
  name: 'Ernest Wong',
  greeting: 'Hi, I’m Ernest',
  // Phones have no room for the name in the header, so the greeting carries it there
  surname: ' Wong',
  headline: 'I build software for things you can’t easily go back and fix.',
  // Newest first. Add the next internship at the top when it starts.
  jobs: [
    { where: 'Elections Canada', what: 'AI engineering', when: 'May 2026 to now' },
    { where: 'Oakmont Industries', what: 'AI agents', when: 'Sep to Dec 2026' },
    { where: 'Government of Canada', what: 'Site reliability', when: 'Jan 2025 to Aug 2026' },
  ],
  proof: 'Biggest win so far: I cut release setup for 50+ government apps from up to two weeks to a couple of hours.',
  facts: [
    'Computing Science at Simon Fraser University, graduating December 2028',
    'Looking for software and AI engineering internships for summer 2028',
  ],
} as const

export const quick = [
  { label: 'Now', value: 'AI engineer intern at Elections Canada' },
  { label: 'Before', value: 'AI agents at Oakmont Industries in fall 2026, 20 months of site reliability work on Canada’s patent filing platform, and AI security research at SFU' },
  { label: 'Results', value: 'Cut release setup for 50+ apps from up to two weeks to a couple of hours. Raised an AI system’s accuracy from 76% to 98% on part of a past project. Led the flight software on a balloon that reached 30 km.' },
  { label: 'Languages', value: 'Python, Java, C#, TypeScript, JavaScript, C++, SQL, Bash' },
  { label: 'School', value: 'Computing Science at Simon Fraser University, graduating December 2028' },
  { label: 'Looking for', value: 'A software or AI engineering internship for summer 2028' },
] as const

/* Said one at a time while riding with Stitch. First the way up, then the way down. */
export const climbNotes = [
  { km: 0, title: 'Stitch is ready for launch', text: 'Drag to look around, or tap him.' },
  { km: 1.2, title: 'Up through the clouds', text: 'A real balloon needs over an hour. This one’s in a hurry.' },
  { km: 12, title: 'Higher than the airliners', text: 'The balloon swells as the air gets thinner.' },
  { km: 25, title: 'Any second now', text: 'It keeps swelling until it pops.' },
] as const
export const fallNotes = [
  { km: 30, title: 'Pop. 30 km up', text: 'Our real one got this high too.' },
  { km: 27, title: 'Almost all the air is below you', text: 'That’s why the sky is so dark.' },
  { km: 22, title: 'Water boils at body heat up here', text: 'People need a pressure suit. Stitch says he’s fine.' },
  { km: 17, title: 'The coldest part of the fall', text: 'It’s −56 °C. Stitch brought his own coat.' },
  { km: 11.5, title: 'Airliners cruise here', text: 'Somebody in a window seat has questions.' },
  { km: 5.5, title: 'Half the air is above you now', text: 'The other half is still to come.' },
  { km: 2.3, title: 'Into the clouds', text: 'That’s Vancouver down there.' },
  { km: 0.02, title: 'Splashdown', text: 'Stitch would like a towel. I’d like an internship for summer 2028.' },
] as const

export const flight = {
  heading: 'Flight software at 30 km',
  intro: 'I spent three years on student spacecraft with the SFU Satellite Design Team and UBC Orbit, as Vice President, Embedded Systems Lead and mission operations developer. Our balloon reached 30 km. Our satellite is in a European Space Agency test program.',
  balloon: {
    title: 'Balloon4 flight computer',
    paragraphs: [
      'I led the Python flight software for a high-altitude weather balloon, from design reviews through a 30 km flight. It ran 10+ sensors and subsystems on a Raspberry Pi Zero.',
      'When the camera wouldn’t record, I found a Linux workaround so it could film the flight.',
    ],
    link: { label: 'Balloon4 code', href: 'https://github.com/jumiknows/Balloon4-Flight-Computer' },
  },
  rewrite: {
    title: 'The loop that never ends',
    paragraphs: [
      'In 2026 I went back and reread our 2024 code. The distance sensor sends a ping, then waits for the echo. It had no time limit. One missed echo and that logger is gone for the rest of the flight, with nothing to say so.',
      'I rewrote the logger so every wait has a deadline and every sensor reports its own health. It’s tested against simulated hardware and hasn’t flown yet.',
    ],
    ask: 'Pull out the distance sensor, then plug it back in. Do it on both versions.',
  },
  satellite: {
    title: 'ALEASAT mission control',
    paragraphs: [
      'ALEASAT is a student CubeSat in a European Space Agency test program, planned to launch on SpaceX in 2028. In June 2026 the team spent three weeks shaking, heating and freezing it at ESA’s test facility in Belgium.',
      'I built the React components operators use to watch its telemetry and send it commands, working from Figma designs.',
    ],
    links: [
      { label: 'ESA’s story on the tests', href: 'https://education.esa.int/three_weeks_five_tests_aleasat_one_step_closer_to_space/' },
      { label: 'ALEASAT website', href: 'https://www.aleasat.space/' },
      { label: 'ALEASAT code', href: 'https://github.com/jumiknows/Aleasat-Mission-Software' },
    ],
  },
} as const

export const oakmont = {
  title: 'Teaching AI agents to read blueprints',
  organization: 'Oakmont Industries',
  role: 'Software Engineering Intern, AI Systems Integration',
  dates: 'Sep to Dec 2026',
  paragraphs: [
    'Oakmont supplies doors and hardware for commercial buildings. Seven Anthropic Claude agents read an architect’s drawings and verify every door, frame and hinge so the team can price a bid.',
    'I shipped a React and TypeScript review app. It opens every flag at the exact spot on the drawing, and a project manager decides. The drawings never leave their computer.',
  ],
  flow: [
    { step: 'Architect’s PDF', detail: 'The drawings for a commercial building' },
    { step: 'Seven agents', detail: 'Verify every door, frame and hinge' },
    { step: 'Review app', detail: 'Flags each doubt where it is on the drawing' },
    { step: 'Project manager', detail: 'Decides every flag before the bid goes out' },
  ],
  loop: [
    'My job was to make the agents more accurate, so I built an evaluation pipeline that grades them against 7 past projects. They were already good at doors and frames. Most of the hardware they missed came from company rules that aren’t on the drawings.',
    'I worked out those rules, checked them with the project manager and scored again. On one project, door hardware in the parking garage went from 76% to 98% accurate.',
    'A draft takes 1.5 hours instead of about a week by hand. In December I pitched it to the company’s investors and board.',
  ],
  links: [
    { label: 'Try the review app', href: 'https://oakmont-industries-ltd.github.io/takeoff-review-app/' },
    { label: 'Review app code', href: 'https://github.com/Oakmont-Industries-Ltd/takeoff-review-app' },
  ],
} as const

export const jobs = [
  {
    organization: 'Innovation, Science and Economic Development Canada',
    role: 'Site Reliability Engineer Intern, Cloud Operations',
    dates: 'Jan 2025 to Aug 2026',
    points: [
      'Cut release setup for 50+ apps from up to two weeks to a couple of hours with Python and Selenium scripts.',
      'Developed a Dockerized Java and GraphQL Jenkins job that scans 8 environments of Canada’s patent filing platform every day and emails the team when a setting doesn’t match. The platform brings in $100M+ a year from 30,000+ users.',
      'Launched a training environment with its own servers, CI/CD and databases, so new Trademarks employees can learn outside production.',
      'Restored French content on the patent portal by tracking down a Salesforce bug and shipping the fix.',
    ],
  },
  {
    organization: 'Elections Canada',
    role: 'AI Engineer Intern',
    dates: 'May 2026 to present',
    points: [
      'Recovered metrics that earlier reports had missed, with a Python tool that turns monthly PDF reports into clean Power BI data.',
      'Built English and French parsers that catch quiet mistakes, like a zero that should be blank.',
      'Modeled Denodo SQL views so analysts can find HR data issues without writing SQL.',
    ],
  },
  {
    organization: 'Simon Fraser University',
    role: 'Research Assistant, AI Cybersecurity',
    dates: 'May to Aug 2024',
    points: [
      'Implemented a RoBERTa language model in Spark that flags personal data in 22,000 essays at over 80% F1.',
      'Used prompt attacks that trick AI models into revealing secrets to expose the leaks it missed.',
    ],
  },
] as const

export const moreCode = [
  {
    title: 'CleanListen',
    description: 'A scikit-learn classifier that drops page numbers and headers from research PDFs so screen readers skip them. 91.2% accuracy on a two-paper prototype.',
    href: 'https://github.com/jumiknows/CleanListen',
  },
  {
    title: 'PDF Audiobook',
    description: 'A React and Supabase app that reads PDFs aloud. I made it for a professor who wanted to listen on his jogs.',
    href: 'https://github.com/jumiknows/pdf-audiobook',
  },
  {
    title: 'SFU Satellite website',
    description: 'The team site in React and TypeScript, with a handover guide for people who don’t code.',
    href: 'https://sfusat.org/',
  },
  {
    title: 'Silly Goose',
    description: 'A goose, some reeds and a lot of bonking. Plain JavaScript and Canvas.',
    href: 'https://jumiknows.github.io/silly/',
  },
  {
    title: 'SereniTea',
    description: 'A peer-support prototype in Figma. Top three team design in SFU’s UI/UX course.',
    href: 'https://www.figma.com/proto/HWzXdHgZrj34OYd2ZN5bR5/CMPT-363-Part-3-Vertical-Prototype-Group-34?node-id=2268-535&starting-point-node-id=2268%3A535&t=DknL9qwTm0QqbhWb-1',
  },
] as const

export const community = {
  heading: 'I like bringing people along',
  items: [
    { title: 'AI Coffee Chats, ISED', detail: 'Hosted sessions for 300+ colleagues on using Copilot for testing and onboarding.' },
    { title: 'Hackathons', detail: 'Built at StormHacks, DubHacks and a government AI hackathon. Co-taught an Arduino and Raspberry Pi workshop at nwHacks.' },
    { title: 'Student Ambassador, SFU', detail: 'Presented to 200 prospective students. Two of them later joined the satellite team.' },
    { title: 'Peer Tutor, SFU', detail: 'Ran weekly three-hour C and Python office hours for up to 10 students.' },
    { title: 'Computing Instructor, École Montgomery', detail: 'Taught after-school block coding, Python and Minecraft Education.' },
  ],
} as const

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
  { title: 'AWS Certified AI Practitioner', detail: 'Also a licensed amateur radio operator, VE7 OOH' },
] as const

export const desk = { src: 'stitch-desk', alt: 'Ernest coding at his desk while Stitch the tabby cat lies on his closed laptop', caption: 'Pair programming' } as const

/* Order matters: the wall fills each column from top to bottom. */
// Photos fill rows from left to right. This order keeps the rows close to the same height.
export const wall = [
  { src: 'times-square', alt: 'Ernest jumping in the middle of Times Square', caption: 'Times Square, at peak altitude' },
  { src: 'golden-gate', alt: 'Ernest in an ALEASAT hoodie in front of the Golden Gate Bridge', caption: 'ALEASAT hoodie, San Francisco' },
  { src: 'salmon', alt: 'Ernest on a boat holding a large salmon', caption: 'Salmon fishing, July 2026' },
  { src: 'y-combinator', alt: 'Ernest pointing at the Y Combinator sign', caption: 'SFU’s Silicon Valley trip' },
  { src: 'duck', alt: 'Ernest in a shiny yellow duck costume between two friends in black', caption: 'Dress code: formal' },
  { src: 'stitch-tunnel', alt: 'Stitch looking out of a rainbow play tunnel', caption: 'Stitch, in the pipeline' },
  { src: 'scotland', alt: 'Ernest and three flatmates holding the Scottish flag outside a stone cottage', caption: 'Glasgow flatmates, Scotland' },
  { src: 'stitch-lego', alt: 'Stitch the tabby cat lying beside a grey LEGO starship', caption: 'Stitch, guarding the fleet' },
] as const

export const morePhotos = [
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
  { src: 'stitch-gift', alt: 'Stitch sitting on top of a wrapped present', caption: 'Not for you' },
  { src: 'stitch-sit', alt: 'Stitch sitting upright with one leg out', caption: 'Good posture' },
] as const
