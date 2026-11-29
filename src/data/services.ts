// Service-page content and composition, carried over from the design export (xavier-services.js).
// General explanations only: nothing here states a fee, timeline, guarantee or confirmed scope for Xavier.
// Each `verify` note marks what the client still has to confirm (see docs/CONTENT_REVIEW.md).

export type Tone = 'white' | 'soft' | 'mute' | 'warm' | 'blush' | 'deep';
export type ToneKey = 'hero' | 'intro' | 'purpose' | 'areas' | 'cta' | 'suited' | 'process' | 'faq' | 'related' | 'band';

/** `p` is an optional photograph (three-digit file prefix) for layouts that show a media frame per item. */
export interface ServiceItem { t: string; d: string; i: string; p?: string }
/** Process layouts: pinned split, horizontal rail, stacking cards, alternating timeline, expanding panels. */
export type ProcessLayout = 'scroll' | 'rail' | 'stack' | 'timeline' | 'panels';
export interface ServicePage {
  label: string;
  /** Hero image on the left when true. */
  flip: boolean;
  /** Side of the supporting panel in the purpose and suitability sections. */
  side: 'left' | 'right';
  /** Layout of the "areas of assistance" section. */
  areas: 'cards' | 'sticky' | 'list' | 'stack';
  /** Layout of the process section (components/services/ServiceProcess.tsx). */
  steps: ProcessLayout;
  tones: Record<ToneKey, Tone>;
  introH: string; intro: string[]; verify: string;
  purposeH: string; purpose: string;
  areasH: string; items: ServiceItem[];
  suitedH: string; suited: string[];
  /** Photograph beside the suitability list (three-digit file prefix, data/images.ts). */
  suitedPhoto: string;
  stepsH: string; stepList: Array<[string, string]>;
  /** One photograph per step (three-digit file prefixes, data/images.ts). Illustrative stock, not Xavier premises. */
  stepPhotos: string[];
  ctaH: string; ctaP: string; ctaLabel: string;
  faqs: Array<{ q: string; a: string }>;
}

const TONE_KEYS: ToneKey[] = ['hero', 'intro', 'purpose', 'areas', 'cta', 'suited', 'process', 'faq', 'related', 'band'];
const T = (a: Tone[]): Record<ToneKey, Tone> => Object.fromEntries(TONE_KEYS.map((k, i) => [k, a[i]])) as Record<ToneKey, Tone>;

export const SERVICE_ICONS = {
  doc: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
  docCheck: 'M7 3h7l4 4v14H7zM14 3v4h4M10 14l2 2 3.5-4',
  building: 'M5 21V5h9v16M14 10h5v11M3 21h18M8 9h3M8 13h3M8 17h3',
  refresh: 'M19 8a8 8 0 0 0-14.5-1M5 16a8 8 0 0 0 14.500 1M4 3v4h4M20 21v-4h-4',
  chat: 'M4 5h16v11H9l-5 4z',
  track: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.500 2',
  briefcase: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  tag: 'M4 4h8l8 8-8 8-8-8zM8.500 8.500h.01',
  pen: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  layers: 'M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4',
  shield: 'M12 3l7 3v5c0 4.500-2.900 8.300-7 10-4.100-1.700-7-5.500-7-10V6z',
  link: 'M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1'
} as const;

export const SERVICE_PAGES: Record<string, ServicePage> = {
  ejari: {
    label: 'Tenancy registration', flip: false, side: 'left', areas: 'cards', steps: 'scroll',
    tones: T(['soft', 'white', 'warm', 'mute', 'white', 'blush', 'warm', 'white', 'soft', 'deep']),
    introH: 'Registering your office tenancy in Dubai.',
    intro: ["EJARI is Dubai's system for registering tenancy contracts. It records the agreement between a landlord and a tenant with the emirate's real estate regulator, so the tenancy is officially recognised.", 'Businesses are commonly asked for a registered tenancy when they apply for or renew a trade licence, and for other formalities linked to their office address. Xavier advertises EJARI services alongside its offices, so you can raise both in one conversation.'],
    verify: 'Fees, document lists and processing times are set by the relevant authority and can change. Xavier will confirm the current requirements and the exact scope of its EJARI support when you enquire.',
    purposeH: 'An office address your paperwork can rely on.',
    purpose: 'When your office and its tenancy registration are discussed together, there are fewer parties to coordinate. Tell the team which Xavier location you are considering and what you need the registration for, and they will explain the support available.',
    areasH: 'What you can ask us about.',
    items: [
      { t: 'EJARI for a Xavier office', d: 'Ask how tenancy registration works with the office you are enquiring about.', i: SERVICE_ICONS.building, p: '163' },
      { t: 'New registrations', d: 'Discuss registering a tenancy for a new office arrangement.', i: SERVICE_ICONS.docCheck, p: '203' },
      { t: 'Renewals and changes', d: 'Raise questions about renewing or updating an existing registration.', i: SERVICE_ICONS.refresh, p: '196' },
      { t: 'Documents', d: 'Find out which documents the team needs from you before starting.', i: SERVICE_ICONS.doc, p: '193' }
    ],
    suitedH: 'Who this service is for.',
    suited: ['Businesses taking an office with Xavier', 'Companies applying for or renewing a trade licence', 'Entrepreneurs setting up a first office in Dubai', 'Teams moving to a new business address'],
    suitedPhoto: '157',
    stepsH: 'How to get started.',
    stepList: [['Tell us about your office', 'Share the Xavier location and office type you are considering.'], ['Confirm what you need', 'The team explains the EJARI support available and the documents required.'], ['Agree next steps', 'Proceed directly with Xavier once the details are clear.']],
    stepPhotos: ['150', '191', '192'],
    ctaH: 'Need EJARI for your office?', ctaP: 'Speak with our team about your office and registration requirements.', ctaLabel: 'Request a consultation',
    faqs: [
      { q: 'What is EJARI?', a: 'EJARI is the system used in Dubai to register tenancy contracts with the real estate regulator. A registered contract is the official record of a tenancy.' },
      { q: 'Why might my business need it?', a: 'A registered tenancy is commonly requested for trade licence applications and renewals and for other formalities tied to an office address. Check the current requirements for your licence type.' },
      { q: 'Does Xavier handle EJARI for its own offices?', a: 'Xavier advertises EJARI services. Ask the team what is included for the office and location you are considering.' },
      { q: 'How much does it cost and how long does it take?', a: 'Fees and timelines are not listed here. Contact the team for current details.' }
    ]
  },
  corporate: {
    label: 'Corporate administration', flip: true, side: 'right', areas: 'sticky', steps: 'stack',
    tones: T(['mute', 'white', 'soft', 'warm', 'white', 'mute', 'white', 'blush', 'warm', 'deep']),
    introH: 'Administrative support for running your company.',
    intro: ['Corporate services cover the administrative side of operating a business: the routine paperwork, records and coordination that sit behind day-to-day work.', 'Xavier advertises corporate services as part of its business support. The team can discuss your corporate administration needs and explain which support is available.'],
    verify: 'The specific corporate services Xavier provides are to be confirmed. This page describes the general purpose of corporate support and does not list a guaranteed scope.',
    purposeH: 'Keep your attention on the business.',
    purpose: 'Administrative tasks take time away from customers and growth. Discussing them with the business centre that already provides your workspace can keep office and administration in one place.',
    areasH: 'Areas to discuss with our team.',
    items: [
      { t: 'Corporate administration', d: 'Talk through recurring administrative tasks you would like help with.', i: SERVICE_ICONS.briefcase, p: '151' },
      { t: 'Business support', d: 'Ask about support available alongside your office.', i: SERVICE_ICONS.chat, p: '152' },
      { t: 'Documentation', d: 'Discuss the company paperwork you need to prepare or maintain.', i: SERVICE_ICONS.doc, p: '082' },
      { t: 'Coordination with other services', d: 'Combine corporate support with PRO, EJARI or business setup enquiries.', i: SERVICE_ICONS.link, p: '154' }
    ],
    suitedH: 'Who this service is for.',
    suited: ['Established companies with ongoing administration', 'Growing teams without a dedicated administrator', 'Business owners managing several responsibilities', 'Companies using a Xavier office or meeting rooms'],
    suitedPhoto: '150',
    stepsH: 'From first conversation to agreed support.',
    stepList: [['Describe your needs', 'Tell us which administrative tasks you want help with.'], ['Review the options', 'The team explains which corporate services are available.'], ['Agree the support', 'Confirm scope and arrangements directly with Xavier.']],
    stepPhotos: ['190', '193', '194'],
    ctaH: 'Discuss your corporate support needs.', ctaP: 'Share what your company needs and the team will explain how Xavier can help.', ctaLabel: 'Speak with our team',
    faqs: [
      { q: 'What do corporate services include?', a: 'The term generally covers company administration and business support. Ask Xavier which specific services are currently available.' },
      { q: 'Do I need an office with Xavier to use them?', a: 'Confirm with the team whether corporate services are available separately from an office.' },
      { q: 'Can I combine this with other services?', a: 'Xavier also advertises EJARI, PRO, business setup and trademark registration services. You can raise several in one enquiry.' },
      { q: 'How are fees set?', a: 'Fees are not listed here. Contact the team to discuss your requirements.' }
    ]
  },
  pro: {
    label: 'Government paperwork', flip: false, side: 'right', areas: 'cards', steps: 'timeline',
    tones: T(['soft', 'warm', 'white', 'soft', 'warm', 'white', 'mute', 'white', 'warm', 'deep']),
    introH: 'Help with government-related paperwork.',
    intro: ["In the UAE, PRO services refer to handling a company's dealings with government departments: preparing documents, submitting applications and following them up.", 'Xavier advertises PRO and administrative support. Speak to the team about what you need processed and they will explain the support available.'],
    verify: "Xavier's PRO service list, the departments covered and any fees are to be confirmed. Requirements are set by the relevant authorities, and Xavier does not guarantee approvals.",
    purposeH: 'Less time spent on forms and counters.',
    purpose: 'Government procedures often involve specific documents, formats and visits. Businesses use PRO support so that this work is handled by people who deal with it regularly.',
    areasH: 'Where PRO support can help.',
    items: [
      { t: 'Document preparation', d: 'Ask about help preparing documents for submission.', i: SERVICE_ICONS.pen, p: '191' },
      { t: 'Applications and renewals', d: 'Discuss applications or renewals your company needs to make.', i: SERVICE_ICONS.refresh, p: '203' },
      { t: 'Follow-up', d: 'Find out how progress on a submission is tracked and reported.', i: SERVICE_ICONS.track, p: '190' },
      { t: 'Administrative support', d: 'Raise related administrative tasks with the same team.', i: SERVICE_ICONS.briefcase, p: '202' }
    ],
    suitedH: 'Who this service is for.',
    suited: ['Companies without an in-house PRO', 'New businesses unfamiliar with local procedures', 'Teams with recurring renewals to manage', 'Owners who want one point of contact for paperwork'],
    suitedPhoto: '152',
    stepsH: 'Three steps to hand over your paperwork.',
    stepList: [['Tell us what needs processing', 'Describe the application, renewal or document involved.'], ['Check the requirements', 'The team confirms whether they can assist and what you need to provide.'], ['Hand over and follow up', 'Agree how progress will be reported.']],
    stepPhotos: ['195', '196', '197'],
    ctaH: 'Have paperwork that needs handling?', ctaP: 'Tell us what you need processed and the team will explain the support available.', ctaLabel: 'Get assistance',
    faqs: [
      { q: 'What does PRO stand for?', a: "PRO stands for Public Relations Officer. In the UAE the term describes the role that handles a company's government-related paperwork." },
      { q: 'Which procedures can Xavier help with?', a: 'Xavier advertises PRO and administrative support. Contact the team with the procedure you need and they will confirm whether they can assist.' },
      { q: 'Can Xavier guarantee an approval?', a: 'No. Decisions are made by the relevant authorities. Xavier can discuss the support it provides with the process.' },
      { q: 'How do I start?', a: 'Send an enquiry with a short description of what you need processed.' }
    ]
  },
  'business-setup': {
    label: 'Company formation', flip: true, side: 'left', areas: 'list', steps: 'rail',
    tones: T(['blush', 'white', 'mute', 'white', 'warm', 'soft', 'white', 'warm', 'white', 'deep']),
    introH: 'Starting a business in Dubai.',
    intro: ['Setting up a company in Dubai involves several decisions, including the business activity, the legal structure and whether to operate on the mainland or in a free zone. A business address is usually part of the process.', 'Xavier advertises business setup assistance together with its workspaces. The team can discuss where you are in the process and what support is available.'],
    verify: 'The setup routes, jurisdictions and packages Xavier supports are to be confirmed. Licensing rules, costs and timelines are set by the relevant authorities and are not quoted here.',
    purposeH: 'From idea to a working office.',
    purpose: 'Founders often arrange their company formation and their first office at the same time. Raising both with Xavier lets you plan your workspace alongside your setup.',
    areasH: 'What to raise with our team.',
    items: [
      { t: 'Getting started', d: 'Talk through your plans and what you need to decide first.', i: SERVICE_ICONS.chat, p: '190' },
      { t: 'Business address', d: 'Ask about office options that could support your setup.', i: SERVICE_ICONS.building, p: '157' },
      { t: 'Licence-related paperwork', d: 'Discuss the assistance available with the setup paperwork.', i: SERVICE_ICONS.docCheck, p: '191' },
      { t: 'After setup', d: 'Ask about EJARI, PRO and corporate support once your company is running.', i: SERVICE_ICONS.layers, p: '194' }
    ],
    suitedH: 'Who this service is for.',
    suited: ['Entrepreneurs starting a first company', 'Overseas businesses entering Dubai', 'Freelancers formalising their work', 'Existing companies opening a new entity'],
    suitedPhoto: '154',
    stepsH: 'How to get started.',
    stepList: [['Share your plans', 'Tell us about your business and where you are in the process.'], ['Discuss your options', 'The team explains the setup assistance and office options available.'], ['Plan your next steps', 'Agree what Xavier will help with and what to prepare.']],
    stepPhotos: ['198', '199', '200'],
    ctaH: 'Planning to start a business in Dubai?', ctaP: 'Speak with our team about setup assistance and a workspace to match.', ctaLabel: 'Discuss your requirements',
    faqs: [
      { q: 'What does business setup involve?', a: 'It generally includes choosing a business activity and legal structure, selecting a jurisdiction and applying for a licence. The exact steps depend on your business.' },
      { q: 'Does Xavier provide the office address as well?', a: 'Xavier offers offices in several Dubai locations. Ask the team which options suit your setup.' },
      { q: 'Can Xavier give legal advice?', a: 'No. Xavier advertises business setup assistance, not legal advice. Seek qualified advice where you need it.' },
      { q: 'How long does it take and what does it cost?', a: 'Timelines and costs depend on the licence and authority involved and are not listed here. Contact the team to discuss your case.' }
    ]
  },
  'trademark-registration': {
    label: 'Brand protection', flip: false, side: 'left', areas: 'stack', steps: 'panels',
    tones: T(['mute', 'warm', 'white', 'blush', 'white', 'warm', 'soft', 'white', 'mute', 'deep']),
    introH: 'Protecting your business name and logo.',
    intro: ['A trademark identifies your goods or services and distinguishes them from others. Registering it gives a business legal recognition of its brand in the country of registration.', 'Xavier advertises trademark registration support. Contact the team to discuss the name or logo you want to protect and how they can help.'],
    verify: "The scope of Xavier's trademark support is to be confirmed. Registration decisions, fees and timelines rest with the relevant authority. Xavier does not guarantee registration and does not provide legal advice.",
    purposeH: 'Your brand is a business asset.',
    purpose: 'Names and logos gain value as a business grows. Many companies look into registration early, when they choose a trade name or launch a new product.',
    areasH: 'What you can ask us about.',
    items: [
      { t: 'Names and logos', d: 'Discuss the brand elements you want to register.', i: SERVICE_ICONS.tag, p: '199' },
      { t: 'Application support', d: 'Ask about help preparing and submitting an application.', i: SERVICE_ICONS.pen, p: '196' },
      { t: 'Existing brands', d: 'Raise questions about a brand you already use.', i: SERVICE_ICONS.shield, p: '195' },
      { t: 'Related services', d: 'Combine with business setup when you are forming a company.', i: SERVICE_ICONS.link, p: '192' }
    ],
    suitedH: 'Who this service is for.',
    suited: ['New companies choosing a trade name', 'Businesses launching a product or service', 'Established brands not yet registered', 'Companies expanding into the UAE'],
    suitedPhoto: '151',
    stepsH: 'Three steps to begin.',
    stepList: [['Tell us about your brand', 'Share the name or logo you want to protect.'], ['Understand the support', 'The team explains how they can assist with an application.'], ['Decide how to proceed', 'Confirm scope and next steps with Xavier.']],
    stepPhotos: ['201', '202', '203'],
    ctaH: 'Ready to protect your brand?', ctaP: 'Contact the team to discuss trademark registration support.', ctaLabel: 'Request a consultation',
    faqs: [
      { q: 'What can be registered as a trademark?', a: 'Typically names, logos and other signs that distinguish your goods or services. What qualifies is decided by the trademark authority.' },
      { q: 'Does registration happen automatically when I form a company?', a: 'No. A trade name on a licence and a registered trademark are separate matters.' },
      { q: 'Can Xavier guarantee my trademark will be registered?', a: 'No. The decision is made by the authority. Xavier can discuss the support it offers with the application.' },
      { q: 'How do I begin?', a: 'Send an enquiry with the name or logo you would like to protect.' }
    ]
  }
};
