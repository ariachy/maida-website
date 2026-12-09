/** @type {import('next').NextConfig} */
const nextConfig = {
  //output: 'export',
  trailingSlash: true,
  //basePath: '/new',
  images: {
    remotePatterns: [],
    unoptimized: true,
  },
  // Disable x-powered-by header
  poweredByHeader: false,
  // Skip type checking during build (for faster builds)
  typescript: {
    ignoreBuildErrors: false,
  },
  // Permanent redirects keep old links, Instagram bios, Google results and bookmarks
  // working after a page is renamed or removed.
  async redirects() {
    return [
      // Maída Live was renamed to Maída Sessions.
      {
        source: '/:lang(en|pt)/maida-live/:path*',
        destination: '/:lang/maida-sessions/',
        permanent: true,
      },
      // Removed Dec 2026: "What is SAJ?" now lives on the Story page (#saj);
      // Coffee & Tea, the Blog and its search page are gone.
      {
        source: '/:lang(en|pt)/maida-saj/:path*',
        destination: '/:lang/story/#saj',
        permanent: true,
      },
      {
        source: '/:lang(en|pt)/coffee-tea/:path*',
        destination: '/:lang/menu/',
        permanent: true,
      },
      {
        source: '/:lang(en|pt)/blog/:path*',
        destination: '/:lang/story/',
        permanent: true,
      },
      {
        source: '/:lang(en|pt)/search/:path*',
        destination: '/:lang/',
        permanent: true,
      },
    ];
  },
}

module.exports = nextConfig
