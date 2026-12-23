/** @type {import('next').NextConfig} */
const nextConfig = {
  // Local development proxies API requests to the separately running Express
  // process. On Vercel, api/[...path].ts serves the Express app as a function.
  async rewrites() {
    if (process.env.VERCEL === '1') return [];
    const api = process.env.API_PROXY_TARGET || 'http://127.0.0.1:4000';
    return [{ source: '/api/:path*', destination: `${api}/api/:path*` }];
  },
};

module.exports = nextConfig;
