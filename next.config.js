/** @type {import('next').NextConfig} */

const isDev = process.env.NODE_ENV === 'development';

// Hôtes réellement contactés par le NAVIGATEUR. Les API d'IA (Groq, Gemini,
// OpenRouter, Cerebras), Azure et Overpass sont appelées depuis le serveur :
// elles n'ont rien à faire ici, et les y ajouter reviendrait à autoriser une
// page compromise à parler directement à nos fournisseurs.
const AUDIO_CDN = [
  'https://cdn.islamic.network',
  'https://audio.qurancdn.com',
  'https://everyayah.com',
  // Récitations de la Citadelle du Musulman (une par invocation).
  'https://www.hisnmuslim.com',
  'https://mathurat.mosquee-creteil.fr',
];
const DATA_API = ['https://api.alquran.cloud', 'https://api.aladhan.com'];

const csp = [
  "default-src 'self'",
  // 'unsafe-inline' est requis : Next injecte en clair le flux de rendu React
  // dans la page. L'alternative — un nonce par requête via le middleware —
  // rendrait dynamiques toutes les pages aujourd'hui pré-générées, pour un
  // gain nul ici puisque l'application n'affiche aucun HTML tiers.
  // 'unsafe-eval' n'existe qu'en développement (rafraîchissement à chaud).
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  // Les polices sont auto-hébergées par next/font : aucun hôte externe.
  "font-src 'self' data:",
  // blob: — les récitations préchargées sont jouées depuis un objet mémoire.
  `img-src 'self' data: blob:`,
  `media-src 'self' blob: ${AUDIO_CDN.join(' ')}`,
  `connect-src 'self' ${[...DATA_API, ...AUDIO_CDN].join(' ')}`,
  // Le service worker et les worklets audio de Tone.js sont chargés en blob:.
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  // Rien de tiers n'est encadré, et rien ne nous encadre : les deux sens du
  // détournement de clic sont fermés.
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  // Empêche une injection <base> de rerouter tous les chemins relatifs.
  "base-uri 'self'",
  // Empêche l'exfiltration par formulaire pointant ailleurs. accounts.google.com
  // est prévu pour le jour où la connexion Google sera activée : sans lui, la
  // redirection OAuth qui suit le POST serait bloquée.
  "form-action 'self' https://accounts.google.com",
  'upgrade-insecure-requests',
].join('; ');

const nextConfig = {
  // Sortie autonome (serveur Node embarquant ses dependances) uniquement
  // quand on la demande : Vercel construit avec son propre adaptateur, et
  // basculer par defaut changerait un deploiement qui fonctionne.
  // Voir scripts/build-cpanel.mjs.
  ...(process.env.BUILD_STANDALONE === '1' ? { output: 'standalone' } : {}),
  reactStrictMode: true,
  // Ne pas annoncer la version du framework : c'est ce que lisent les scanners
  // pour choisir quelle faille tenter.
  poweredByHeader: false,
  images: {
    // Auparavant hostname '**'. L'optimiseur d'images de Next accepte une URL
    // arbitraire en paramètre : avec un joker, /_next/image devenait un relais
    // ouvert, capable de télécharger n'importe quoi sur notre bande passante et
    // de le servir depuis notre domaine. L'application n'utilise pas
    // next/image ; ces deux hôtes ne sont là que pour les avatars OAuth.
    remotePatterns: [
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          // Interdit tout retour en HTTP, y compris à la première visite une
          // fois le domaine préchargé : c'est ce qui ferme l'interception sur
          // un réseau Wi-Fi public.
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          // Empeche un navigateur de deviner un type MIME different de celui
          // annonce — c'est ce genre de deduction qui fait passer un fichier
          // pour un executable aux yeux d'un antivirus.
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          // Isole la fenêtre des pages qui l'ouvriraient : sans cela une page
          // tierce garde une référence window et peut sonder la navigation.
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          // Declare explicitement les capacites utilisees et refuse les autres.
          // geolocation : horaires de priere et mosquees proches.
          // microphone : dictee vocale du chat.
          {
            key: 'Permissions-Policy',
            value:
              'geolocation=(self), microphone=(self), camera=(), payment=(), usb=(), interest-cohort=()',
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
      {
        // Une réponse d'API ne doit jamais être conservée par un cache
        // intermédiaire : elle est propre à un utilisateur connecté.
        source: '/api/:path((?!tts-edge).*)',
        headers: [
          { key: 'Cache-Control', value: 'no-store, max-age=0' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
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
