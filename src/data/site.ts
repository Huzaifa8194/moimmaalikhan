// All visible content lives here. Source: moimmak.framer.website (her own facts, rewritten).
// Assumptions / placeholders (replace before launch):
//   - site.url is a placeholder domain (canonical, OG, sitemap depend on it).
//   - Years are not on her current site, so no years are shown anywhere.
//   - The DetectifAI cover on her old home page was a finance app mockup; we use the real DetectifAI frame.
//   - The two back-view photos (orange wall, violet wall) are assumed to be her.

export type Img = { src: string; alt: string; w: number; h: number; caption?: string };
export type Chapter = { key: 'raw' | 'ambiguity' | 'states' | 'confidence'; label: string; heading: string; text: string[] };
export type Project = {
  slug: string;
  title: string;
  short: string;           // one word classifier used by the detector label
  discipline: string;
  role: string;
  domain: string;
  states: string[];        // the states she designed, in her words
  summary: string;
  cover: Img;
  palette: string[];
  tone: 'dark' | 'soft';   // B.care softens the system
  chapters: Chapter[];
  gallery: Img[];
};

export const site = {
  name: 'Moimma Ali Khan',
  first: 'Moimma',
  role: 'Product designer',
  url: 'https://moimma.design', // PLACEHOLDER: set to the real production domain
  description:
    'Moimma Ali Khan is a product designer. She designs the in-between states of products: scanning, ineligible, waiting, unsure, until they feel certain.',
  email: 'moimmak13@gmail.com',
  socials: [
    { label: 'Instagram', handle: '@mooochild_', href: 'https://www.instagram.com/mooochild_/' },
    { label: 'LinkedIn', handle: 'moimma-ali-khan', href: 'https://www.linkedin.com/in/moimma-ali-khan-13b0396k27t' },
  ],
  heroLine: 'Product designer. Face withheld. Every state accounted for.',
  statement:
    'Products rarely break on the happy path. They break in the in-between: the scan that is still running, the driver who is not eligible, the result nobody trusts yet. That is where I work.',
  about: [
    'I am a product designer working where UX strategy, visual design and product thinking overlap.',
    'I have designed tools that spot deepfakes, turn surveillance footage into clear moments, and help people act early on breast cancer. In every one, the ineligible screen got as much care as the success screen.',
    'From research to execution, I want products to feel purposeful, calm and human. My face stays behind the mask. My process does not.',
  ],
  process: [
    { key: 'raw', label: 'Raw input', text: 'Research, constraints, the messy part nobody screenshots.' },
    { key: 'ambiguity', label: 'Ambiguity', text: 'Find what people cannot tell yet: am I eligible, is this real, what happens next.' },
    { key: 'states', label: 'States', text: 'Design every one. Empty, scanning, ineligible, completed. None of them is an error.' },
    { key: 'confidence', label: 'Confidence', text: 'Ship an interface that explains the outcome, so the decision feels obvious.' },
  ],
};

const img = (src: string, w: number, h: number, alt: string, caption?: string): Img => ({ src: `/img/${src}.webp`, w, h, alt, caption });

export const projects: Project[] = [
  {
    slug: 'inbrain',
    title: 'InBrain Marketing',
    short: 'inbrain',
    discipline: 'Product & UX design',
    role: 'UI/UX design intern',
    domain: 'Mobility advertising',
    states: ['active', 'ineligible', 'completed'],
    summary: 'A mobility ad platform where brands launch campaigns and drivers earn from them. Two roles with opposite goals, one product.',
    cover: img('inbrain-cover', 1800, 996, 'InBrain Marketing app screens on three phones, green taxi mark on charcoal'),
    palette: ['#1C2027', '#FFFFFF', '#48A04E'],
    tone: 'dark',
    chapters: [
      { key: 'raw', label: 'Raw input', heading: 'Brands create. Drivers participate.', text: [
        'InBrainMarketing connects brands and drivers through structured, measurable campaigns.',
        'The hard part was designing for two roles with opposing goals, creation and participation, without splitting the product in two.',
      ] },
      { key: 'ambiguity', label: 'Ambiguity', heading: 'Am I eligible? What do I get?', text: [
        'Drivers need to understand eligibility, effort and reward before they commit. Brands need control, visibility and confidence in how a campaign is doing.',
        'I mapped role-based journeys so each side only sees the questions it actually has.',
      ] },
      { key: 'states', label: 'States', heading: 'Ineligible is a screen too.', text: [
        'No generic dashboards. Every screen is organised around what the person needs to decide next: key requirements before commitment, progress during participation, a clear finish.',
        'Active, ineligible and completed each got designed status screens, eligibility messages and confirmations. None of them is treated as an error.',
      ] },
      { key: 'confidence', label: 'Confidence', heading: 'Complexity in the system, not the interface.', text: [
        'Feedback loops make sure nobody feels lost or misled. The result is a behavioural system rather than a stack of screens, built for fast, informed decisions.',
      ] },
    ],
    gallery: [
      img('inbrain-01', 1800, 1053, 'InBrain Marketing brand frame with Urdu headline and taxi mark', 'Brand frame. The Urdu line speaks to drivers first.'),
      img('inbrain-05', 1800, 1403, 'Two full flow maps of InBrain screens, driver and brand side by side on violet', 'Two points of view. Driver flow and brand flow, mapped side by side.'),
      img('inbrain-02', 1200, 1800, 'InBrain colour card: charcoal 1C2027, white, green 48A04E', 'Three colours. Charcoal for focus, green for confirmation.'),
      img('inbrain-06', 1800, 996, 'InBrain onboarding screens on floating phones', 'Onboarding. Requirements surface before commitment.'),
      img('inbrain-04', 360, 800, 'InBrain landing screen on a phone, dark with green mark', 'Landing state.'),
    ],
  },
  {
    slug: 'dfake',
    title: 'D.fake',
    short: 'd.fake',
    discipline: 'Product design',
    role: 'UX designer',
    domain: 'Deepfake detection',
    states: ['scanning', 'result', 'admin'],
    summary: 'A deepfake detection platform where anyone can upload media, run a scan and understand the result without technical knowledge.',
    cover: img('dfake-cover', 1800, 1056, 'D.fake admin dashboard with a glowing jellyfish hero on a laptop'),
    palette: ['#091D2D', '#061521', '#5D6772', '#010304', '#1F2656'],
    tone: 'dark',
    chapters: [
      { key: 'raw', label: 'Raw input', heading: 'Detection only works if people believe it.', text: [
        'D.fake had to turn a model output into a decision a person could act on, whether or not they understand machine learning.',
      ] },
      { key: 'ambiguity', label: 'Ambiguity', heading: 'A cryptic result is worse than none.', text: [
        'Users upload, scan and read outcomes without technical knowledge. Admins keep visibility over system activity, users and subscriptions.',
        'Detection outcomes are communicated clearly, never cryptically.',
      ] },
      { key: 'states', label: 'States', heading: 'Scanning. Result. Oversight.', text: [
        'Each state was designed to reduce ambiguity. Visual hierarchy pulls attention to three things only: the scan action, the result confidence and the system status.',
      ] },
      { key: 'confidence', label: 'Confidence', heading: 'The system does the heavy lifting.', text: [
        'A dark, high-contrast interface carries seriousness and credibility, while gradients and soft motion keep it approachable. Authoritative and human at once. The interface explains the outcome.',
      ] },
    ],
    gallery: [
      img('dfake-02', 1184, 864, 'Three laptops showing D.fake sign up, scan and verify screens', 'Upload, scan, verify. Three states on one desk.'),
      img('dfake-03', 1184, 864, 'D.fake user management and detection results screens', 'Admin oversight and detection results.'),
      img('dfake-04', 1600, 1111, 'D.fake palette: five deep navy and slate swatches', 'Five colours, all close to black. Credibility first.'),
      img('dfake-05', 1184, 864, 'D.fake landing page on a laptop with a city at night behind', 'Landing. The promise before the proof.'),
      img('dfake-06', 1024, 1536, 'D.fake admin dashboard with charts on a laptop', 'Dashboard at rest.'),
    ],
  },
  {
    slug: 'detectifai',
    title: 'DetectifAI',
    short: 'detectifai',
    discipline: 'Product & UX design',
    role: 'UX designer',
    domain: 'Surveillance decision support',
    states: ['footage', 'alert', 'action'],
    summary: 'A surveillance platform that turns raw footage into clear moments of awareness, so operators act faster and with more confidence.',
    cover: img('detectifai-cover', 1344, 768, 'DetectifAI landing page on a laptop: Smarter surveillance, instant awareness'),
    palette: ['#535353', '#AD7AEF', '#000000', '#FFFFFF'],
    tone: 'dark',
    chapters: [
      { key: 'raw', label: 'Raw input', heading: 'Hours of nothing. Seconds of everything.', text: [
        'Surveillance footage is mostly empty. DetectifAI is built to find the seconds that matter and put them in front of someone who can act.',
      ] },
      { key: 'ambiguity', label: 'Ambiguity', heading: 'Decide under pressure.', text: [
        'Three goals: reduce time to insight, surface only what matters, enable quick decisions. Every interaction supports situational awareness, not exploration.',
      ] },
      { key: 'states', label: 'States', heading: 'Alert. Active video. Critical action.', text: [
        'High contrast, restrained colour accents and strong hierarchy guide attention to those three, and nothing else competes for it.',
      ] },
      { key: 'confidence', label: 'Confidence', heading: 'Quiet until it matters.', text: [
        'A dark interface keeps visual noise down for long sessions. Motion and transitions confirm what the system did and never decorate it.',
      ] },
    ],
    gallery: [
      img('detectifai-02', 1184, 864, 'DetectifAI incident table on a laptop under violet light', 'Incident list. Status is the loudest column.'),
      img('detectifai-03', 944, 696, 'DetectifAI dashboard with live video and key statistics', 'Live video next to the numbers that matter.'),
      img('detectifai-04', 605, 506, 'DetectifAI search incidents by description screen', 'Search footage by describing it.'),
      img('detectifai-05', 1600, 1111, 'DetectifAI palette: grey, lilac AD7AEF, black, white', 'One accent. Lilac means look here.'),
      img('detectifai-06', 509, 422, 'DetectifAI pricing screen on a laptop', 'Plans, stated plainly.'),
    ],
  },
  {
    slug: 'bcare',
    title: 'B.care',
    short: 'b.care',
    discipline: 'Interface design',
    role: 'UX designer',
    domain: 'Breast cancer awareness',
    states: ['check', 'understand', 'act'],
    summary: 'A compassionate app for early breast cancer awareness and informed action.',
    cover: img('bcare-cover', 1800, 1056, 'B.care splash screen on a phone leaning in soft pink light'),
    palette: ['#EB6572', '#FEFEFE', '#C4A795', '#F1EAE2', '#F0D1CB'],
    tone: 'soft',
    chapters: [
      { key: 'raw', label: 'Raw input', heading: 'Screening is frightening.', text: [
        'An interface can add to that fear or take some of it away. B.care had to do the second without hiding anything medical.',
      ] },
      { key: 'ambiguity', label: 'Ambiguity', heading: 'Clear, without being cold.', text: [
        'Medical data has to stay exact. A clinical tone pushes people away. The UI needed to be reassuring rather than clinical.',
      ] },
      { key: 'states', label: 'States', heading: 'Warm by default, exact when it counts.', text: [
        'Warm gradients, soft pinks and rounded components create emotional safety. High-contrast typography keeps medical data readable. Friendly illustrations and gentle spacing reduce visual stress.',
      ] },
      { key: 'confidence', label: 'Confidence', heading: 'Early action, with clarity and care.', text: [
        'Motion cues stay subtle, guiding without urgency or alarm. B.care turns screening into a human, accessible experience that helps people take the next step early.',
      ] },
    ],
    gallery: [
      img('bcare-02', 1800, 1056, 'B.care mammography analysis screen on a phone over grey concrete', 'Analysis, softened. Same data, less dread.'),
      img('bcare-05', 1800, 1056, 'Hand holding a phone with a B.care analysis report', 'The report states the number and the next step together.'),
      img('bcare-06', 1080, 1080, 'B.care self-check questionnaire on a phone held against pink', 'Self-check questions, one at a time.'),
      img('bcare-04', 1600, 1111, 'B.care palette: coral EB6572, white, sand, cream, blush', 'Coral, sand and blush instead of hospital white.'),
      img('bcare-03', 1800, 1056, 'B.care app icon with a pink ribbon on a phone home screen', 'The icon. A ribbon, kept friendly.'),
    ],
  },
];

export const visual: Img[] = [
  img('design-wave-studios', 807, 309, 'Three retro Lahore collage posters, Purani Jeans aur Guitar', 'Posters · Purani Jeans aur Guitar'),
  img('design-meridian', 1400, 1257, 'Farewell 24 East meets West mug design', 'Mug · Farewell ’24'),
  img('design-arch', 1400, 453, 'Masquerade Ball event ticket for FAST NUCES Islamabad, purple and cream', 'Ticket · Masquerade Ball'),
  img('design-oakley', 468, 534, 'White T-shirt front and back with Urdu print Teri Chahiye Ni Raaye', 'Merch · Teri Chahiye Ni Raaye'),
  img('design-oxygon', 456, 548, 'Black hoodie printed SES Officer and Raccoon', 'Hoodie · SES Officer'),
  img('design-oakley-2', 1080, 1080, 'Brain Fog coffee product advert for Superpowders', 'Ad · Brain Fog?'),
];

export const nav = [
  { label: 'Work', href: '/work/' },
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '#contact' },
];
