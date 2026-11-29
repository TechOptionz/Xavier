// Core business data, carried over from the design export (xavier.js). Edit copy here, not in components.

export const SITE = {
  name: 'Xavier Business Centre',
  /** Production origin. Override with NEXT_PUBLIC_SITE_URL (no trailing slash). */
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.xavier.ae').replace(/\/+$/, ''),
  email: 'info@xavier.ae',
  phoneHref: 'tel:800928437',
  phoneLabel: '800 XAVIER (800928437)',
  phoneShort: '800 XAVIER',
  whatsappHref: 'https://wa.me/971509245979',
  whatsappLabel: '+971 50 924 5979',
  description: 'Flexible workspaces and business support for entrepreneurs and teams across Dubai.',
} as const;

/** `photo` is a three-digit file prefix from data/images.ts (FILES). */
export interface Service { slug: string; name: string; copy: string; photo: string }
export interface Location { slug: string; name: string; address: string; desc: string }
export interface Space { slug: string; name: string; copy: string }
/** `icon` is a key of ICONS (components/ui/Pic). */
export interface Amenity { name: string; copy: string; icon: string }
export interface Faq { q: string; a: string }

export const SERVICES: Service[] = [
  { slug: 'ejari', name: 'EJARI Services', copy: 'Enquire about support with EJARI registration for your office requirements.', photo: '080' },
  { slug: 'corporate', name: 'Corporate Services', copy: 'Discuss your corporate administration and business support needs with our team.', photo: '081' },
  { slug: 'pro', name: 'PRO Services', copy: 'Speak to Xavier about available PRO and administrative support.', photo: '082' },
  { slug: 'business-setup', name: 'Business Setup', copy: 'Explore assistance with establishing your business in Dubai.', photo: '083' },
  { slug: 'trademark-registration', name: 'Trademark Registration', copy: 'Contact the team to discuss trademark registration support.', photo: '084' },
];

export const LOCATIONS: Location[] = [
  { slug: 'al-muteena', name: 'Al Muteena', address: 'M2 floor, BN Complex (Burj Al Nahar Complex), Al Muteena', desc: 'Workspace in the complex identified on the existing site as the Nesto Hypermarket building.' },
  { slug: 'alsaqar-business-tower', name: 'Alsaqar Business Tower', address: 'Alsaqar Business Tower, Sheikh Zayed Road', desc: "A workspace address along Sheikh Zayed Road in Dubai's business district." },
  { slug: 'ibn-battuta-gate', name: 'Ibn Battuta Gate', address: '11th floor, Ibn Battuta Gate Office Building', desc: 'Office space in a recognisable Dubai landmark near transport and commercial facilities.' },
  { slug: 'al-khabeesi', name: 'Al Khabeesi', address: 'Onyx Building, Al Khabeesi', desc: 'A workspace in a busy commercial neighbourhood.' },
  { slug: 'al-mashriq', name: 'Al Mashriq', address: 'Al Mashriq Building, Al Souq Al Kabir, Bur Dubai', desc: 'Office space in the commercial area of Bur Dubai.' },
];

export const SPACES: Space[] = [
  { slug: 'small-office', name: 'Small offices', copy: 'A private, focused setting for independent professionals and small teams.' },
  { slug: 'medium-office', name: 'Medium offices', copy: 'Room for growing teams to collaborate and work independently.' },
  { slug: 'large-office', name: 'Large offices', copy: 'Flexible, spacious settings for bigger teams and multiple departments.' },
  { slug: 'meeting-room', name: 'Meeting rooms', copy: 'Professional rooms for client discussions, presentations and team meetings.' },
];

export const OTHER_SPACES: Array<Pick<Space, 'slug' | 'name'>> = [
  { slug: 'coworking', name: 'Coworking' },
  { slug: 'executive-suite', name: 'Executive suites' },
  { slug: 'virtual-office', name: 'Virtual offices' },
];

export interface CommunityLogo { name: string; src: string; w: number; h: number }

/**
 * Logos for the "Member of our community" strip. These are the five files the live site serves, which
 * are Logoipsum placeholder marks, not real member companies. Replace with approved client logos
 * (see docs/CONTENT_REVIEW.md); `w`/`h` are the intrinsic size of each file.
 */
export const COMMUNITY_LOGOS: CommunityLogo[] = [
  { name: 'Logoipsum', src: '/images/community/logoipsum-1.svg', w: 173, h: 41 },
  { name: 'Logoipsum', src: '/images/community/logoipsum-2.svg', w: 181, h: 34 },
  { name: 'Logoipsum', src: '/images/community/logoipsum-3.svg', w: 131, h: 43 },
  { name: 'Logoipsum', src: '/images/community/logoipsum-4.svg', w: 163, h: 43 },
  { name: 'Logoipsum', src: '/images/community/logoipsum-5.svg', w: 169, h: 42 },
];

export const AMENITIES: Amenity[] = [
  { name: 'High-speed internet', copy: 'Stay connected throughout the workday.', icon: 'wifi' },
  { name: 'Meeting rooms', copy: 'Dedicated facilities for professional discussions and presentations.', icon: 'meeting' },
  { name: 'Kitchen and pantry', copy: 'Take a break in shared refreshment areas.', icon: 'cup' },
  { name: 'Printing and scanning', copy: 'Access on-site document facilities.', icon: 'printer' },
  { name: 'Daily cleaning', copy: 'A clean, well-kept workspace every day.', icon: 'clean' },
  { name: 'Parking', copy: 'Parking for tenants and visitors.', icon: 'parking' },
];

export const FAQS: Faq[] = [
  { q: 'What is included with an office rental?', a: 'The advertised facilities include internet, meeting rooms, pantry access, cleaning and document services. Confirm the inclusions for your chosen location and agreement.' },
  { q: 'Can I reserve a meeting room separately?', a: 'The site advertises hourly and daily reservations, subject to availability.' },
  { q: 'Is parking available?', a: 'Xavier advertises parking for tenants and visitors. Confirm arrangements with the selected centre.' },
  { q: 'What rental terms are available?', a: 'The company offers flexible agreements for shorter and longer requirements; contact the team for specific terms.' },
];

/** Options offered in the enquiry form's "Space or service" select (labels as designed). */
export const FORM_SPACE_OPTIONS = [
  { value: 'small-office', label: 'Small office' },
  { value: 'medium-office', label: 'Medium office' },
  { value: 'large-office', label: 'Large office' },
  { value: 'meeting-room', label: 'Meeting room' },
  { value: 'coworking', label: 'Coworking' },
  { value: 'executive-suite', label: 'Executive suite' },
  { value: 'virtual-office', label: 'Virtual office' },
] as const;

export const COUNTRY_CODES = ['+971', '+966', '+974', '+973', '+968', '+965', '+91', '+92', '+44', '+1'] as const;

export const pad2 = (i: number) => String(i + 1).padStart(2, '0');
