// Every page in the design export. `ref` is the hash route in the prototype, `path` the Next.js route.
export const routes = [
  { name: 'home', path: '/' },
  { name: 'about', path: '/about' },
  { name: 'spaces', path: '/spaces' },
  { name: 'services', path: '/services' },
  { name: 'service-ejari', path: '/services/ejari' },
  { name: 'service-corporate', path: '/services/corporate' },
  { name: 'service-pro', path: '/services/pro' },
  { name: 'service-business-setup', path: '/services/business-setup' },
  { name: 'service-trademark-registration', path: '/services/trademark-registration' },
  { name: 'locations', path: '/locations' },
  { name: 'location-al-muteena', path: '/locations/al-muteena' },
  { name: 'location-alsaqar-business-tower', path: '/locations/alsaqar-business-tower' },
  { name: 'location-ibn-battuta-gate', path: '/locations/ibn-battuta-gate' },
  { name: 'location-al-khabeesi', path: '/locations/al-khabeesi' },
  { name: 'location-al-mashriq', path: '/locations/al-mashriq' },
  { name: 'gallery', path: '/gallery' },
  { name: 'contact', path: '/contact' },
  { name: 'find-a-space', path: '/find-a-space' },
  { name: 'faq', path: '/faq' },
  { name: 'privacy', path: '/privacy' },
  { name: 'terms', path: '/terms' },
];

export const viewports = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 1024, height: 768 },
  mobile: { width: 390, height: 844 },
};

export const REFERENCE_URL = process.env.REFERENCE_URL || 'http://localhost:4100';
export const NEXT_URL = process.env.NEXT_URL || 'http://localhost:3000';
