/* =========================================================================
   SLIDES. This is the only file you need to edit for content.
   Reorder by moving objects. Hide one with  hidden: true.

   Every slide has:
     type      one of the templates below
     section   right side of the header line, and groups slides in Cmd+K
     label     left side of the header line, e.g. 'Problem space'
     sublabel  optional, shown after the label, e.g. 'The challenge'
     title     short name, used in Cmd+K, the presenter window and the tab title
     notes     your speaker notes (presenter window P, or overlay N)
     minutes   optional time budget, the presenter window tracks it against the clock
     chrome    false hides the header line (title, case, video and closing hide it by default)
     blob      true or false for the blue gradient (on by default for title and case)

   Templates and their fields:
     title      name, subtitle, tags [], facts [{ label, value }], logo (image path), logoAlt
     case       project, logo (replaces the project name), heading, subtitle, tags [], facts [{ label, value }]
     statement  text, attribution
     split      heading, body, then one of: media, a list of media (gallery), details [{ label, value, href }]; flip
     video      media (full bleed, plays only while the slide is showing)
     prototype  heading, url, fallback (video), publicUrl (for the PDF), caption,
                fallbackFirst, device: 'phone', aspect: '16/10', designWidth: 1440
     compare    heading, intro (under the heading), before, after ({ src, label }), mode: 'slider' | 'side', start: 50, caption
     process    heading, intro, steps [{ marker, label, place, years, role, text }], highlight (step number). place, years and role show as icon rows
     metrics    heading, items [{ label, value }], statement { label, text }, footnote
     grid       heading, items [{ title, meta, img or media, href }], columns,
                aspect: '4/3' keeps tiles that shape, layout: 'rows' puts each clip beside its text,
               layout: 'clips' fits full 4:3 clips by height, meta: false hides the descriptions
     closing    heading, sub, contact [{ label, value, href }]

   Text: wrap words in **double asterisks** to make them bold.
   body can be a string or an array of paragraphs.

   media = { src, poster, alt, caption, device: 'phone', fit: 'contain', aspect: '4/5' }
     Videos: put the file in assets/video. The poster defaults to the same name
     with .jpg, which is what scripts/compress.mjs makes.
     A missing file shows a "TODO: add ..." box, so you can see what is left.

   Any text containing TODO is highlighted on the slide. Cmd+K, then "todo",
   lists every slide that still has one.
   ========================================================================= */

window.SLIDES = [

  /* ---------------------------------------------------------------- Intro */
  {
    /* Layout from Figma Slides, slide 1 */
    type: 'title',
    section: 'Intro',
    title: 'Angelo Wellens for Superhuman',
    logo: 'assets/img/superhuman-logo.svg',
    logoAlt: 'Superhuman',
    name: 'Angelo Wellens',
    /* Removed for now, from a comment. To bring it back, uncomment:
    subtitle: 'Product designer with 12+ years across agencies, my own studio and a startup I designed from zero to acquisition.', */
    tags: ['Founding designer', 'Studio founder', 'Design systems', 'Builds with code'],
    facts: [
      { label: 'Experience', value: '12+ years' },
      { label: 'Most recently', value: 'Lead / Founder Designer, Atlas Metrics' },
      { label: 'Based in', value: 'Porto' }
    ],
    hint: { keys: ['\u2318', 'K'], text: 'to jump anywhere' }, /* from a comment: shows the deck has a command palette, like Superhuman */
    minutes: 1,
    notes: 'TODO: Say hello and thank them for the time.\nHow the 30 minutes will go: a bit about me, three projects, how I think, then questions.'
  },
  {
    type: 'split',
    section: 'Intro',
    label: 'About me',
    title: 'A bit about me',
    heading: 'A bit about me',
    body: [
      'I am from Belgium. I have lived in London, Sydney, Amsterdam, Hamburg and Berlin, and now Porto.',
      'We moved here with my family almost three years ago. The Berlin winters made it an easy decision.',
      'Outside work I surf, and I have my own beer company.'
    ],
    media: [
      { src: 'assets/img/about-sydney.jpg', alt: 'Sydney Harbour Bridge seen from the Circular Quay train platform', focus: 'center 45%' },
      { src: 'assets/video/about-bike.mp4', alt: 'Angelo\'s kid riding a bike on the seafront at sunset', focus: 'center 60%' },
      { src: 'assets/img/about-surf.jpg', alt: 'Angelo on the beach with a surfboard', focus: 'center 60%' },
      { src: 'assets/video/about-family.mp4', alt: 'Angelo with family at a summer festival', focus: 'center 30%' },
      { src: 'assets/img/about-beer.jpg', alt: 'Number 5, Angelo\'s Belgian golden tripel: a glass and a bottle', focus: 'center 50%' },
      { src: 'assets/video/about-fog-ship.mp4', alt: 'A cruise ship that looks like it floats above the sea fog' }
    ],
    minutes: 1.5,
    notes: 'Keep it warm and short.\nTODO: the floating ship in the fog, where you took it. It usually gets a reaction.'
  },
  {
    type: 'process',
    section: 'Intro',
    label: 'About me',
    sublabel: 'The design work',
    title: 'The design work',
    heading: 'The design work',
    intro: '12+ years in design. Agencies first, then my own studio, then a startup I designed from zero to acquisition.',
    steps: [
      { marker: 'Agencies', label: 'R/GA, AKQA, BBH, Saatchi\u00a0&\u00a0Saatchi, ...', place: 'London', years: '6 years', role: 'Art Director, Motion Designer',
        text: 'Art direction, interactive campaigns, motion design and 3D, later mobile experiences. For brands like Chanel, Beats by Dr. Dre, SEAT, Jägermeister, Pepsi and Red Bull.' },
      { marker: 'Own studio', label: 'MadMad Digital', place: 'Sydney, Amsterdam, Hamburg', years: '5.5 years', role: 'UI / UX, Mobile Product Designer',
        text: 'I left the world of advertising to start my own studio. Mostly B2C: early startups making their first mobile app, in healthcare, mobility and crypto.' },
      { marker: 'Startup', label: 'Atlas Metrics (Novata)', place: 'Berlin, then Porto', years: '5 years', role: 'Lead Product Designer',
        text: 'B2B ESG data platform, acquired by Novata in 2026. I joined as the founding designer because I wanted to be invested in one product, not deliver and move on.' }
    ],
    minutes: 1.5,
    notes: 'TODO: The thread through all of it, in one sentence.'
  },

  /* ---------------------------------------------------------- How I work */
  {
    hidden: true, /* removed from the deck, from a comment. Delete this line to bring it back */
    type: 'process',
    section: 'How I work',
    label: 'How I work',
    sublabel: 'Process',
    title: 'My process',
    heading: 'How a project usually goes',
    steps: [
      { label: 'Problem', text: 'TODO: how you find and frame the problem. Who you talk to first.' },
      { label: 'Insight', text: 'TODO: how you get from research and data to one clear insight.' },
      { label: 'Options', text: 'TODO: how wide you go, and how rough the options are.' },
      { label: 'Decision', text: 'TODO: how we decide as a team, and who is in the room.' },
      { label: 'Outcome', text: 'TODO: what shipped and how you measure it after.' }
    ],
    minutes: 2,
    notes: 'TODO: Give one real example for each step, from the case studies coming up.'
  },

  /* ---------------------------------------------------------------- Parco */
  /* Text and assets from angelowellens.eu/parco.html. Follows the five steps: problem, insight, options, decision, outcome. Motion gets one slide (the grid). */
  {
    type: 'case',
    section: 'Parco',
    title: 'Parco',
    project: 'Parco',
    logo: 'assets/img/parco-logo.png',
    logoAlt: 'Parco app icon',
    blob: false, /* no animated gradient here, from a comment */
    heading: 'Parking without the meter',
    subtitle: 'A pay-per-minute parking app for hundreds of cities in Germany and Austria. Made for drivers who are short on time and a little stressed.',
    tags: ['Mobile', 'iOS and Android', 'B2C', 'Mobility'],
    facts: [
      { label: 'Role', value: 'Lead / Founder Designer' },
      { label: 'What I designed', value: 'Brand, website, design system, app' },
      { label: 'Outcome', value: 'Acquired by Swarco AG, 2024' }
    ],
    minutes: 0.5,
    notes: 'Cashless, ticket-free parking. You pay per minute, not per ticket.\nI designed the brand, the marketing site, a custom mobile design system and the iOS and Android app.\nStructure: insight (with the problem), options, decision, outcome. Motion gets one slide, under decision.'
  },
  {
    type: 'statement',
    section: 'Parco',
    label: 'Insight',
    sublabel: 'What drivers need',
    title: 'Parco: the insight',
    text: 'Meters, signs and zone rules were made for enforcement. Drivers only want three answers: can I park here, what will it cost, and when does my time run out?',
    minutes: 1,
    notes: 'Problem: fragmented city rules and pricing. High cognitive load at the moment of use. People worry about time limits, fines and paying too much.\nPortfolio wording: most parking systems optimise for enforcement, not for understanding. That means meters, signs and zones, not a dig at other apps.\nEdge cases we designed for: unclear zones, overstay anxiety, payment trust.\nEvery screen after this answers one of the three questions. The dial answers the last two at once.\nKey features: start and stop sessions, per-minute billing, Apple Pay, Google Pay, PayPal, SEPA, availability, reminders, navigation.'
  },
  {
    type: 'grid',
    section: 'Parco',
    label: 'Decision',
    sublabel: 'Motion across the app',
    title: 'Parco: small animations',
    heading: 'Small animations, each with one job',
    /* 3 x 2, full 4:3 clips with the title under each. The descriptions are in the notes.
       meta: true shows them again (clips get shorter). For clips beside the text: columns: 2, layout: 'rows' */
    columns: 3,
    layout: 'clips',
    meta: false,
    items: [
      { title: 'Sign up', meta: 'Labels move up as you type, so you always know which field you are in.', media: { src: 'assets/video/parco-signin.mp4', alt: 'Sign up form with labels that move up' } },
      { title: 'Asking for permission', meta: 'Before the phone asks, a short animation shows what location and reminders are for.', media: { src: 'assets/video/parco-geo.mp4', alt: 'A parking pin turning into a reminder card' } },
      { title: 'Where am I', meta: 'The map opens out of a circle around your car, so you see your position first.', media: { src: 'assets/video/parco-drag.mp4', alt: 'Map zooming out of a circle around the car' } },
      { title: 'Prices on the map', meta: 'After a search, old markers clear and prices drop in, so you can compare streets at a glance.', media: { src: 'assets/video/parco-search.mp4', alt: 'Parking prices appearing on the map' } },
      { title: 'Picking a spot', meta: 'The selected marker lifts above the map and stays tied to its place.', media: { src: 'assets/video/parco-select.mp4', alt: 'Selected parking marker lifting above the map' } },
      { title: 'Starting a session', meta: 'The car pulls into the bay and the dial draws around it, so the parked car and the time left read as one thing.', media: { src: 'assets/video/parco-car.mp4', alt: 'Car parking in a bay, then a timer dial appears' } }
    ],
    minutes: 2,
    notes: 'In the order a new user meets them: sign up, permissions, map, search, pick, park.\nSign up: labels move up as you type, so you always know which field you are in.\nPermission: before the phone asks, a short animation shows what location and reminders are for.\nWhere am I: the map opens out of a circle around your car, so you see your position first.\nPrices: after a search, old markers clear and prices drop in, so you can compare streets at a glance.\nPicking a spot: the selected marker lifts above the map and stays tied to its place.\nStarting a session: the car pulls into the bay and the dial draws around it, so the parked car and the time left read as one thing.\nPermissions: the onboarding shows the pin for finding parking and the reminder card before the system prompt, because a prompt with no context is easy to dismiss.\nTODO: check the captions for "Picking a spot" and "Where am I" say what the animation really does.'
  },
  {
    type: 'statement',
    section: 'Parco',
    label: 'Decision',
    sublabel: 'What I learned',
    title: 'Parco: what I learned',
    text: 'The simplest interaction was not the one people wanted to use. That was worth finding out before we built it.',
    minutes: 0.5,
    notes: 'Pause here.'
  },
  {
    type: 'split',
    section: 'Parco',
    label: 'Options',
    sublabel: 'Unexpected interview outcome',
    title: 'Parco: one button or a dial',
    heading: 'One button or a dial',
    body: [
      'We tested both with 20 potential customers and our main stakeholders. Every one of them chose the dial.',
      'Left, one button: start when you arrive, stop when you leave. Right, the dial: set an expected duration and see the price before you pay.'
    ],
    media: { src: 'assets/img/parco-start-screens.jpg', alt: 'The two start screens side by side: a single Start button, and a dial that sets the duration with the total price below', fit: 'contain', bg: '#fff' },
    minutes: 1,
    notes: 'Billing was already per minute, so a duration felt unnecessary. Start when you arrive, stop when you leave. I expected it to test well.\nThree reasons people chose the dial:\n1. Estimating how long you park is the habit people already have. Every meter works that way.\n2. They wanted to see the cost before committing.\n3. They enjoyed it. The dial was the part of the prototype people kept playing with.'
  },
  {
    type: 'prototype',
    section: 'Parco',
    label: 'Options',
    sublabel: 'The two flows',
    title: 'Parco: the two flows',
    heading: 'The two flows',
    full: true,
    chrome: false,
    url: 'proto/parco-versions/index.html',
    fallback: { src: 'assets/img/parco-dial.jpg', alt: 'The dial flow: set time, stop or extend, pay' },
    minutes: 1,
    notes: 'Full screen, from a comment. Toggle at the top right: One button, then Dial. The right arrow steps from One button to Dial first, the next right arrow moves on; coming back lands on Dial. 1 and 2 switch too. Page Down skips straight on.\nOne button: start, stop, pay. Charged on actual duration, no estimate.\nDial: set time, stop or extend, pay. A countdown to a known end time, and extensions stack on what is left.\nPage Down moves on to the next slide.'
  },
  {
    type: 'split',
    section: 'Parco',
    label: 'Decision',
    sublabel: 'What we shipped',
    title: 'Parco: we shipped the dial',
    heading: 'We shipped the dial',
    body: [
      'Per-minute billing runs behind the dial. What we shipped:',
      '- Start and stop parking sessions',
      '- Per-minute billing: you only pay for the time you park',
      '- Cashless payments: Apple Pay, Google Pay, PayPal and SEPA',
      '- Parking availability, and how busy a street is',
      '- Coverage across cities in Germany and Austria',
      '- Reminders before your time runs out'
    ],
    media: { src: 'assets/img/parco-phones.jpg', alt: 'Three Parco screens fanned out: an active session with time running out, setting the duration on the dial, and a parking spot on the map' },
    minutes: 1,
    notes: 'You set an expected duration and see the price up front. The app reminds you before it runs out, and adding time is one tap.\nPeople got the control they asked for, without the overpayment they were used to from meters.\nScreens: an active session with time nearly up, setting the duration on the dial, a spot on the map with availability.'
  },
  {
    type: 'metrics',
    section: 'Parco',
    label: 'Outcome',
    sublabel: 'One month after launch',
    title: 'Parco: outcome',
    heading: 'I designed Parco to feel friendly, not corporate.\nIt held a 4.8 rating through its first month.',
    items: [
      { label: 'Downloads', value: '15K' },
      { label: 'Active users', value: '2.3K' },
      { label: 'German App Store, Navigation', value: 'Top 20' },
      { label: 'App Store rating', value: '4.8' }
    ],
    statement: { label: 'Acquired', text: 'Parco was acquired by Swarco AG in 2024.' },
    footnote: 'All numbers from the first month after launch.',
    minutes: 1,
    notes: 'Most parking apps in Germany looked like corporate utilities. The friendly, slightly playful tone was a deliberate choice.'
  },

  /* ----------------------------------------------------------- Terra Nova */
  /* The design system as its own case study, before Atlas (from a comment). */
  {
    type: 'case',
    section: 'Terra Nova',
    title: 'Terra Nova',
    project: 'Terra Nova',
    logo: 'assets/img/atlas-logo.svg',
    logoAlt: 'Atlas Metrics',
    blob: false,
    heading: 'One system for a data-heavy product',
    subtitle: 'Terra Nova is the design system behind Atlas Metrics. Tables, charts and dashboards come from the same parts as the rest of the app, so a new screen is mostly assembly.',
    tags: ['Design system', 'Figma', 'Web app', 'B2B'],
    facts: [
      { label: 'Role', value: 'Lead Product Designer' },
      { label: 'What I did', value: 'Tokens, components, Figma library' },
      { label: 'Size', value: '187 components' }
    ],
    minutes: 0.5,
    notes: 'A short case before Atlas. Three slides: the system, the live components, and screens we built with it.\nThe Atlas prototype after this is built from the same parts.'
  },
  {
    type: 'split',
    section: 'Terra Nova',
    label: 'Design system',
    sublabel: 'Terra Nova',
    title: 'Terra Nova: the design system',
    heading: 'Terra Nova, our design system',
    body: [
      'Everything in Atlas is built from one design system in Figma: 187 components, with variants, dropdown states and toggles, so a new screen is mostly assembly.',
      'Tokens for colour, text styles, radius and spacing. Most of Atlas is data, so tables, charts and dashboards are part of the system, not one-offs.'
    ],
    live: { url: 'proto/terra-nova/index.html?part=top', width: 890, height: 1224, title: 'Terra Nova: colour and type styles, and Terra Nova in Figma' },
    aside: { src: 'assets/img/atlas-cell-props.png', alt: 'Figma properties of the table Cell component: state, type, size, padding and 18 toggles' },
    minutes: 1,
    notes: 'Both tiles are live. Point at the colours and type, then the Figma variables: spacing, radius, product and marketing colours.\nThe panel on the right is one component, the table cell: state, type, size, padding, and toggles for buttons, tags, status, progress, avatars, units and more. One cell covers almost every table in the product.\nNext slide is the live components page, then what we built with them.'
  },
  {
    type: 'prototype',
    section: 'Terra Nova',
    label: 'Design system',
    sublabel: 'Terra Nova components',
    title: 'Terra Nova: components, live',
    heading: 'Terra Nova components',
    full: true,
    url: 'proto/terra-nova/index.html?part=rest',
    fallback: { src: 'assets/img/atlas-ds-page.jpg', alt: 'Terra Nova components: colours, type, Figma variables, bulk actions, icons' },
    minutes: 1.5,
    notes: 'Live page, full screen. Scroll down through the tiles: bulk actions, icons, side navigation, table, select, card. They are live, so click around.\nHold Option and drag to draw.\nPage Down or the arrow keys move on to the next slide.'
  },
  {
    type: 'prototype',
    section: 'Terra Nova',
    label: 'Design system',
    sublabel: 'In use',
    title: 'Terra Nova: what we built with it',
    heading: 'What we built with it',
    full: true,
    url: 'proto/atlas-built/index.html',
    fallback: { src: 'assets/img/atlas-built.jpg', alt: 'Screens built with Terra Nova: a reduction target, a companies table, emissions over time and benchmarking' },
    minutes: 1,
    notes: 'Full page, scroll down. A reduction target with its chart, the companies table, emissions over time and benchmarking.\nSame tokens and the same table, select and tab components as the page before.\nPage Down or the arrow keys move on to the next slide.'
  },

  {
    type: 'statement',
    section: 'Terra Nova',
    label: 'Design system',
    sublabel: 'A visual language of trust',
    title: 'Terra Nova: a visual language of trust',
    text: 'A visual language of trust.',
    minutes: 0.25,
    notes: 'Trust and precision, critical for a compliance-adjacent product.'
  },
  {
    type: 'video',
    section: 'Terra Nova',
    label: 'Design system',
    sublabel: 'A visual language of trust',
    title: 'Terra Nova: the trust video',
    light: true, /* white video: dark header line and heading */
    media: { src: 'assets/video/atlas-trust.mp4', alt: 'Atlas screens built with Terra Nova' },
    minutes: 0.5,
    notes: 'From the portfolio: trust and precision, critical for a compliance-adjacent product.\nCustomers hand us data their auditors will check. The interface has to look as reliable as the numbers are.'
  },
  {
    type: 'metrics',
    section: 'Terra Nova',
    label: 'Outcome',
    sublabel: 'What the system held up',
    title: 'Terra Nova: results',
    heading: 'TODO: A product that kept growing and still felt like one product, one people could trust.', /* from a comment: the user wants to look at this title again */
    compact: true,
    items: [
      { label: 'From', value: 'Zero users\nNo platform\nRough concepts' },
      { label: 'To', value: 'Mature platform\n15+ countries\n3,000+ businesses' },
      { label: 'Outcome', value: 'Acquired by Novata, 2026' }
    ],
    minutes: 0.5,
    notes: 'From the portfolio: the challenge was never any single feature. It was keeping coherence, quality and user trust across a product that kept expanding in every direction.\nThe design system is what made that possible: every new chapter came from the same 187 components, so it looked and behaved like the rest.\nThe acquisition is a company outcome, not mine. The system is the part I own.'
  },

  /* -------------------------------------------------------- Atlas Metrics */
  /* Same five steps as Parco. Two parts: inside the app, then outside it.
     Source: angelowellens.eu, Atlas part one (inside) and part two (outside). */
  {
    type: 'case',
    section: 'Atlas Metrics',
    title: 'Atlas Metrics: scaling past the consulting team',
    project: 'Atlas Metrics',
    logo: 'assets/img/atlas-logo.svg',
    logoAlt: 'Atlas Metrics',
    blob: false,
    heading: 'Scaling past the consulting team',
    subtitle: 'An ESG data platform for banks, funds and businesses. Our consultants did by hand whatever the app did not do yet. It worked, but it did not scale.',
    tags: ['Web app', 'B2B', 'SaaS', 'ESG'],
    facts: [
      { label: 'Role', value: 'Lead Product Designer' },
      { label: 'What I did', value: 'Research, service design, UI' },
      { label: 'Outcome', value: 'Acquired by Novata, 2026' }
    ],
    minutes: 0.5,
    notes: 'Atlas helps banks, funds and businesses collect, analyse and report ESG data for CSRD, SFDR and the GHG Protocol.\nIt grew to hundreds of organisations. The gap between what the product did and what customers needed was filled by an in-house ESG consulting team: workshops, account setup, questions, and anything the app did not do yet.\nEvery new customer meant more consultant hours.'
  },
  {
    type: 'statement',
    section: 'Atlas Metrics',
    label: 'Problem',
    sublabel: 'What we assumed',
    title: 'Atlas: the problem',
    text: 'Our consultants were working overtime and the same support questions kept coming. Everyone assumed the app was confusing, so people called us instead.',
    minutes: 0.5,
    notes: 'There was also a backlog of features customers wanted on top of it.\nThe internal explanation was bad UX. That was the brief I was given.'
  },
  {
    type: 'stage',
    section: 'Atlas Metrics',
    label: 'Insight',
    sublabel: 'What the research showed',
    title: 'Atlas: the service blueprint',
    heading: 'Only one phase happened in the product',
    body: [
      'We ran user interviews and I mapped the whole customer journey as a service blueprint, from the signed contract to the next reporting year. Every step marked as in the platform or manual.',
      'Only data collection happened in Atlas. Onboarding, workshops, account setup and the final reports ran on spreadsheets, decks, email and calls.'
    ],
    caption: 'The red box is the only phase inside the product.',
    stage: { shot: { src: 'assets/img/atlas-blueprint.jpg', alt: 'Service blueprint of the whole customer journey', x: 3, y: 12, w: 104 } },
    minutes: 1.5,
    notes: 'Phases: preparation, onboarding, data collection, reporting, off season, new reporting year.'
  },
  {
    type: 'stage',
    section: 'Atlas Metrics',
    label: 'Insight',
    sublabel: 'What the research showed',
    title: 'Atlas: pain points',
    heading: 'Most of the pain sat outside the app',
    body: [
      'The app had real problems. They just were not the whole bill. Most pain points sat in the manual columns, where no interface change would reach:',
      '- Information collected from customers by hand, then typed into Atlas again',
      '- A fully human onboarding that did not scale',
      '- Delays between a signed contract and access',
      '- Miscommunication between sales and customer success',
      '- Expectations set in sales that the product then had to meet'
    ],
    caption: 'Pain points, sorted into process and product issues.',
    stage: { shot: { src: 'assets/img/atlas-pain-points.jpg', alt: 'Pain points, sorted into process-related and product-related issues', x: 6, y: 9, w: 125 },
      cards: [
        { src: 'assets/img/st-pain-1.png', alt: 'Unclear onboarding steps: knowledge gaps, engagement gaps', x: 8, y: 12, w: 42, r: -1.2, pad: false, bg: '#fff' },
        { src: 'assets/img/st-pain-2.png', alt: 'Offline vs online disconnect: manual re-entry consulting, stop and go workflow', x: 50, y: 34, w: 42, r: 1, pad: false, bg: '#fff' },
        { src: 'assets/img/st-pain-3.png', alt: 'Support issues: text heavy help center, outdated AI bot', x: 14, y: 60, w: 42, r: -0.6, pad: false, bg: '#fff' }
      ] },
    minutes: 1,
    notes: 'This is where the brief changed. Fixing the UI alone would leave most of these untouched.'
  },
  {
    type: 'statement',
    section: 'Atlas Metrics',
    label: 'Insight',
    sublabel: 'Reframing the brief',
    title: 'Atlas: the insight',
    text: 'So the work split in two. Fix what was broken inside the app, and move in the work that had never been in it.',
    minutes: 0.5,
    notes: 'Principles I set to design against:\n1. A guided, continuous journey from onboarding to submission, not disconnected modules.\n2. Self-sufficiency: common questions answered inside the platform.\n3. Align offline and online: absorb workshops and documents instead of pretending they do not exist.'
  },

  {
    hidden: true, /* replaced by the new-style version below, from a comment */
    type: 'split',
    section: 'Atlas Metrics',
    label: 'Problem',
    sublabel: 'Inside the app',
    title: 'Atlas: the old task list',
    heading: 'The task list left people asking',
    body: [
      'Data collection starts at the Tasks list, and that is where it first broke down. Every row was accurate, and none of it answered what users came with:',
      '- Is this for my reports or my network\'s?',
      '- Which ones are mine?',
      '- Who asked for it, and by when?',
      '- What does a status like New data or Awaiting data want me to do?',
      'Almost every question was about people, so I mapped the path role by role: collectors enter the data, reviewers validate it, managers consolidate it, admins sign off.'
    ],
    media: { src: 'assets/img/atlas-tasks-audit.jpg', focus: 'right center', alt: 'The old Tasks list, annotated with the questions it left users asking', caption: 'The old Tasks list, annotated.' },
    minutes: 1,
    notes: 'The role journey showed steps the product did not support yet: seeing what is left, setting due dates, sending reminders.\nWhat data collection had to do: tasks in sequence, a due date on every task, and finishing a task should feel like progress.'
  },  {
    type: 'stage',
    section: 'Atlas Metrics',
    label: 'Problem',
    sublabel: 'Inside the app',
    title: 'Atlas: the old task list',
    heading: 'The task list left people asking',
    body: [
      'Data collection starts at the Tasks list, and that is where it first broke down. Every row was accurate, and none of it answered what users came with.',
      'Almost every question was about people, so I mapped the path role by role: collectors enter the data, reviewers validate it, managers consolidate it, admins sign off.'
    ],
    caption: 'The old Tasks list, annotated.',
    stage: { full: 'assets/img/atlas-tasks-audit.jpg',
            shot: { src: 'assets/img/atlas-tasks-wip.jpg', alt: 'The old Tasks list, with problem areas boxed in red', x: 7, y: 8, w: 118 },
      cards: [
        { src: 'assets/img/atlas-note-1.png', alt: 'are these for my reports or for my network reports?', x: 47, y: 7, w: 46, r: -1.5 },
        { src: 'assets/img/atlas-note-5.png', alt: 'what does new data mean as a task status? what am I expected to do? where? when?', x: 40, y: 42, w: 50, r: 1.2 },
        { src: 'assets/img/atlas-note-2.png', alt: 'which are the tasks I need to complete? for who? who requested it? for when?', x: 5, y: 66, w: 46, r: -0.8 }
      ]
    },
    minutes: 1,
    notes: 'The other notes from that audit: which tasks am I expecting to be completed, from who, for when? How can I focus on the tasks that apply to me? In what context does missing data or awaiting data need me to act?\nThe role journey showed steps the product did not support yet: seeing what is left, setting due dates, sending reminders.'
  },
  {
    type: 'stage',
    section: 'Atlas Metrics',
    label: 'Problem',
    sublabel: 'What I got wrong',
    title: 'Atlas: progress measured the wrong thing',
    hidden: true, /* removed from a comment. Delete this line to bring it back */
    heading: 'Progress measured the wrong thing',
    body: [
      'I designed the data model around data sources: the individual data points clients collect, which feed into metrics and framework disclosures. Progress counted the input, how much data was left to collect. It made sense, and it was easy for us to track.',
      'Clients worked the other way round, from the disclosures back to the data. Every framework has its own legal wording, and that wording is what ESG analysts care about. A progress bar on the input side did not tell them how to get a disclosure to 100%.',
      'Most support tickets were some version of \u201cit says I am 80% done, but what do I do next?\u201d I was too close to the model to see that it only made sense from the inside.'
    ],
    stage: { shot: { src: 'assets/img/atlas-home-before.jpg', alt: 'The old dashboard', x: 6, y: 9, w: 130 },
      cards: [
        { src: 'assets/img/st-home-gauge.png', alt: 'Reporting summary: 57% completed, with no next step', x: 30, y: 22, w: 52, r: -1, pad: false, bg: '#fff' }
      ] },
    minutes: 1.5,
    notes: 'This is the answer to: something you shipped that did not perform as expected.\nData points and metrics often looked almost the same; the difference was mostly language. Clients newer to ESG were the most confused.\nThe fix was not small: a dashboard per framework that lays out the steps in order, a What\'s next home that tells each user which tasks are waiting on them, and a report builder for features that had been missing.\nThe company was split. Some wanted to kill the data sources, others the disclosures. Neither would have worked on its own. It took a long time to get right.'
  },  {
    type: 'compare',
    mode: 'side',
    section: 'Atlas Metrics',
    label: 'Problem',
    sublabel: 'Two ways into the same data',
    title: 'Atlas: data sources vs disclosures',
    heading: 'Data sources view vs disclosures view',
    intro: 'The same data, two ways in. We built around the left. Analysts thought in the right.',
    before: { src: 'assets/img/atlas-view-datasources.jpg', focus: 'center top', label: 'Data sources: the data points to collect, with who collects and who reviews', alt: 'Data sources view: a list of data points grouped by theme, with collector, reviewer and status' },
    after: { src: 'assets/img/atlas-view-disclosures.jpg', focus: 'center top', label: 'Disclosures: the legal wording per framework, and what is still pending', alt: 'Disclosures view: CSRD E1 climate change disclosures with their legal wording and progress per disclosure' },
    minutes: 0.75,
    notes: 'Left is how we modelled it: every data point, who collects it, who reviews it, its status. Right is how ESG analysts work: per framework, per disclosure, in the legal wording, and how far each one is.\nA data point can feed several disclosures, so 80% of data collected did not tell anyone which disclosure was done.\nThe right one is the disclosures V2 design from Figma.'
  },


  {
    type: 'stage',
    section: 'Atlas Metrics',
    label: 'Problem',
    sublabel: 'Inside the app',
    title: 'Atlas: the old navigation',
    hidden: true, /* removed from a comment. Delete this line to bring it back */
    heading: 'The menu grew with every feature',
    body: [
      'Part of what made the app feel confusing was the menu itself. Every new feature landed in the main navigation: CSRD, EU Taxonomy, GRI, Invest Europe, KfW and SFDR each as their own item, with action items lost in the scroll.',
      'The reporting year sat in a top bar styled like the navigation, took 73px and worked differently in each module. Switching organisation meant leaving the screen you were on.'
    ],
    caption: 'The old navigation, annotated.',
    stage: { full: 'assets/img/atlas-nav-problems.jpg', shot: { src: 'assets/img/st-nav-shot.jpg', alt: 'The old navigation, with problem areas marked', x: 40, y: 6, w: 64 },
      cards: [
        { src: 'assets/img/st-nav-1.png', alt: 'Top bar shares UI styling as navigation, 73px of real estate, inconsistent usage across modules', x: 5, y: 3, w: 31, r: -1, bg: '#242424' },
        { src: 'assets/img/st-nav-2.png', alt: 'Switching orgs requires users to go to another screen', x: 8, y: 28, w: 31, r: 0.8, bg: '#242424' },
        { src: 'assets/img/st-nav-3.png', alt: 'More product features are coming into the main navigation, and the structure does not scale', x: 4, y: 47, w: 31, r: -0.6, bg: '#242424' },
        { src: 'assets/img/st-nav-4.png', alt: 'Cross module action items are lost in scrolling', x: 9, y: 78, w: 31, r: 1.1, bg: '#242424' }
      ] },
    minutes: 1,
    notes: 'Let the annotations do the work. Point at the year bar and the length of the list.'
  },
  {
    type: 'prototype',
    section: 'Atlas Metrics',
    label: 'Prototype',
    sublabel: 'V1 to V2',
    title: 'Atlas: data collection prototype, V1 and V2',
    heading: 'Data collection prototype, V1 and V2',
    full: true,
    chrome: false,
    url: 'proto/atlas-dv/index.html?v=4',
    fallback: { src: 'assets/img/atlas-proto-full.jpg', alt: 'The data collection prototype in a browser window, with a V1 and V2 switch' },
    minutes: 2,
    notes: 'Live prototype, full screen. Switch top right between V1, V1.5 and V2. Hold Option and drag to draw on it.\nSet it up: once a task was open, data went in one datapoint at a time. Open a modal, fill in a field, submit, close, find the next one. A task that was really a hundred small answers became a hundred trips. V2 opens the whole task once, with guidance next to each question.\nV1, the product in 2022: every datapoint is its own row. Click a metric to open the panel, try Assign and the Activity tab.\nV1.5, grouped tasks: the step we lived with on the way to V2. Tasks grouped by theme and sub-theme, filters for standard, category and theme, and collector and reviewer on every row. Click Customise to show how teams picked their own columns. It fixed the who and when, but it was still a long table of datapoints.\nV2: a list of tasks. Open one to show the full-page task view with topic progress, question cards, evidence and comments.\nWho it is for, who asked and by when are now on the list itself.\nPage Down or the arrow keys move on to the next slide.'
  },
  {
    type: 'metrics',
    section: 'Atlas Metrics',
    label: 'Outcome',
    sublabel: 'Inside and outside the app',
    title: 'Atlas: outcome',
    heading: 'The year setup moved from the consulting team to the customer.',
    items: [
      { label: 'Support tickets', value: '−35%' },
      { label: 'Saved per consultant, per week', value: '10–15 h' },
      { label: 'Users at acquisition', value: '19,000+' }
    ],
    statement: { label: 'Acquired', text: 'Novata acquired Atlas in 2026 to expand across global private markets.' },
    footnote: 'Hours saved is an estimate, from fewer calls explaining next steps.',
    minutes: 1,
    notes: 'Consultants now review the result and pick up what a customer flagged, instead of working through every account by hand. Still work, but a fraction of it, and it stopped landing on the whole team in the same few weeks.\nAt acquisition: 200+ banks, 150+ funds, 3,000+ businesses, 15+ countries. ARR grew 139% a year, which I contributed to, not a number I own.'
  },

  /* ------------------------------------------------------- Report builder */
  /* Replaces KuvaCash. Design stepping in so a third-party editor was not shipped as it came:
     cut what people did not need, group the rest, and bring tools to the moment they are needed.
     Source: Figma Report-Builder, page "Editing and tooling". Same five steps as Parco and Atlas. */
  {
    type: 'case',
    section: 'Report builder',
    title: 'Report builder',
    project: 'Report builder',
    logo: 'assets/img/atlas-logo.svg',
    logoAlt: 'Atlas Metrics',
    blob: false,
    heading: 'Not shipping the editor as it came',
    subtitle: 'The report builder is where Atlas customers write their CSRD, SFDR and GHG reports, with live data fields from the platform. We built it on CKEditor.',
    tags: ['Web app', 'B2B', 'Editor'],
    facts: [
      { label: 'Role', value: 'Lead Product Designer' },
      { label: 'What I did', value: 'Audit, grouping, interaction design' },
      { label: 'Outcome', value: 'Tools where you type' }
    ],
    minutes: 0.5,
    notes: 'Shorter case. The point: design getting involved so a feature is usable, instead of handing users whatever the library ships with.\nThis one is closest to Superhuman Docs: an editor, slash commands, tools that show up when you need them.'
  },
  {
    type: 'statement',
    section: 'Report builder',
    label: 'Problem',
    sublabel: 'The plan',
    title: 'Report builder: the problem',
    text: 'We picked CKEditor for the report builder, and the plan was to switch it on with every control it came with. A toolbar made for anyone, not for people writing ESG reports.',
    minutes: 0.5,
    notes: 'It would have worked on day one. It would also have meant a wall of icons, some that did nothing useful in a report, and a few that were broken.'
  },
  {
    type: 'stage',
    section: 'Report builder',
    label: 'Insight',
    sublabel: 'Grouping',
    title: 'Report builder: grouping by task',
    heading: 'Grouped by what people are doing',
    body: [
      'Instead of one bar for everything, I sorted every function by when people need it:',
      '- **Main header:** contributors, last edit, share and export',
      '- **Report actions:** template, suggest edits, font, versions, duplicate and delete, comment archive',
      '- **Inline insert:** text, links, data fields, images, tables, lists, page breaks',
      '- **Inline editing:** style, bold, italic, links, alignment, colour, comments',
      'The last two do not need a toolbar at all. They can live right where you are typing.'
    ],
    stage: { full: 'assets/img/rb-groups.png', shot: { src: 'assets/img/rb-audit.png', alt: 'The toolbar audit behind the grouping', x: 6, y: 9, w: 120 },
      cards: [
        { src: 'assets/img/st-group-1.png', alt: 'Main header: contributors, last edit and owner, share, export', x: 7, y: 4, w: 32, r: -1.2, bg: '#f7deff' },
        { src: 'assets/img/st-group-2.png', alt: 'Report actions: switch template, suggest edits, font, version history, publish, duplicate and delete, shortcuts, comments archive', x: 9, y: 28, w: 32, r: 0.8, bg: '#f7deff' },
        { src: 'assets/img/st-group-3.png', alt: 'Inline insert: styled text, link, smart data fields, image, table, lists, divider, page break, table of contents, special characters', x: 6, y: 60, w: 32, r: -0.5, bg: '#f7deff' },
        { src: 'assets/img/st-group-4.png', alt: 'Inline content editing: convert to, comments, text style, bold italic underline, link, alignment, colours, remove format', x: 52, y: 10, w: 34, r: 1.2, bg: '#f7deff' }
      ] },
    minutes: 1,
    notes: 'This is where it turned from cutting buttons into a different way of editing.'
  },
  {
    type: 'video',
    chrome: true,
    section: 'Report builder',
    label: 'Options',
    sublabel: 'The audit',
    title: 'Report builder: the toolbar audit',
    media: { src: 'assets/img/rb-audit.png', alt: 'The default CKEditor toolbar with cut controls struck through in red and a reason for each, above the regrouped toolbar and the report actions menu', fit: 'contain', caption: 'Top: what CKEditor ships with, and what I cut and why. Bottom: what we kept.' },
    minutes: 1.5,
    notes: 'Most of the toolbar was not for our users. I went through every control and marked what to keep, move or cut, with a reason for each. Read two or three of the red notes:\n- Template selection: can’t change once a report has started\n- Font size and font family: people did not need that flexibility\n- Line height: already part of the text presets\n- List styles: should follow the keyboard, and were broken\n- Comments: could not be left without a selection\nWhat was left fits three groups: action, insert and text styling. Report-level things moved to their own menu on the right.\nThe paragraph menu replaces separate font, size and line height controls with six presets: Paragraph small, normal, large, Heading 1 to 3.'
  },
  {
    type: 'stage',
    section: 'Report builder',
    label: 'Decision',
    sublabel: 'Insert',
    title: 'Report builder: insert with /',
    heading: 'Insert with /',
    body: [
      'The toolbar is off by default. Type / where you are writing and pick what you need: an image, a table, a data field, a heading, a list, a divider, a page break or a table of contents.',
      'The tools come to the cursor, at the moment you need them, instead of waiting in a bar at the top.'
    ],
    stage: { stroke: true,
      shot: { src: 'assets/img/rb-slash.png', alt: 'The report builder', x: -11.25, y: -17.3, w: 145 },
      type: { x: 43.33, y: 9.07, w: 8, h: 3.3, text: '/', hint: 'Insert', delay: 1000 },
      mask: { x: 40.9, y: 11.71, w: 27.9, h: 75.4, until: 1400 },
      cards: [
        { src: 'assets/img/st-slash-menu.png', alt: 'The insert menu that opens after typing a slash', x: 42.6, y: 12.9, w: 25.6, r: 0, pad: false, bg: '#fff', delay: 1350 }
      ] },
    minutes: 1,
    notes: 'Same pattern as Notion and Superhuman Docs. For people who write reports once a year, they do not have to learn a toolbar.'
  },
  {
    type: 'stage',
    section: 'Report builder',
    label: 'Decision',
    sublabel: 'Edit',
    title: 'Report builder: edit when you select',
    heading: 'Edit when you select',
    body: [
      'Select text and a small bar appears above it: text style, bold, italic, underline, link, alignment, lists, colour and clear formatting. Commenting sits in the same bar.',
      'Strikethrough, superscript and subscript are one click away under the overflow menu, and tooltips teach the shortcuts, like Bold ⌘B.'
    ],
    /* stage with the same crop style as "Insert with /" (from a comment): same zoom, moved right so the bar and the selection fit */
    stage: {
      stroke: true,
      shot: { src: 'assets/img/rb-select.png', alt: 'Selected text in a report with a small formatting toolbar floating above it', x: -36.5, y: -17.3, w: 145 }
    },
    minutes: 1,
    notes: 'Comments needing a selection was one of the audit findings. Putting comment in the selection bar fixed it.'
  },
  {
    type: 'stage',
    section: 'Report builder',
    label: 'Decision',
    sublabel: 'Power users',
    title: 'Report builder: the full toolbar, if you want it',
    heading: 'The full toolbar, if you want it',
    body: [
      'People who want every option can switch on Show toolbar in the report menu. The toolbar then stays under the header, in three groups: action, insert and text styling.',
      'Simple by default, nothing taken away.'
    ],
    /* stage with the same crop style as "Insert with /" (from a comment): same zoom, moved to the top right so the menu and the toolbar fit */
    stage: {
      stroke: true,
      shot: { src: 'assets/img/rb-toolbar.png', alt: 'The report builder with the report menu open, Show toolbar switched on, and the grouped toolbar pinned under the header', x: -44.5, y: -6.6, w: 145 }
    },
    minutes: 1,
    notes: 'The report menu also holds rename, duplicate, delete, find and replace, comment archive, manage contributors, save version and version history.\nThe toolbar also changes with each permission level: full access, can edit, can suggest, can comment, can view. We designed each state.'
  },
  {
    type: 'metrics',
    section: 'Report builder',
    label: 'Outcome',
    sublabel: 'What changed',
    title: 'Report builder: outcome',
    heading: 'The goal: an editor so easy and solid that it would not add a single ticket to the support backlog.',
    items: [
      { label: 'Toolbar', value: 'Off by default' },
      { label: 'To insert', value: 'Type /' },
      { label: 'To edit', value: 'Select text' }
    ],
    statement: { label: '2 weeks after launch', text: 'So far so good: no major support tickets.' }, /* from a comment, was At launch: No support tickets. */
    minutes: 1,
    notes: 'This ties back to Atlas: the consultants were already drowning in support questions. A new feature that needed explaining would have made that worse.\nSo the bar was: easy enough that nobody needs to ask, and bulletproof enough that nothing breaks. Nothing to learn up front, and power users lose nothing.\nTwo weeks after launch: so far so good, no major support tickets about the editor.\nWhat I learned: a library\u2019s defaults are someone else\u2019s design decisions. Shipping them as they come is still a choice.'
  },

  /* ---------------------------------------------------- AI in production */
  /* Was "I build things" (from a comment): AI used to build real things.
     A clickable prototype (TeamViewer connect flow, copied into proto/teamviewer) and Memeo (live in the stores).
     Memeo text and media from angelowellens.eu/memeo. */
  {
    type: 'case',
    section: 'AI in production',
    title: 'AI in production',
    project: 'AI in production',
    blob: false,
    tiles: true, /* tile grid from angelowellens.eu/ai.html, from a comment */
    heading: 'Building with AI, not just designing',
    subtitle: 'Two things I built with Claude Code: a working prototype of a remote support flow, and Memeo, a flashcard app that is live on the App Store and Google Play.',
    tags: ['Claude Code', 'Figma MCP', 'Prototyping', 'iOS and Android'],
    facts: [
      { label: 'Role', value: 'Design and development' },
      { label: 'What I built', value: 'A prototype, an app' },
      { label: 'Outcome', value: 'Memeo shipped to both stores' }
    ],
    minutes: 0.5,
    notes: 'New section. Personal work, so this is all "I".'
  },
  {
    type: 'statement',
    section: 'AI in production',
    label: 'AI in production',
    sublabel: 'A prototype',
    title: 'AI in production: prototypes',
    text: 'First, a prototype people can click through. I built it with Claude Code to test a flow, not just draw it.',
    minutes: 0.5,
    notes: 'Two examples: first a prototype, then an app that shipped.\nThe point is not the tool. It is getting from an idea to something people can use, fast, and then making it good.'
  },
  {
    type: 'stage',
    section: 'AI in production',
    label: 'Prototype',
    sublabel: 'What it solves',
    title: 'AI in production: what the prototype solves',
    /* stage layout, from a comment: the journey map I made of the current TeamViewer flow fills the panel on the
       right and the pain points sit on top of it as sticky notes. The earlier process version is in .tmp/slides.before-tv-stage.js */
    heading: 'Helping a parent with their computer, without the hard parts',
    body: 'Remote support usually breaks down on the side of the person who needs help. The prototype tests a flow where that person only has to recognise who is calling and press Accept.',
    caption: 'Behind the notes: the journey map I made of the current TeamViewer flow.',
    stage: {
      bg: 'url(../assets/img/tv-journey.jpg) left top / cover no-repeat #f4f4f4', /* ../ because the var resolves inside css/deck.css */
      full: 'assets/img/tv-journey.jpg',
      stroke: true,
      notes: [
        { marker: 'Pain point', label: 'Reading out an ID and a password', text: 'No codes. The supporter sees their people in a list, with who is online, and presses Connect.', x: 6, y: 7, w: 42, r: -1.4 },
        { marker: 'Pain point', label: 'Not sure who is connecting', text: 'The request shows a face and a name, with Accept and Decline side by side. Nothing to type.', x: 52, y: 10, w: 42, r: 1 },
        { marker: 'Pain point', label: 'A separate phone call', text: 'A small video card stays on screen during the session, so you can talk while you help.', x: 7, y: 52, w: 42, r: 0.6 },
        { marker: 'Pain point', label: 'Not knowing what is happening', text: '\u201cAngelo is controlling your screen\u201d stays visible, with Stop session one click away.', x: 53, y: 55, w: 42, r: -0.9 }
      ]
    },
    minutes: 1,
    notes: 'Set up the prototype: who it is for and what it fixes. Then show it running.\nThe person who needs help is the one who struggles, so every step on her side is one decision: recognise the face, press Accept. She can stop it at any time.'
  },
  {
    type: 'flow',
    section: 'AI in production',
    label: 'Prototype',
    sublabel: 'The scenario',
    title: 'AI in production: scenario and user flow',
    /* from a comment: the scenario and flow from the board, rebuilt in HTML (template flow) */
    heading: 'Scenario and user flow', /* from a comment, was "Trusted contacts: call to connect" */
    lanes: [
      {
        title: 'Every call · Already trusted contacts', tone: 'blue', w: 1664, h: 340,
        nodes: [
          { kind: 'start', text: 'Support person opens trusted contacts', x: 32, y: 144, w: 190, h: 104 },
          { text: 'Click the person', x: 266, y: 144, w: 190, h: 104 },
          { text: 'Start support call', x: 500, y: 144, w: 190, h: 104 },
          { text: 'Incoming support call from [caller name]: accepting lets them view and control this computer', x: 734, y: 128, w: 252, h: 136 },
          { kind: 'decision', text: 'Accept support call?', x: 1024, y: 116, w: 160, h: 160 },
          { kind: 'ok', text: 'Remote support starts: view and control', x: 1404, y: 52, w: 228, h: 104 },
          { kind: 'no', text: 'No computer access', x: 1404, y: 214, w: 228, h: 104 },
          { kind: 'label', text: 'Accept', x: 1222, y: 92, w: 80, h: 26 },
          { kind: 'label', text: 'Decline', x: 1262, y: 237, w: 84, h: 26 },
          { kind: 'label', text: 'No answer', x: 1250, y: 285, w: 108, h: 26 }
        ],
        arrows: [
          'M224 196 H258', 'M458 196 H492', 'M692 196 H726', 'M988 196 H1018',
          'M1186 196 H1212 V116 Q1212 104 1224 104 H1396',
          'M1186 196 H1212 V238 Q1212 250 1224 250 H1396',
          'M1212 250 V286 Q1212 298 1224 298 H1396'
        ]
      },
      {
        title: 'One time only · Trust does not grant computer access', tone: 'grey', w: 800, h: 210,
        nodes: [
          { text: 'Send connection invitation', x: 32, y: 78, w: 190, h: 100 },
          { text: 'Person accepts invitation', x: 266, y: 78, w: 190, h: 100 },
          { kind: 'end', text: 'Automatically appears in trusted contacts', x: 500, y: 78, w: 268, h: 100 }
        ],
        arrows: ['M224 128 H258', 'M458 128 H492']
      }
    ],
    aside: [
      'Two people become trusted contacts once, by accepting an invitation, much like a friend request. After that, the support person clicks a name and starts a call, like on WhatsApp. If the other person declines or does not answer, no access is granted.',
      '**The intended feeling:** “We’re already connected. Just call when you need help.”',
      '**Key distinction:** trust is ongoing. Permission to control the computer is given for each call.'
    ],
    minutes: 1,
    notes: 'The scenario the prototype is built on: already connected, ready to help.\nTwo people are trusted contacts after accepting a one-time invitation, much like a friend request. They appear in each other’s contact list automatically, so there is no need to add them again.\nWhen one person needs help, the support person clicks their name and starts a support call. The recipient sees who is calling and a clear message that accepting lets that person view and control their computer. They accept or decline. If they decline or do not answer, no access is granted.\nEither person can end the session at any time. Computer access stops immediately, but they stay trusted contacts for next time.\nKey distinction: trust is ongoing; permission to control the computer is given for each call.'
  },
  {
    type: 'prototype',
    section: 'AI in production',
    label: 'Prototype',
    sublabel: 'Remote support',
    title: 'AI in production: remote support prototype',
    heading: 'A remote support flow, as a working prototype',
    full: true,
    chrome: false,
    url: 'proto/teamviewer/index.html',
    publicUrl: 'https://angel-zero-star.github.io/teamviewer-prototype/',
    minutes: 2,
    notes: 'Live prototype, full screen. Two Macs side by side: the supporter on the left, his mother who needs help on the right.\nIt plays itself: open, connect, accept, take control, stop. Space pauses, the arrow keys step through, and clicking anywhere switches to interactive so you can try it.\nI built it with Claude Code in a day: one state machine drives both screens, the cursor on the remote view lands on the same pixel as on her screen, and the video call is a real looping clip.\nA prototype like this answers questions a Figma flow cannot: timing, what each person sees at the same moment, how it feels to hand over control.\nPage Down moves on to the next slide.'
  },
  /* ---- Memeo, a short case study (from a comment): the flashcard is the motif, accent colours from the app's tokens.
     Screens and Figma shots from angelowellens.eu/memeo (assets/img/memeo). The typo and wrong-answer crops were
     captured from the real build (verbos-app/build). The old statement, reel and "building Memeo" slides are hidden below. */
  {
    type: 'statement',
    section: 'AI in production',
    label: 'AI in production',
    sublabel: 'An app',
    title: 'AI in production: an app',
    text: 'Then an app I designed, built and shipped. Memeo is live on the App Store and Google Play.',
    minutes: 0.5,
    notes: 'From a prototype to something in the stores, with real people using it.'
  },
  {
    type: 'memeo', layout: 'hero',
    section: 'AI in production',
    label: 'Memeo',
    sublabel: 'The problem',
    title: 'Memeo: the problem',
    heading: 'Memeo. Practising Portuguese, one card at a time',
    body: 'I’m learning Portuguese and needed a way to drill my verbs every day. The content comes from my A1 university course. I use it daily, and so do some of my classmates.',
    phone: { src: 'assets/img/memeo/home.png', alt: 'Memeo home screen: progress per category, sessions, modules and stars' } /* from a comment: home screen in the centre, the practice screen shows on the input slide */,
    cards: [
      { label: 'Conjugações', word: 'chegar', hint: 'vocês chegam', r: -30, x: -60, side: 'l' },
      { label: 'Palavras', word: 'o nariz', hint: 'the nose', r: -12, x: -90, side: 'l', z: 2 },
      { label: 'Frases', word: 'Deves chegar cedo.', hint: 'You must arrive early.', r: 12, x: 90, side: 'r', z: 2 },
      { label: 'Expressões', word: 'Igualmente', hint: 'Likewise', r: 30, x: 60, side: 'r' }
    ],
    minutes: 1,
    notes: 'A personal project, so this is all "I".\nI needed to drill verbs every day. The content is my A1 course at university: conjugations, words, sentences and expressions, the four card types behind the phone.\nI use it daily, and a few classmates do too.'
  },
  {
    type: 'memeo', layout: 'system',
    section: 'AI in production',
    label: 'Memeo',
    sublabel: 'Designing with AI',
    title: 'Memeo: system first, screens second',
    heading: 'System first, screens second',
    body: 'Claude Code, connected to Figma through MCP, built the design system first: light and dark colour tokens, text styles (Display, Verb, Heading, Body) and components (Button, Badge, Card, Input, toggles). Every screen was then built from that system. I took it from there.',
    chip: 'Claude Code + Figma MCP',
    steps: [
      { label: '01', title: 'Tokens and styles', text: 'Colour tokens for light and dark, and the type scale.',
        imgs: [ { src: 'assets/img/memeo/variables.png', alt: 'Figma variables panel with the colour tokens in dark and light', style: 'flex:3 1 0;width:0' },
                { src: 'assets/img/memeo/textstyles.png', alt: 'Figma text styles: Display, Verb, Heading and Body', style: 'flex:1 1 0;width:0' } ] },
      { label: '02', title: 'Components', text: 'Claude works through the list, one at a time.',
        imgs: [ { src: 'assets/img/memeo/tasks.png', alt: 'Claude Code task list: Button done, now building Badge, then Card, Input and the screens', style: 'width:100%' } ] },
      { label: '03', title: 'Screens', text: 'Every screen built from the system, then refined by me.', shot: 'light',
        imgs: [ { src: 'assets/img/memeo/home.png', alt: 'Memeo home screen with sessions, modules and stars' } ] }
    ],
    minutes: 1,
    notes: 'How I worked with AI: system first, screens second.\nClaude Code, connected to Figma through MCP, set up the tokens and text styles, then built the components one by one: you can see its task list in the middle.\nEvery screen came out of that system, so they were consistent from day one. From there I took over: the details on the next slides are where most of my time went.'
  },
  {
    type: 'memeo', layout: 'callouts',
    section: 'AI in production',
    label: 'Memeo',
    sublabel: 'Input: type it or say it',
    title: 'Memeo: input, type it or say it',
    /* from a comment: input and output split in two. Was one slide, Small details, big difference.
       From a comment: no heading, the header line carries the title, so the phone can be bigger */
    board: { w: 1664, h: 742, phone: { src: 'assets/img/memeo/practice.png', alt: 'Memeo practice screen with the answer field and the microphone', x: 619, y: -90, w: 427, h: 860 } },
    callouts: [
      { title: 'Keyboard first', text: 'The hardest part was how the keyboard interacts with the card. The content has to stay visible while you type. It took 16 rounds in four days on iOS.', x: 0, y: 33, w: 460, to: [12.5, 40] } /* from a comment: points sit beside the element, not on it */,
      { title: 'Say it', text: 'Tap the microphone and answer out loud, to practise speaking.', x: 1204, y: 360, w: 460, to: [59.5, 80.3],
        libs: ['Android: speech-recognition (Capacitor)', 'iOS: Web Speech API'] }
    ],
    minutes: 1,
    notes: 'Two ways in. Typing first: the keyboard covers half the phone, so the card is laid out to keep the word and the field visible while you type. That took the most iterations, 16 rounds in four days, mostly fighting how iOS scrolls when the keyboard opens.\nOr say it: tap the mic and answer out loud. On Android that uses the native speech recognition plugin for Capacitor, on iOS the Web Speech API inside the app.'
  },
  {
    type: 'memeo', layout: 'callouts',
    section: 'AI in production',
    label: 'Memeo',
    sublabel: 'Output: clear feedback',
    title: 'Memeo: output, clear feedback',
    /* from a comment: no heading, the header line carries the title, so the phone can be bigger */
    board: { w: 1664, h: 742, phone: { src: 'assets/img/memeo/feedback.png', alt: 'Memeo after a wrong answer: falam typed, the line turns red, the correct form podem shows, with the full conjugation of poder and a play button on every row', x: 619, y: -90, w: 427, h: 860 } },
    callouts: [
      { title: 'Clear error states', text: 'When the answer is actually wrong, the app shows it clearly, along with the correct answer and the full conjugation.', x: 0, y: 101, w: 460, to: [10.3, 43.4],
        img: 'assets/img/memeo/state-wrong.png', alt: 'Wrong answer: falam typed for poder with vocês, the line turns red and the correct form podem appears', tag: 'Wrong', tone: 'no' },
      { title: 'Forgiving input', text: 'Small typos are accepted, so a slip of the finger doesn’t count as a wrong answer.', x: 1204, y: -90, w: 460, to: [72.5, 39.9],
        img: 'assets/img/memeo/state-typo.png', alt: 'A typo accepted: "poem" counts, the line turns green with the correct form podem', tag: 'Correct', tone: 'ok' },
      { title: 'Hear it', text: 'Every form can be played back in European Portuguese.', x: 1204, y: 483, w: 460, to: [85.5, 65.7],
        libs: ['iOS and Android: text-to-speech (Capacitor), pt-PT'] }
    ],
    minutes: 1,
    notes: 'Then what comes back. When it is really wrong, the line turns red and the correct form shows right away, with the whole conjugation underneath, so you learn the pattern and not just the one form.\nForgiving input: one wrong letter on a short word, two on a long one, still counts. A slip of the finger is not a wrong answer. Accents are flagged but not punished.\nAnd every row has a play button, native text to speech in European Portuguese on both iPhone and Android.\nThe phone and the two crops are real screens from the app.'
  },
  {
    type: 'memeo', layout: 'compare',
    section: 'AI in production',
    label: 'Memeo',
    sublabel: 'Tested, then changed',
    title: 'Memeo: swipe out, button in',
    heading: 'Swipe out, button in',
    body: 'Swiping to the next card caused too many accidental triggers. I replaced it with a simple “I don’t know” button. That removed the misfires and gave people an honest way to skip a card.',
    pair: [
      { tone: 'no', tag: 'Before', caption: 'Swipe to skip, swipe back', src: 'assets/img/memeo/practice.png', alt: 'Before: the practice card with a swipe gesture to skip',
        swipe: { x: 21, y: 57, w: 54, h: 5 }, /* on the recorded finger path (from a comment: keep the red trail over the video) */ /* the button was already there in the swipe build (verbos-app a2923cf), so it stays */
        /* from a comment: the real swipe, recorded from that build (a2923cf, light theme): drag left skips, an edge swipe brings the card back.
           The drawn arrow only shows in print, over the poster */
        video: { src: 'assets/video/memeo-swipe.mp4', poster: 'assets/img/memeo/swipe-poster.jpg',
                 alt: 'Recording of the swipe build: dragging the card left skips it, a swipe from the left edge brings it back' } },
      { tone: 'ok', tag: 'After', caption: 'Não sei (I don’t know)', src: 'assets/img/memeo/practice.png', alt: 'After: the practice card with the Não sei button',
        ring: { x: 16.4, y: 85.9, w: 67.1, h: 4.7 },
        /* from a comment: the card animation from the app itself (AnimatedCard in verbos-app App.js): Não sei, the card shakes
           and shows the answer, then the arrow sends it off to the left at -8 degrees and the next card is underneath */
        video: { src: 'assets/video/memeo-naosei.mp4', poster: 'assets/img/memeo/naosei-poster.jpg',
                 alt: 'Recording of the app: tapping Não sei shakes the card and shows the answer, the arrow sends the card off to the left' } }
    ],
    minutes: 1,
    notes: 'Something I tested and changed.\nFor a short while the cards also had swipe gestures: swipe left to skip, swipe right to go back. They triggered by accident too often.\nSo the swipe went and the Não sei button, I don’t know, became the one way to skip. No more misfires, and skipping became an honest answer instead of a gesture.\nIn the app history: the swipe and the button arrived together on 25 April and the swipe was removed the same morning. Both phones are screen recordings of the real builds: the before is the swipe build from 25 April, the after is the current app. The grey dot is the finger, added for the slide. In the before, the Não sei button is hidden: it was already in that build, but it would muddy the comparison.'
  },
  {
    type: 'memeo', layout: 'loop',
    section: 'AI in production',
    label: 'Memeo',
    sublabel: 'Shipped',
    title: 'Memeo: repetition builds memory',
    hidden: true, /* hidden: the app picks cards at random (shuffle in verbos-app App.js), no rule yet that brings wrong words back sooner. Kept until that is settled */
    heading: 'Repetition builds memory',
    body: 'Claude proposed a simple rule: words you get wrong come back more often until you get them right. I liked it, so we built it. Shipped to the App Store and Google Play.',
    loop: [ { text: 'Wrong', tone: 'no' }, { text: 'Comes back sooner' }, { text: 'Right', tone: 'ok' }, { text: 'Comes back less often' } ],
    phone: { src: 'assets/img/memeo/score.png', alt: 'Memeo score screen: 284 stars, 54% average and a chart of every session' },
    icon: 'assets/img/memeo/icon.png',
    stores: [
      { label: 'App Store', href: 'https://apps.apple.com/us/app/memeo-smart-flashcards/id6764189370' },
      { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=pt.romeo.app' }
    ],
    minutes: 1,
    notes: 'The rule behind it: repetition builds memory.\nClaude proposed it: a word you get wrong comes back sooner, a word you get right comes back less often. Simple enough to trust, and I liked it, so we built it.\nThe score screen shows every session over time: each bar is one session.\nShipped to the App Store and Google Play. If asked: React and Capacitor, native speech recognition and text to speech.'
  },
  {
    type: 'memeo', layout: 'ship',
    section: 'AI in production',
    label: 'Memeo',
    sublabel: 'Shipped',
    title: 'Memeo: from idea to both stores',
    /* from a comment: more direct about how AI got it onto both stores without me coding. Dates from the verbos-app git history */
    heading: 'From idea to both stores',
    body: ['Claude Code designed it, built it and shipped it: the design system in Figma, the web app, the iOS and Android builds with native speech, and the fixes for store review.',
           'I set the direction, tested it on a real phone and decided what changed.'], /* rewritten from a comment */
    stat: { value: '92 of 110', label: 'commits made with Claude Code' },
    timeline: [
      { date: '2 Apr', label: 'First version, a web app' },
      { date: '11–14 Apr', label: 'The keyboard, 16 rounds on iOS' },
      { date: '21 Apr', label: 'Stacked cards and the warm design system' },
      { date: '25 Apr', label: 'Swipe out, button in' },
      { date: '28 Apr', label: 'iOS app, wrapped with Capacitor', tone: 'ok' },
      { date: '7 May', label: 'Android, plus native playback on both', tone: 'ok' },
      { date: 'Sep', label: 'iOS voice input fixed, resubmitted' }
    ],
    phone: { src: 'assets/img/memeo/score.png', alt: 'Memeo score screen: 284 stars, 54% average and a chart of every session' },
    icon: 'assets/img/memeo/icon.png',
    stores: [
      { label: 'App Store', href: 'https://apps.apple.com/us/app/memeo-smart-flashcards/id6764189370' },
      { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=pt.romeo.app' }
    ],
    minutes: 1,
    notes: 'This is the AI part, made concrete. I did not write the code: Claude Code did, 92 of the 110 commits.\nMy part was the design, testing it on a real phone, and deciding what to change.\nThe timeline is straight from the git history: a web app on 2 April, then most of April on the details, the keyboard alone took 16 rounds in four days. Then iOS through Capacitor on 28 April, Android on 7 May with native playback on both platforms, and in September the fix that got voice input into the iOS build, then resubmission.\nThe stack: React, Tailwind, Framer Motion, wrapped with Capacitor 8.\nLive on the App Store and Google Play.'
  },
  {
    type: 'video',
    section: 'AI in production',
    label: 'Shipped',
    sublabel: 'Memeo',
    title: 'AI in production: Memeo',
    hidden: true, /* replaced by the Memeo case study above, from a comment. Delete this line to bring it back */
    media: { src: 'assets/video/memeo-reel.mp4', alt: 'Memeo in action: practising cards by typing or speaking, verb conjugations and progress over time', caption: 'Memeo, live on the App Store and Google Play' },
    minutes: 1,
    notes: 'Memeo is how I practise Portuguese every day. The content comes from the A1 course I took at university, and a few classmates ended up using it too.\nCards are grouped by category, you answer by typing or speaking, every answer is checked, and you can hear the right pronunciation. Words you keep getting wrong come back more often until they stick.\nDesign and development, personal project, 2026. iOS and Android. If asked: React and Capacitor, with native speech recognition and text to speech.'
  },
  {
    type: 'split',
    section: 'AI in production',
    label: 'Shipped',
    sublabel: 'How it was built',
    title: 'AI in production: building Memeo',
    hidden: true, /* replaced by the Memeo case study above, from a comment. Delete this line to bring it back */
    heading: 'Built with Claude Code and Figma',
    body: [
      'I built Memeo with Claude Code connected to Figma through MCP. Claude drafted the first screen, then turned it into a design system: tokens, styles and components that every other screen was built from.',
      'The finished app shipped to the App Store and Google Play.'
    ],
    media: { src: 'assets/img/memeo-components.png', alt: 'Claude working through the component list in Figma, one component and screen at a time', fit: 'contain' },
    minutes: 1,
    notes: 'This is the bit relevant to Superhuman: AI as part of a real design and build workflow, with a design system in the middle, not a one-off generated screen.\nThe same approach built this deck.'
  },
  {
    type: 'grid',
    hidden: true, /* replaced by the AI section, kept for later */
    section: 'AI in production',
    label: 'Side projects',
    sublabel: 'More',
    title: 'Other things I have built',
    heading: 'Other things I have built',
    items: [
      { title: 'Memeo', meta: 'Portuguese flashcards. iOS, live on the App Store.', img: 'assets/img/thumb-memeo.jpg' },
      { title: 'This deck', meta: 'Plain HTML, keyboard first. Built with Claude Code.', img: 'assets/img/thumb-deck.jpg' },
      { title: 'TODO: tool name', meta: 'TODO: one line', img: 'assets/img/thumb-3.jpg' },
      { title: 'TODO: tool name', meta: 'TODO: one line', img: 'assets/img/thumb-4.jpg' },
      { title: 'TODO: tool name', meta: 'TODO: one line', img: 'assets/img/thumb-5.jpg' },
      { title: 'TODO: tool name', meta: 'TODO: one line', img: 'assets/img/thumb-6.jpg' }
    ],
    minutes: 1,
    notes: 'TODO: Pick one to talk about. Skip the rest unless asked.'
  },

  /* -------------------------------------------------- Why Superhuman Docs */
  {
    type: 'statement',
    section: 'Why Superhuman Docs',
    label: 'Why Superhuman Docs',
    title: 'Why Superhuman Docs',
    hidden: true, /* from a comment: remove slide */
    text: 'TODO: Why Superhuman Docs, in one sentence.',
    minutes: 0.5,
    notes: 'TODO'
  },
  {
    type: 'split',
    section: 'Why Superhuman Docs',
    label: 'Why Superhuman Docs',
    sublabel: 'In detail',
    title: 'Why Superhuman Docs, in detail',
    hidden: true, /* from a comment: remove slide */
    heading: 'Why Superhuman Docs',
    body: [
      'TODO: **what draws you to Docs** and the Coda heritage.',
      'TODO: **something specific you noticed** using the product.',
      'TODO: **what you would want to work on first.**'
    ],
    minutes: 1.5,
    notes: 'TODO: Be specific. Mention something you actually tried in the product.'
  },

  /* -------------------------------------------------------------- Contact */
  {
    type: 'closing',
    section: 'Contact',
    title: 'Thank you',
    heading: 'Thank you',
    sub: 'Let’s build together!',
    contact: [
      { label: 'Email', value: 'hello@angelowellens.eu', href: 'mailto:hello@angelowellens.eu' },
      { label: 'Web', value: 'angelowellens.eu', href: 'https://angelowellens.eu' },
      { label: 'LinkedIn', value: 'linkedin.com/in/angelowellens', href: 'https://www.linkedin.com/in/angelowellens/' }
    ],
    blob: true,
    notes: 'TODO: Leave this up during questions.'
  }
];
