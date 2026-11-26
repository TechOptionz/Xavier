import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Source photographs are small, so they are re-encoded at high quality (90) and never upscaled.
    // The large first-screen hero frames use 80 to keep the largest contentful paint light.
    qualities: [80, 90],
    formats: ['image/webp'],
    deviceSizes: [390, 640, 828, 1080, 1280, 1600, 1920],
    imageSizes: [128, 256, 384, 480],
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  // Legacy URLs from the previous xavier.ae site.
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/about.html', destination: '/about', permanent: true },
      { source: '/spaces.html', destination: '/spaces', permanent: true },
      { source: '/gallery.html', destination: '/gallery', permanent: true },
      { source: '/contact.html', destination: '/contact', permanent: true },
      { source: '/faq.html', destination: '/faq', permanent: true },
      { source: '/findSpace.html', destination: '/find-a-space', permanent: true },
      { source: '/findSpace', destination: '/find-a-space', permanent: true },
      { source: '/find-space', destination: '/find-a-space', permanent: true },
      { source: '/book-a-tour', destination: '/find-a-space?intent=tour', permanent: false },
      { source: '/locations/al-mashriq-building', destination: '/locations/al-mashriq', permanent: true },
      { source: '/privacy-policy', destination: '/privacy', permanent: true },
      { source: '/terms-and-conditions', destination: '/terms', permanent: true },
    ];
  },
};

export default nextConfig;
