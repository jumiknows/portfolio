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
  headline: 'I build software, and that’s my cat on the balloon.',
  // Newest first. Add the next internship at the top when it starts.
  jobs: [
    { where: 'Elections Canada', what: 'AI engineering', when: 'May 2026 to now' },
    { where: 'Oakmont Industries', what: 'AI agents', when: 'Sep to Dec 2026' },
    { where: 'Government of Canada', what: 'Site reliability', when: 'Jan 2025 to Aug 2026' },
  ],
  proof: 'I cut release setup for 50+ government apps from up to two weeks to a couple of hours.',
  facts: [
    'Computing Science at Simon Fraser University, graduating December 2028',
    'Looking for software and AI engineering internships for summer 2028',
  ],
} as const

export const quick = [
  { label: 'Now', value: 'AI engineer intern at Elections Canada' },
  { label: 'Before', value: 'AI agents at Oakmont Industries in fall 2026, 20 months of site reliability work on Canada’s patent filing platform, and AI security research at SFU' },
  { label: 'Results', value: 'I cut release setup for 50+ apps from up to two weeks to a couple of hours. I raised an AI system’s accuracy from 76% to 98% on part of a past project. I also led the flight software for a balloon that reached 30 km.' },
  { label: 'Languages', value: 'Python, Java, C#, TypeScript, JavaScript, C++, SQL, Bash' },
  { label: 'School', value: 'Computing Science at Simon Fraser University, graduating December 2028' },
  { label: 'Looking for', value: 'A software or AI engineering internship for summer 2028' },
] as const

/* Said one at a time while riding with Stitch. First the way up, then the way down. */
export const climbNotes = [
  { km: 0, title: 'Stitch is ready for launch', text: 'Drag to look around, and tap him to say hi.' },
  { km: 1.2, title: 'Up through the clouds', text: 'A real balloon takes over an hour to get to the top, so this one is a bit faster.' },
  { km: 12, title: 'We’re higher than the planes now', text: 'The balloon gets bigger as the air gets thinner.' },
  { km: 25, title: 'It’s going to pop soon', text: 'It keeps growing until it can’t stretch any more.' },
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
  intro: 'I spent three years with the SFU Satellite Design Team and UBC Orbit, as Vice President, Embedded Systems Lead and mission operations developer. We flew a balloon to 30 km, and our satellite is in a European Space Agency test program. I loved how much everyone cared about the work and helped each other out.',
  balloon: {
    title: 'Balloon4 flight computer',
    paragraphs: [
      'I led the Python flight software for our high-altitude weather balloon, from the design reviews to a 30 km flight. It ran 10+ sensors and subsystems on a Raspberry Pi Zero.',
      'When the camera wouldn’t record, I found a Linux workaround so it could film the flight.',
    ],
    link: { label: 'Balloon4 code', href: 'https://github.com/jumiknows/Balloon4-Flight-Computer' },
  },
  rewrite: {
    title: 'The bug I found two years later',
    paragraphs: [
      'In 2026 I went back to read our 2024 code and found a bug. The distance sensor sends out a ping and waits for the echo, but we never gave it a time limit. If one echo went missing, that sensor would stop logging for the rest of the flight and nobody would know.',
      'So I rewrote the logger. Now every wait has a time limit and every sensor reports its own health. It passes its tests with simulated hardware, but it hasn’t flown yet.',
    ],
    ask: 'Try it yourself. Unplug the distance sensor, plug it back in, and see what each version does.',
  },
  satellite: {
    title: 'ALEASAT mission control',
    paragraphs: [
      'ALEASAT is a CubeSat built by students. It’s in a European Space Agency test program and planned to launch on SpaceX in 2028. In June 2026 the team spent three weeks at ESA’s test facility in Belgium, where they shook, heated and froze it to get it ready for space.',
      'I built the React components that operators use to watch its telemetry and send it commands, working from Figma designs.',
    ],
    links: [
      { label: 'ESA’s story on the tests', href: 'https://education.esa.int/three_weeks_five_tests_aleasat_one_step_closer_to_space/' },
      { label: 'ALEASAT website', href: 'https://www.aleasat.space/' },
    ],
  },
} as const

export const oakmont = {
  title: 'Checking doors with AI agents',
  organization: 'Oakmont Industries',
  role: 'Software Engineering Intern, AI Systems Integration',
  dates: 'Sep to Dec 2026',
  paragraphs: [
    'Oakmont supplies doors and hardware for commercial buildings. To price a job, someone has to check every door, frame and hinge on the architect’s drawings. Seven Anthropic Claude agents do the first pass, and a project manager makes the final call.',
    'I built the React and TypeScript app where the project manager reviews what the agents flag. Each flag opens at the right spot on the drawing, and the drawings never leave their computer.',
  ],
  flow: [
    { step: 'Architect’s PDF', detail: 'The drawings for a commercial building' },
    { step: 'Seven agents', detail: 'Verify every door, frame and hinge' },
    { step: 'Review app', detail: 'Shows each flag on the drawing' },
    { step: 'Project manager', detail: 'Makes the final call before the bid goes out' },
  ],
  loop: [
    'My main job was to make the agents more accurate. I built an evaluation pipeline that grades them against 7 past projects, and it showed they were already good at doors and frames. Most of the hardware they missed came from company rules that aren’t on the drawings.',
    'I worked out those rules, checked them with the project manager and graded the agents again. On one project, their accuracy on the parking garage’s door hardware went from 76% to 98%.',
    'A draft takes 1.5 hours instead of about a week by hand. In December I got to pitch it to the company’s investors and board.',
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
      'Built a tool that checks 8 environments of Canada’s patent filing platform every day and emails the team when a setting doesn’t match. It’s written in Java and GraphQL and runs in Docker on Jenkins. The platform brings in $100M+ a year from 30,000+ users.',
      'Launched a training environment with its own servers, CI/CD and databases, so new Trademarks employees can practise without touching production.',
      'Tracked down a Salesforce bug and shipped the fix that brought French content back to the patent portal.',
    ],
  },
  {
    organization: 'Elections Canada',
    role: 'AI Engineer Intern',
    dates: 'May 2026 to present',
    points: [
      'Wrote a Python tool that turns monthly PDF reports into clean Power BI data. It recovered metrics that earlier reports had missed.',
      'Built English and French parsers that catch small mistakes, like a zero that should be blank.',
      'Set up Denodo SQL views so analysts can find HR data issues without writing any SQL.',
    ],
  },
  {
    organization: 'Simon Fraser University',
    role: 'Research Assistant, AI Cybersecurity',
    dates: 'May to Aug 2024',
    points: [
      'Built a RoBERTa language model filter in Spark that flags personal data in 22,000 essays at over 80% F1.',
      'Found the leaks it missed by using prompt attacks that trick AI models into revealing secrets.',
    ],
  },
] as const

export const moreCode = [
  {
    title: 'CleanListen',
    description: 'A scikit-learn classifier that takes page numbers and headers out of research PDFs, so screen readers don’t read them aloud. It got 91.2% accuracy on a two-paper prototype.',
    href: 'https://github.com/jumiknows/CleanListen',
  },
  {
    title: 'PDF Audiobook',
    description: 'A React and Supabase app that reads PDFs aloud. I made it for a professor who wanted to listen on his jogs.',
    href: 'https://github.com/jumiknows/pdf-audiobook',
  },
  {
    title: 'SFU Satellite website',
    description: 'The team’s website in React and TypeScript. I also wrote a guide so people who don’t code can take it over.',
    href: 'https://sfusat.org/',
  },
  {
    title: 'Silly Goose',
    description: 'A goose, some reeds and a lot of bonking. Plain JavaScript and Canvas.',
    href: 'https://jumiknows.github.io/silly/',
  },
  {
    title: 'SereniTea',
    description: 'A peer support app we designed in Figma. It was a top three team design in SFU’s UI/UX course.',
    href: 'https://www.figma.com/proto/HWzXdHgZrj34OYd2ZN5bR5/CMPT-363-Part-3-Vertical-Prototype-Group-34?node-id=2268-535&starting-point-node-id=2268%3A535&t=DknL9qwTm0QqbhWb-1',
  },
] as const

export const community = {
  heading: 'Teaching and volunteering',
  items: [
    { title: 'AI Coffee Chats, ISED', detail: 'Hosted sessions for 300+ colleagues on using Copilot for testing and onboarding.' },
    { title: 'Hackathons', detail: 'Built projects at StormHacks, DubHacks and a government AI hackathon, and co-taught an Arduino and Raspberry Pi workshop at nwHacks.' },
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
  { title: 'AWS Certified AI Practitioner', detail: 'Amazon Web Services' },
  { title: 'Licensed amateur radio operator', detail: 'Call sign VE7 OOH' },
] as const

export const desk = { src: 'stitch-desk', alt: 'Ernest coding at his desk while Stitch the tabby cat lies on his closed laptop', caption: 'Pair programming' } as const

// Photos fill rows from left to right. This order keeps the rows close to the same height.
export const wall = [
  { src: 'times-square', alt: 'Ernest jumping in the middle of Times Square', caption: 'Jumping in Times Square' },
  { src: 'golden-gate', alt: 'Ernest in an ALEASAT hoodie in front of the Golden Gate Bridge', caption: 'My ALEASAT hoodie in San Francisco' },
  { src: 'salmon', alt: 'Ernest on a boat holding a large salmon', caption: 'Salmon fishing, July 2026' },
  { src: 'y-combinator', alt: 'Ernest pointing at the Y Combinator sign', caption: 'Y Combinator, on SFU’s Silicon Valley trip' },
  { src: 'duck', alt: 'Ernest in a shiny yellow duck costume between two friends in black', caption: 'I’m the duck' },
  { src: 'stitch-tunnel', alt: 'Stitch looking out of a rainbow play tunnel', caption: 'Stitch in his tunnel' },
  { src: 'scotland', alt: 'Ernest and three flatmates holding the Scottish flag outside a stone cottage', caption: 'My flatmates in Glasgow' },
  { src: 'stitch-lego', alt: 'Stitch the tabby cat lying beside a grey LEGO starship', caption: 'Stitch guarding my LEGO' },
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
  { src: 'stitch-gift', alt: 'Stitch sitting on top of a wrapped present', caption: 'He thinks it’s for him' },
  { src: 'stitch-sit', alt: 'Stitch sitting upright with one leg out', caption: 'Good posture' },
] as const
