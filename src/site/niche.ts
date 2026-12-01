// Roomtone's services and the questions the request form asks for each — what
// a smart home installer needs before it can suggest a visit and write a
// proposal (DESIGN.md, "The business"): what the work is, the house and the
// stage it is at (a house being built is cabled before the walls are boarded;
// a lived-in home usually takes wireless or hybrid equipment), which rooms,
// what is already there in general terms, the timing and a budget band.
// Never: passwords, Wi-Fi or network names, access or alarm codes, details of
// a security system, when the house is empty, a full address or payment
// details. The form says so where it matters.
// `service-business-engine setup` installs these in a new Supabase project;
// after that the owner changes them in the dashboard (Services, Request form)
// and this file is only used for the development preview and the demo.
// Option ids and question keys are permanent: change a label freely, never
// reuse an id for a different meaning. The `rooms` and `systems` option ids are
// the ones the Scene Plan opens the form with (src/site/scene-plan.ts).
import { defineServiceNiche } from '@profitstudio/service-business-engine';

const options = (...pairs: Array<[string, string]>) => pairs.map(([id, label]) => ({ id, label }));

export const niche = defineServiceNiche({
  id: 'smart-home',
  label: 'Smart Home Installation Company',
  contact: { mode: 'email_or_phone', preferred: ['email', 'phone'] },
  location: { area: 'required', postcode: 'hidden', address: 'hidden' },
  description: 'optional',
  questions: {
    systems: {
      kind: 'multiSelect',
      label: 'Which systems are you thinking about?',
      help: 'Choose any. One system is a perfectly good start.',
      required: true,
      options: options(
        ['lighting', 'Lighting and scenes'],
        ['heating', 'Heating and cooling'],
        ['shading', 'Blinds and curtains'],
        ['music', 'Music in several rooms'],
        ['cinema', 'A TV wall or a cinema room'],
        ['network', 'Wi-Fi and wiring'],
        ['entry', 'A video door entry'],
      ),
    },
    lighting_wants: {
      kind: 'multiSelect',
      label: 'What would you like the lighting to do?',
      required: true,
      options: options(
        ['scenes', 'Set a room with one button'],
        ['dimming', 'Dim smoothly, without flicker'],
        ['fewer-switches', 'Fewer switches on the walls'],
        ['lamps', 'Lamps and feature lights on their own circuit'],
        ['presence', 'Light the way as you walk through'],
        ['outside', 'Light the garden or the front'],
      ),
    },
    heating_type: {
      kind: 'multiSelect',
      label: 'How is the house heated or cooled?',
      help: 'Choose any. “Not sure” is fine — it is checked at a visit.',
      required: true,
      options: options(
        ['radiators', 'Radiators'],
        ['wet-ufh', 'Underfloor heating (water)'],
        ['electric-ufh', 'Electric underfloor heating'],
        ['heat-pump', 'A heat pump'],
        ['boiler', 'A gas or oil boiler'],
        ['air-con', 'Air conditioning'],
        ['unsure', 'Not sure'],
      ),
    },
    heating_wants: {
      kind: 'multiSelect',
      label: 'What would you like it to do?',
      options: options(
        ['zones', 'Each room at its own setting'],
        ['app', 'Change it from a phone'],
        ['with-blinds', 'Work with the blinds — shade on hot days'],
        ['one-place', 'Sit with the lights and music on one keypad'],
      ),
    },
    coverings: {
      kind: 'multiSelect',
      label: 'What kind of blinds or curtains?',
      help: 'Choose any — or “help us choose”.',
      required: true,
      options: options(
        ['roller', 'Roller blinds'],
        ['roman', 'Roman blinds'],
        ['curtains', 'Curtains on a track'],
        ['blackout', 'Blackout, for bedrooms or a cinema'],
        ['sheer', 'Sheers or voiles'],
        ['roof', 'Roof windows or a roof lantern'],
        ['help', 'Not sure — help us choose'],
      ),
    },
    window_count: {
      kind: 'select',
      label: 'Roughly how many windows or doors?',
      required: true,
      options: options(['1-3', 'One to three'], ['4-8', 'Four to eight'], ['9-15', 'Nine to fifteen'], ['16-plus', 'More than fifteen'], ['unsure', 'Not sure yet']),
    },
    covering_status: {
      kind: 'select',
      label: 'New blinds and curtains, or ones you have?',
      options: options(['new', 'New ones, with motors'], ['existing', 'Motors for some we have — if they can take one'], ['mixed', 'A mix'], ['unsure', 'Not sure']),
    },
    av_wants: {
      kind: 'multiSelect',
      label: 'What would you like?',
      required: true,
      options: options(
        ['multi-room', 'Music in several rooms'],
        ['outside', 'Music outside'],
        ['tv-wall', 'A TV wall — screen and sound, cables hidden'],
        ['cinema', 'A dedicated cinema room'],
        ['projector', 'A projector and screen in a living space'],
        ['tv-sound', 'Better sound for a TV we have'],
      ),
    },
    network_wants: {
      kind: 'multiSelect',
      label: 'What should the network sort out?',
      help: 'Please don’t send network names or passwords — they are never needed to reply.',
      required: true,
      options: options(
        ['coverage', 'Rooms or the garden without signal'],
        ['calls', 'Video calls that freeze or drop'],
        ['office', 'A home office that has to work'],
        ['wired', 'Wired points for TVs and desks'],
        ['outbuilding', 'An outbuilding or garden room'],
        ['cabinet', 'A tidy home for the equipment'],
      ),
    },
    care_need: {
      kind: 'multiSelect',
      label: 'What does the system need?',
      required: true,
      options: options(
        ['not-working', 'Something has stopped working'],
        ['changes', 'New scenes, or rooms added'],
        ['take-over', 'Looking after — the installer is no longer around'],
        ['old-kit', 'Old equipment to update or replace'],
        ['check', 'A check-up'],
      ),
    },
    system_name: {
      kind: 'text',
      label: 'Which system is it, if you know?',
      help: 'The name on the keypads or the app is enough. Please don’t send passwords, PINs or access codes.',
      maxLength: 80,
    },
    system_age: {
      kind: 'select',
      label: 'Roughly how old is it?',
      options: options(['under-5', 'Less than five years'], ['5-10', 'Five to ten years'], ['10-plus', 'More than ten years'], ['unsure', 'Not sure']),
    },
    property_type: {
      kind: 'select',
      label: 'What kind of home?',
      required: true,
      options: options(
        ['detached', 'A detached house'],
        ['semi', 'A semi-detached house'],
        ['terraced', 'A terraced or town house'],
        ['flat', 'A flat or apartment'],
        ['bungalow', 'A bungalow'],
        ['other', 'Something else — a barn, a mill, a houseboat…'],
      ),
    },
    property_age: {
      kind: 'select',
      label: 'Roughly how old is it?',
      help: 'Older walls, listed buildings and conservation areas change how cables can be run.',
      options: options(
        ['new', 'Being built now'],
        ['recent', 'Built in the last twenty years'],
        ['20th', 'Twentieth century'],
        ['period', 'Victorian, Edwardian or older'],
        ['listed', 'Listed, or in a conservation area'],
        ['unsure', 'Not sure'],
      ),
    },
    project_stage: {
      kind: 'select',
      label: 'Where is the house up to?',
      help: 'The stage decides how the work is done: cables go in before walls are boarded; a finished home usually takes wireless or hybrid equipment.',
      required: true,
      options: options(
        ['new-build', 'Being built — walls and ceilings still open'],
        ['renovation', 'Being renovated or extended'],
        ['planning', 'Plans drawn — building work starts later'],
        ['lived-in', 'Finished and lived in — no building work'],
        ['unsure', 'Not sure yet'],
      ),
    },
    team: {
      kind: 'multiSelect',
      label: 'Who else is working on it?',
      help: 'We work alongside them — the cable runs have to fit their plans.',
      options: options(['architect', 'An architect or designer'], ['builder', 'A builder or main contractor'], ['electrician', 'An electrician'], ['just-us', 'Just us']),
    },
    rooms: {
      kind: 'multiSelect',
      label: 'Which rooms?',
      help: 'Choose any. Starting with one or two rooms is common.',
      required: true,
      options: options(
        ['kitchen', 'Kitchen'],
        ['sitting-room', 'Sitting room'],
        ['dining', 'Dining room'],
        ['bedroom', 'Bedrooms'],
        ['bathroom', 'Bathrooms'],
        ['study', 'Study'],
        ['media-room', 'Media room or snug'],
        ['hall', 'Hall, stairs and landing'],
        ['garden', 'Garden and outside'],
        ['whole-house', 'The whole house'],
      ),
    },
    room_count: {
      kind: 'select',
      label: 'Roughly how many rooms in all?',
      options: options(['1-2', 'One or two'], ['3-5', 'Three to five'], ['6-10', 'Six to ten'], ['11-plus', 'More than ten'], ['unsure', 'Not sure yet']),
    },
    existing: {
      kind: 'multiSelect',
      label: 'What is there already?',
      help: 'In general terms — what we will look at on a visit. Please don’t send passwords, network names, or any access or alarm codes.',
      options: options(
        ['speakers', 'Smart speakers or a voice assistant'],
        ['thermostat', 'A smart thermostat'],
        ['bulbs', 'Smart bulbs or plugs'],
        ['mesh', 'A mesh Wi-Fi system'],
        ['keep-av', 'A TV or hi-fi we would like to keep'],
        ['older-system', 'An older installed system'],
        ['nothing', 'Nothing yet'],
      ),
    },
    timing: {
      kind: 'select',
      label: 'When would you like the work done?',
      required: true,
      options: options(
        ['soon', 'In the next three months'],
        ['3-6', 'Three to six months away'],
        ['6-plus', 'Six months or more'],
        ['build', 'When the build programme says — we will share the dates'],
        ['unsure', 'Not sure yet'],
      ),
    },
    budget_band: {
      kind: 'select',
      label: 'Roughly what budget do you have in mind?',
      help: 'For the equipment and its installation. It helps us suggest what is realistic; it is not a quotation.',
      required: true,
      options: options(
        ['under-5k', 'Under £5,000'],
        ['5-15k', '£5,000 to £15,000'],
        ['15-40k', '£15,000 to £40,000'],
        ['40-100k', '£40,000 to £100,000'],
        ['100k-plus', 'More than £100,000'],
        ['unsure', 'Not sure — we would like guidance'],
      ),
    },
  },
  services: [
    {
      slug: 'whole-home',
      name: 'A whole home, planned',
      summary: 'Lighting, heating, blinds, music and Wi-Fi designed together, room by room, with one keypad by each door — for a build, a renovation or a home you live in.',
      description:
        'We start with the way you use each room — where you cook, read, watch a film, work — and design the systems around it: which lights dim together, which blinds close, where the speakers go, what each keypad says. You get it on paper first: a room-by-room plan, the cable schedule for your electrician and the keypad engravings for you to approve.\n\nIn a house being built or renovated, cables go in while the walls are open. In a finished home, most of it can be wireless or hybrid, with little dust. Either way, it is checked at a visit before anything is proposed.\n\n- A room-by-room design and a written proposal\n- The cable schedule for your electrician, at first fix\n- Keypads engraved with your own scenes\n- Installation, programming and setting up\n- A handover: shown how it works, room by room',
      priceNote: 'A written proposal after a visit',
      questions: ['systems', 'property_type', 'property_age', 'project_stage', 'team', 'rooms', 'room_count', 'existing', 'timing', 'budget_band'],
    },
    {
      slug: 'lighting-control',
      name: 'Lighting and scenes',
      summary: 'Lights that dim together and set a room with one button — fewer switches on the walls, and lamps on their own circuits.',
      description:
        'Lighting control is usually where a smart home starts. Each room’s lights are grouped into scenes — cooking, dinner, a film, reading — so one press sets them all, at the levels you chose. Lamps and feature lights get their own circuits; the wall fills with a single keypad instead of a row of switches.\n\nIn a house being built, the lighting is wired back to a central place. In a finished home, wireless dimmers and modules usually fit the boxes and wiring already there — we check at a visit.\n\n- Scenes designed room by room\n- Smooth dimming, matched to your fittings\n- Keypads engraved with your scene names\n- Garden and outside lighting if wanted\n- Electrical work done to the regulations',
      priceNote: 'A written proposal after a visit',
      questions: ['lighting_wants', 'property_type', 'property_age', 'project_stage', 'team', 'rooms', 'existing', 'timing', 'budget_band'],
    },
    {
      slug: 'heating-control',
      name: 'Heating and cooling control',
      summary: 'Each room at its own setting, from a keypad, a thermostat or a phone — working with what heats the house now.',
      description:
        'Most homes heat every room the same way at the same time. Room-by-room control lets a bedroom stay cooler than a bathroom and a study warm up on its own. We work with what heats the house — radiators, underfloor heating, a boiler or a heat pump — and can tie it to the blinds and the lighting keypads.\n\nWhat your boiler, heat pump or underfloor system can connect to is checked at a visit before anything is proposed. Gas and boiler work is for a registered engineer; we work alongside yours.\n\n- Rooms or zones at their own settings\n- Thermostats and keypads that match the lighting\n- Control from a phone, if wanted\n- Blinds that shade on hot afternoons\n- Set up and explained at the handover',
      priceNote: 'A written proposal after a visit',
      questions: ['heating_type', 'heating_wants', 'property_type', 'property_age', 'project_stage', 'rooms', 'existing', 'timing', 'budget_band'],
    },
    {
      slug: 'blinds-curtains',
      name: 'Blinds and curtains',
      summary: 'Motorised blinds and curtains that open, close and stop where you want — on a keypad with the lights, or on their own.',
      description:
        'Motorised blinds and curtains are the system people use most after the lighting: a bedroom that goes dark with one press, a sitting room that closes as a film starts, roof windows you cannot reach. We specify the blinds or the tracks with their motors, hide the cables or fit battery motors, and put them on the same keypads as the lights.\n\nSome existing blinds and tracks can take a motor; many cannot. We tell you which after measuring.\n\n- Roller, Roman, curtains, blackout and sheers\n- Roof windows and lanterns\n- Wired or battery motors, depending on the room\n- On the lighting keypads, or their own\n- Measured, fitted and set up',
      priceNote: 'A written proposal after measuring',
      questions: ['coverings', 'window_count', 'covering_status', 'property_type', 'project_stage', 'rooms', 'timing', 'budget_band'],
    },
    {
      slug: 'music-cinema',
      name: 'Music and cinema',
      summary: 'Music in the rooms you choose, speakers in the ceiling, a TV wall without trailing cables, or a room built for films.',
      description:
        'Music in several rooms, each at its own volume or all playing together; speakers set into the ceiling or the walls so you hear them and barely see them; a TV wall with the screen, the sound and every cable hidden; or a dedicated cinema room — blackout, seating, a screen and sound designed for the space.\n\nWe work with equipment you want to keep where we can, and tell you plainly where we cannot.\n\n- Music in several rooms, and outside\n- In-ceiling and in-wall speakers\n- TV walls with hidden cables\n- Cinema rooms, designed and installed\n- Set up, calibrated and explained',
      priceNote: 'A written proposal after a visit',
      questions: ['av_wants', 'property_type', 'project_stage', 'rooms', 'existing', 'timing', 'budget_band'],
    },
    {
      slug: 'wifi-network',
      name: 'Wi-Fi and wiring',
      summary: 'A network that reaches every room and the garden: wired access points, cabled desks and TVs, and a tidy cabinet for the equipment.',
      description:
        'Everything else depends on the network. Thick walls, long houses and garden rooms defeat a single router; access points cabled into the ceilings do not. We survey where the signal needs to be, run cables to the access points, desks and TVs, and put the equipment in one tidy, ventilated cabinet.\n\nWe never need your network name or password to reply to a request — please don’t send them.\n\n- A survey of where signal is needed\n- Access points cabled in, inside and out\n- Wired points for desks, TVs and consoles\n- A tidy cabinet for the equipment\n- Every cable labelled and recorded',
      priceNote: 'A written proposal after a survey',
      questions: ['network_wants', 'property_type', 'property_age', 'project_stage', 'rooms', 'existing', 'timing', 'budget_band'],
    },
    {
      slug: 'system-care',
      name: 'An existing system, looked after',
      summary: 'Help with a system that is already in: something not working, scenes to change, rooms to add, or an installer who is no longer around.',
      description:
        'Installed systems outlive the companies that fitted them. We look at what is there, tell you plainly what we can support, and then fix, update or extend it — new scenes, an extra room, old equipment replaced.\n\nSome systems can be taken over; some are locked to their original installer and cannot. We say which after a visit, before any work is agreed. We never ask for passwords or codes through this website.\n\n- A visit to see what is installed\n- Faults found and fixed\n- New scenes, rooms or keypads\n- Old equipment updated or replaced\n- A written note of what was done',
      priceNote: 'A visit first; work agreed in writing',
      questions: ['care_need', 'system_name', 'system_age', 'property_type', 'rooms', 'timing'],
    },
  ],
});

export default niche;
