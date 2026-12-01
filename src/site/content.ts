// The words, photos and choices the owner edits in the dashboard
// (/admin/ → Website). Every field has a default, so the website is complete
// before anything is edited — and every default is true of any smart home
// installer: no business name, no town, no claim (the demo's Roomtone-and-
// Cambridge words are in demo.ts). Bounded on purpose: the owner changes
// content, never the layout. Field ids are permanent — rename a label, never
// an id. See CUSTOMIZE.md for what each section controls.
import { defineSiteContent, type ContentField, type ContentItemField } from '@profitstudio/service-business-engine';
import { ACCENTS, DEFAULT_ACCENT } from './palette';
import { ROOMS, SYSTEMS, type RoomId, type Scene, type SystemId } from './scene-plan';

/**
 * One keypad button. `draw` says how the drawing shows it: c = ceiling lights
 * on, f = lamps and feature lights on, l = dimmed low, h = blinds half-way,
 * x = blinds closed, m = music playing, s = screen on.
 */
const scene = (engraving: string, words: Partial<Record<'light' | 'shade' | 'warmth' | 'sound' | 'screen', string>>, draw: string): Scene => ({
  engraving,
  light: words.light ?? '',
  shade: words.shade ?? '',
  warmth: words.warmth ?? '',
  sound: words.sound ?? '',
  screen: words.screen ?? '',
  ceiling: draw.includes('c'),
  feature: draw.includes('f'),
  low: draw.includes('l'),
  half: draw.includes('h'),
  closed: draw.includes('x'),
  music: draw.includes('m'),
  screenOn: draw.includes('s'),
});

/** What each room has, one line per system (an empty line: the system is not offered in that room). */
const DEFAULT_KIT: Record<RoomId, Partial<Record<SystemId, string>>> = {
  kitchen: {
    lighting: 'Pendants over the island, ceiling downlights and a strip under the wall cupboards — each on its own dimmer.',
    shading: 'A blind on the garden doors, on its own motor.',
    heating: 'Underfloor heating at the kitchen’s own setting.',
    music: 'Two speakers set flush into the ceiling.',
    network: 'An access point in the ceiling, cabled back to the cabinet.',
  },
  sitting: {
    lighting: 'Two lamps on their own circuit, wall lights either side of the chimney breast, and ceiling downlights.',
    shading: 'Curtains on a motorised track across the bay.',
    heating: 'Radiators with the room’s own setting.',
    music: 'Speakers set into the ceiling.',
    screen: 'A TV on the chimney breast, every cable hidden, with a sound bar below.',
  },
  bedroom: {
    lighting: 'Bedside lamps, ceiling downlights and a low light at skirting height.',
    shading: 'Blackout blinds behind curtains on a track.',
    heating: 'A radiator with the room’s own setting — usually cooler than the rest.',
    music: 'Two small speakers in the ceiling.',
  },
  study: {
    lighting: 'A desk light on its own circuit and ceiling downlights.',
    shading: 'A blind that comes down against glare on the screen.',
    heating: 'A radiator that warms the study on its own.',
    music: 'One speaker in the ceiling.',
    network: 'A wired point at the desk and an access point in the ceiling.',
  },
  media: {
    lighting: 'Wall lights and low step lights.',
    shading: 'Blackout blinds on every window.',
    heating: 'Its own setting — a full room warms up.',
    screen: 'A projector and screen, with speakers around the room.',
  },
  garden: {
    lighting: 'Lights along the path, terrace wall lights and uplights in two trees.',
    music: 'Two weatherproof speakers on the terrace.',
    network: 'An outdoor access point on the back wall.',
  },
};

const DEFAULT_SCENES: Record<RoomId, Scene[]> = {
  kitchen: [
    scene('Cook', { light: 'Downlights and the cupboard strip up full; pendants on.', shade: 'Left as it is.', warmth: 'Held at the kitchen’s setting.', sound: 'The radio, quietly.' }, 'cfm'),
    scene('Dine', { light: 'Pendants low over the table; downlights off; the cupboard strip a glow.', shade: 'The garden-door blind comes down.', warmth: 'A little warmer underfoot.', sound: 'Music on, at dinner volume.' }, 'flxm'),
    scene('Tidy', { light: 'Everything up full.', shade: 'Left as it is.', warmth: 'Held at the kitchen’s setting.', sound: 'A playlist, louder.' }, 'cfm'),
    scene('Off', { light: 'All off.', shade: 'Left as it is.', warmth: 'Back to the kitchen’s setting.', sound: 'Music off.' }, ''),
  ],
  sitting: [
    scene('Relax', { light: 'Lamps and wall lights low; downlights off.', shade: 'Curtains close.', warmth: 'Held at the room’s setting.', sound: 'Music, quietly.' }, 'flxm'),
    scene('Film', { light: 'Everything down to a glow behind the sofa.', shade: 'Curtains close.', warmth: 'Held at the room’s setting.', sound: 'Music off.', screen: 'The TV and the sound bar come on.' }, 'flxs'),
    scene('Read', { light: 'One lamp up; the wall lights low.', shade: 'Left as they are.', warmth: 'Held at the room’s setting.', sound: 'Music off.' }, 'f'),
    scene('Guests', { light: 'Downlights, lamps and wall lights at half.', shade: 'Curtains half-way.', warmth: 'Held at the room’s setting.', sound: 'A playlist, a little louder.' }, 'cflhm'),
    scene('Off', { light: 'All off.', shade: 'Left as they are.', warmth: 'Back to the room’s setting.', sound: 'Music off.', screen: 'TV off.' }, ''),
  ],
  bedroom: [
    scene('Dress', { light: 'Downlights up full; lamps on.', shade: 'Blinds and curtains open.', warmth: 'Held at the bedroom’s setting.', sound: 'The radio, quietly.' }, 'cfm'),
    scene('Read', { light: 'Bedside lamps on; downlights off.', shade: 'Curtains close; the blind stays up.', warmth: 'Held at the bedroom’s setting.', sound: 'Music off.' }, 'fh'),
    scene('Rest', { light: 'Everything off but the low skirting light, at a glow.', shade: 'Blackout blind and curtains close.', warmth: 'A degree or two cooler.', sound: 'Music off.' }, 'flx'),
    scene('Off', { light: 'All off.', shade: 'Left as they are.', warmth: 'Back to the bedroom’s setting.', sound: 'Music off.' }, ''),
  ],
  study: [
    scene('Work', { light: 'Downlights and the desk light up full.', shade: 'The blind comes half-way, against glare.', warmth: 'Held at the study’s setting.', sound: 'Music off.' }, 'cfh'),
    scene('Call', { light: 'Downlights soft, the desk light on — even light on your face.', shade: 'The blind comes half-way.', warmth: 'Held at the study’s setting.', sound: 'Music off.' }, 'cflh'),
    scene('Read', { light: 'The desk light only.', shade: 'Left as it is.', warmth: 'Held at the study’s setting.', sound: 'Music, quietly.' }, 'fm'),
    scene('Off', { light: 'All off.', shade: 'Blind up.', warmth: 'Back to the study’s setting.', sound: 'Music off.' }, ''),
  ],
  media: [
    scene('Film', { light: 'Everything off but the step lights.', shade: 'Blackout blinds close.', warmth: 'Held at the room’s setting.', screen: 'Projector and sound on.' }, 'flxs'),
    scene('Sport', { light: 'Wall lights low.', shade: 'Blinds half-way.', warmth: 'Held at the room’s setting.', screen: 'Projector and sound on.' }, 'flhs'),
    scene('Music', { light: 'Wall lights low.', shade: 'Left as they are.', warmth: 'Held at the room’s setting.', screen: 'Sound on; projector off.' }, 'fl'),
    scene('Off', { light: 'All off.', shade: 'Blinds open.', warmth: 'Back to the room’s setting.', screen: 'Everything off.' }, ''),
  ],
  garden: [
    scene('Terrace', { light: 'Terrace wall lights and the path on; tree uplights off.', sound: 'Speakers off.' }, 'c'),
    scene('Garden', { light: 'Path, terrace and the tree uplights all on.', sound: 'Speakers off.' }, 'cf'),
    scene('Music', { light: 'Terrace lights low.', sound: 'The terrace speakers on.' }, 'clm'),
    scene('Off', { light: 'All off.', sound: 'Speakers off.' }, ''),
  ],
};

const sceneFields: ContentItemField[] = [
  { id: 'engraving', type: 'text', label: 'Engraved on the button', default: '', maxLength: 12, required: true, help: 'One short word, as it would be engraved: Cook, Film, Rest, Off.' },
  { id: 'light', type: 'text', label: 'What the lights do', default: '', maxLength: 120 },
  { id: 'shade', type: 'text', label: 'What the blinds or curtains do', default: '', maxLength: 120 },
  { id: 'warmth', type: 'text', label: 'What the heating does', default: '', maxLength: 120 },
  { id: 'sound', type: 'text', label: 'What the music does', default: '', maxLength: 120 },
  { id: 'screen', type: 'text', label: 'What the screen does', default: '', maxLength: 120 },
  { id: 'ceiling', type: 'toggle', label: 'Drawing: ceiling lights on', default: false, help: 'In the garden: the path and terrace lights.' },
  { id: 'feature', type: 'toggle', label: 'Drawing: lamps and feature lights on', default: false, help: 'In the garden: the tree uplights.' },
  { id: 'low', type: 'toggle', label: 'Drawing: dimmed low', default: false },
  { id: 'half', type: 'toggle', label: 'Drawing: blinds half-way', default: false },
  { id: 'closed', type: 'toggle', label: 'Drawing: blinds closed', default: false },
  { id: 'music', type: 'toggle', label: 'Drawing: music playing', default: false },
  { id: 'screenOn', type: 'toggle', label: 'Drawing: screen on', default: false },
];

const roomFields: ContentField[] = ROOMS.flatMap((r) => [
  { id: `plan.${r.id}.label`, type: 'text', label: `${r.name}: name`, default: r.name, maxLength: 30, help: 'The room’s tab. Leave the scenes empty to leave this room out.' },
  ...SYSTEMS.map((s) => ({
    id: `plan.${r.id}.${s.id}`,
    type: 'text',
    label: `${r.name}: ${s.name.toLowerCase()} — what is installed`,
    default: DEFAULT_KIT[r.id][s.id] ?? '',
    maxLength: 140,
    help: 'One line. Leave it empty if you would not fit this system in this room.',
  })),
  {
    id: `plan.${r.id}.scenes`,
    type: 'list',
    label: `${r.name}: the keypad’s buttons`,
    itemLabel: 'Button',
    maxItems: 5,
    fields: sceneFields,
    default: DEFAULT_SCENES[r.id],
  },
]) as ContentField[];

export const siteContent = defineSiteContent({
  sections: [
    {
      id: 'brand',
      label: 'Brand',
      description: 'Your logo and the accent colour of buttons and links. The business name, phone and email are in Settings.',
      fields: [
        { id: 'brand.logo', type: 'image', label: 'Logo', default: null, aspect: 'wide, transparent background', help: 'Optional. A wide PNG or WebP on a transparent background, at least 400 px wide. Without one, the business name is set as the wordmark.' },
        { id: 'brand.accent', type: 'color', label: 'Accent colour', default: DEFAULT_ACCENT, options: [...ACCENTS], help: 'Buttons and links on the light parts of the page, named after keypad finishes. Every choice keeps text readable.' },
        { id: 'brand.descriptor', type: 'text', label: 'What you do, in a few words', default: 'Smart homes, room by room', maxLength: 40, required: true, help: 'Shown beside your name in the header.' },
      ],
    },
    {
      id: 'home',
      label: 'Home page — top',
      fields: [
        { id: 'home.eyebrow', type: 'text', label: 'Line above the headline', default: 'Smart home installation', maxLength: 60, help: 'For example what you do and where.' },
        { id: 'home.headline', type: 'text', label: 'Headline', default: 'Light, warmth, shade and sound. *One button by the door.*', maxLength: 70, required: true, help: 'Put a few words between *asterisks* to set them in the accent style.' },
        { id: 'home.intro', type: 'longText', label: 'Introduction', default: 'Lighting control, heating, blinds and curtains, music and Wi-Fi — designed room by room around the way you live, fitted neatly, and handed over with a keypad that says what it does.', maxLength: 300 },
        { id: 'home.heroImage', type: 'image', label: 'Main photo', default: null, aspect: '4:5, portrait', help: 'Portrait, at least 1200 px wide: a room you fitted, seen through its doorway. Without one, the bundled demonstration photograph is shown.' },
        { id: 'home.primaryCta', type: 'text', label: 'Main button', default: 'Start your brief', maxLength: 30, required: true, help: 'Opens the request form.' },
        { id: 'home.secondaryLabel', type: 'text', label: 'Second link', default: 'Plan it room by room', maxLength: 30 },
        { id: 'home.secondaryLink', type: 'link', label: 'Second link goes to', default: '#scene-plan', allow: ['path', 'anchor'] },
        { id: 'home.quietTitle', type: 'text', label: 'First section: title', default: 'Technology that sits quietly in the room.', maxLength: 80 },
        {
          id: 'home.quietBody',
          type: 'longText',
          label: 'First section: text',
          default:
            'A good installation is one you hardly notice: a keypad where the row of switches was, speakers flush with the ceiling, a blind that closes without a cord. What you notice is the room — the light right for dinner, the bedroom dark, the film starting with everything else already done.\n\nWe design that with you, room by room, before anything is fitted: which lights dim together, what each button is called, where every cable runs. Then we install it, set it up and show you how it works.',
          maxLength: 900,
        },
      ],
    },
    {
      id: 'plan',
      label: 'The Scene Plan',
      description: 'The room-by-room planner on the home page. Visitors choose a room and a button on its keypad, see what each system would do, and collect rooms into a plan that opens the request form. The drawing is fixed; the rooms’ names, what each room has, the buttons and what they do are yours. It never controls a device.',
      fields: [
        { id: 'plan.show', type: 'toggle', label: 'Show the Scene Plan', default: true },
        { id: 'plan.title', type: 'text', label: 'Title', default: 'Plan it room by room', maxLength: 60 },
        { id: 'plan.intro', type: 'longText', label: 'Introduction', default: 'Choose a room, then a button on its keypad: the drawing shows what each system would do, together. Add the rooms you would like to your plan — with the keypad each would have — and send it with your request.', maxLength: 300 },
        { id: 'plan.disclaimer', type: 'text', label: 'Small print', default: 'A planning drawing, not a control: nothing here connects to a device. Every room is designed for its own house.', maxLength: 140 },
        ...roomFields,
      ],
    },
    {
      id: 'homeSections',
      label: 'Home page — sections',
      fields: [
        { id: 'home.servicesTitle', type: 'text', label: 'Services: title', default: 'What we install', maxLength: 60 },
        { id: 'home.servicesIntro', type: 'longText', label: 'Services: introduction', default: 'Start with one system in one room, or plan the whole house. Each plate opens its own page.', maxLength: 300 },
        { id: 'stages.title', type: 'text', label: 'Where the house is up to: title', default: 'It depends where the house is up to.', maxLength: 70 },
        {
          id: 'stages.items',
          type: 'list',
          label: 'Where the house is up to: the three stages',
          itemLabel: 'Stage',
          maxItems: 3,
          fields: [
            { id: 'title', type: 'text', label: 'Stage', default: '', maxLength: 40, required: true },
            { id: 'body', type: 'longText', label: 'Explanation', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'Being built', body: 'Walls and ceilings are open, so cables run to every keypad, speaker and access point before the plasterer arrives. Your electrician gets our cable schedule at first fix.' },
            { title: 'Being renovated', body: 'Some rooms are stripped back, some are finished. We cable what we can while it is open and use wireless equipment where we cannot.' },
            { title: 'Lived in', body: 'No building work: wireless dimmers, battery motors for blinds and access points that fit what is already there — with very little dust. What will work is checked at a visit.' },
          ],
        },
        { id: 'home.workTitle', type: 'text', label: 'Examples: title', default: 'Rooms, set', maxLength: 60 },
        { id: 'home.workIntro', type: 'longText', label: 'Examples: introduction', default: 'The kind of rooms we plan and fit, and what goes into each.', maxLength: 300 },
        { id: 'process.title', type: 'text', label: 'How it works: title', default: 'From a first message to the handover', maxLength: 60 },
        {
          id: 'process.steps',
          type: 'list',
          label: 'How it works: steps',
          itemLabel: 'Step',
          maxItems: 5,
          fields: [
            { id: 'title', type: 'text', label: 'Step', default: '', maxLength: 60, required: true },
            { id: 'body', type: 'longText', label: 'Explanation', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'You tell us about the house', body: 'The rooms, the systems and where the house is up to. A few minutes; it commits you to nothing.' },
            { title: 'A visit', body: 'We look at the house, the wiring, the walls and what is there already — the only honest way to know what will work.' },
            { title: 'A written proposal', body: 'A room-by-room design, the equipment and the price, with the cable schedule if the house is being built — to read in your own time.' },
            { title: 'Fitted, set up, handed over', body: 'Installed around your builders or your diary, programmed with your scenes, then shown to you room by room — with the keypad engravings you approved.' },
          ],
        },
        { id: 'home.plainTitle', type: 'text', label: 'Plain words: title', default: 'What we never ask, and never promise', maxLength: 60 },
        {
          id: 'home.plainItems',
          type: 'list',
          label: 'Plain words',
          itemLabel: 'Note',
          maxItems: 6,
          fields: [
            { id: 'title', type: 'text', label: 'Title', default: '', maxLength: 60, required: true },
            { id: 'body', type: 'longText', label: 'Text', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'No passwords, no codes', body: 'Not your Wi-Fi password, not an alarm or door code, not when the house is empty. A request never needs them, and neither does a quotation.' },
            { title: 'No “works with everything”', body: 'What connects to what is checked at a visit, with the equipment you have — and we say plainly when two things will not work together.' },
            { title: 'A drawing, not a control', body: 'The Scene Plan on this website helps you think about your rooms. It never connects to anything in your home.' },
            { title: 'Electrical work, to the regulations', body: 'New circuits and some lighting work are notifiable under the Building Regulations (Part P in England and Wales), and are certified when they are done.' },
          ],
        },
        { id: 'home.closingTitle', type: 'text', label: 'Closing: title', default: 'Tell us about the house.', maxLength: 80 },
        { id: 'home.closingBody', type: 'longText', label: 'Closing: text', default: 'A request is not an order. It starts a conversation and, usually, a visit; you decide once you have read the proposal.', maxLength: 300 },
      ],
    },
    {
      id: 'about',
      label: 'About page',
      fields: [
        { id: 'about.title', type: 'text', label: 'Title', default: 'Installers who would rather you never thought about the technology.', maxLength: 80, required: true },
        { id: 'about.intro', type: 'longText', label: 'Introduction', default: 'We design and install lighting control, heating control, blinds and curtains, music, cinema rooms and home networks — for houses being built, renovated or simply lived in.', maxLength: 400 },
        {
          id: 'about.body',
          type: 'longText',
          label: 'Text',
          default:
            'Most of a smart home is decided long before anything is fitted: which lights should dim together, where a keypad belongs, whether a blind can take a motor, where the network’s cabinet will live. We work those out with you, room by room, and write them down — a design you can read, a cable schedule your electrician can follow, the keypad engravings for you to approve.\n\nThen we fit it neatly, set it up with your own scenes, and hand it over properly: shown room by room, with notes you can keep.',
          maxLength: 2000,
        },
        { id: 'about.image', type: 'image', label: 'Photo', default: null, aspect: '4:5, portrait', help: 'Without one, the bundled demonstration photograph is shown.' },
        {
          id: 'about.principles',
          type: 'list',
          label: 'How we work',
          itemLabel: 'Principle',
          maxItems: 4,
          fields: [
            { id: 'title', type: 'text', label: 'Title', default: '', maxLength: 50, required: true },
            { id: 'body', type: 'longText', label: 'Text', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'Rooms first', body: 'We start with how you use each room, not with a catalogue. The equipment follows.' },
            { title: 'Written down', body: 'The design, the cable schedule, the engravings and the handover notes — on paper, not in our heads.' },
            { title: 'Plain answers', body: 'What will work with what you have, what will not, and what it costs — before you agree to anything.' },
          ],
        },
      ],
    },
    {
      id: 'areas',
      label: 'Service areas page',
      description: 'The list of areas itself is in Settings → Service areas.',
      fields: [
        { id: 'areas.title', type: 'text', label: 'Title', default: 'Where we work', maxLength: 60, required: true },
        { id: 'areas.intro', type: 'longText', label: 'Introduction', default: 'These are the areas we work in most. Somewhere else? Ask anyway — we will say straight away whether we can help.', maxLength: 400 },
        { id: 'areas.image', type: 'image', label: 'Photo', default: null, aspect: '2:1, landscape', help: 'Without one, the bundled demonstration photograph is shown.' },
      ],
    },
    {
      id: 'contact',
      label: 'Contact page',
      description: 'Your phone number, email and address are in Settings → Business details.',
      fields: [
        { id: 'contact.intro', type: 'longText', label: 'Introduction', default: 'The quickest way to a visit is the request form. For anything else — a question about a system you have, drawings from your architect — call or email.', maxLength: 300 },
        { id: 'contact.hours', type: 'text', label: 'When you answer', default: '', maxLength: 80, help: 'Optional, e.g. “Monday to Friday, 8 am to 6 pm”. Leave empty to hide it.' },
      ],
    },
    {
      id: 'faq',
      label: 'Questions and answers',
      fields: [
        { id: 'faq.title', type: 'text', label: 'Title', default: 'Questions', maxLength: 60 },
        {
          id: 'faq.items',
          type: 'list',
          label: 'Questions',
          itemLabel: 'Question',
          maxItems: 8,
          fields: [
            { id: 'question', type: 'text', label: 'Question', default: '', maxLength: 120, required: true },
            { id: 'answer', type: 'longText', label: 'Answer', default: '', maxLength: 600 },
          ],
          default: [
            { question: 'Do we need to be building or renovating?', answer: 'No. Open walls make cabling easy, but most of what we install can go into a finished, lived-in home with wireless or hybrid equipment and very little mess. What will work in your house is checked at a visit.' },
            { question: 'Will it work with what we already have?', answer: 'Often, not always — and we will not guess. Smart speakers, thermostats, TVs and older systems are looked at during the visit, and the proposal says plainly what connects to what.' },
            { question: 'Can we still use switches on the wall?', answer: 'Yes. Every room keeps a keypad or a switch by the door. Nobody should need a phone to turn on a light.' },
            { question: 'Do you need our Wi-Fi password or any codes?', answer: 'No — never through this website, and not to quote. If equipment has to join your network during the installation, you enter the password yourself, or we arrange it with you on the day.' },
            { question: 'What if the internet goes down?', answer: 'We prefer equipment whose keypads keep working on their own; control from a phone or a voice assistant needs the internet. Each proposal says how the equipment in it behaves.' },
            { question: 'How much does it cost?', answer: 'It depends on the rooms, the systems and where the house is up to. Every proposal is written after a visit; the budget band you choose in the form helps us suggest what is realistic. Nothing on this website is a price.' },
            { question: 'Who looks after it afterwards?', answer: 'Ask us how support is arranged for the systems we install — it is set out in each proposal. New scenes, an extra room or a keypad changed later are ordinary work for us.' },
          ],
        },
      ],
    },
    {
      id: 'privacy',
      label: 'Privacy page',
      description: 'Check this text against how you actually handle requests before you publish.',
      fields: [
        {
          id: 'privacy.body',
          type: 'longText',
          label: 'Text',
          maxLength: 5000,
          default:
            'When you send a request through this website, we receive what you enter: your name, your email address and/or phone number, the area the house is in, your answers about it (the kind of home and where the work is up to, the rooms, the systems, what is there already in general terms, the timing and a budget band) and any notes. We use them only to reply to you, to arrange a visit if you want one, and to prepare a proposal.\n\nWe never ask for passwords, Wi-Fi or network names, access or alarm codes, details of a security system, when your home is empty, your full address or payment details — please do not put them in the notes.\n\nThe Scene Plan on the home page works only in your browser: the rooms you choose are not stored or sent anywhere unless you send them with a request.\n\nYour request is stored in this website’s own database, which only the owners of the business can open after signing in. It is never sold or used for advertising.\n\nThis website does not use advertising or tracking cookies, and the request form does not save what you type in your browser.\n\nWe keep requests for as long as we need them to reply, to prepare a proposal and to keep basic business records, then delete them. To see, correct or delete what we hold about you, contact us using the details on the Contact page.',
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      fields: [
        { id: 'footer.note', type: 'text', label: 'Short line', default: 'Smart homes, planned room by room.', maxLength: 80 },
        { id: 'footer.legal', type: 'text', label: 'Legal line', default: '', maxLength: 160, help: 'Optional, e.g. your company name and registration number. Leave empty to hide it.' },
        { id: 'footer.instagram', type: 'link', label: 'Instagram address', default: '', allow: ['https'], help: 'Optional: https://www.instagram.com/…' },
        { id: 'footer.ownerLink', type: 'toggle', label: 'Show “Owner sign-in” in the footer', default: true },
      ],
    },
    {
      id: 'seo',
      label: 'Search engines',
      fields: [
        { id: 'seo.description', type: 'longText', label: 'Home page description', default: 'Smart home installation: lighting control, heating control, motorised blinds and curtains, music and cinema rooms, Wi-Fi and wiring — planned room by room for homes being built, renovated or lived in.', maxLength: 300, help: 'What search results show under your name: one or two plain sentences.' },
      ],
    },
  ],
});

export default siteContent;
