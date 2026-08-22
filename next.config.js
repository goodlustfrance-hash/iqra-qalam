/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // Empeche un navigateur de deviner un type MIME different de celui
          // annonce — c'est ce genre de deduction qui fait passer un fichier
          // pour un executable aux yeux d'un antivirus.
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          // Declare explicitement les capacites utilisees et refuse les autres.
          // geolocation : horaires de priere et mosquees proches.
          // microphone : dictee vocale du chat.
          {
            key: 'Permissions-Policy',
            value: 'geolocation=(self), microphone=(self), camera=(), payment=(), usb=()',
          },
        ],
      },
      {
        // Le service worker ne doit jamais etre servi depuis un cache perime,
        // sinon une correction d'installabilite met des jours a se propager.
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

module.exports = nextConfig;