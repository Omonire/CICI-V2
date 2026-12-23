/** @type {import('next').NextConfig} */
const nextConfig = {
  // /api/* is proxied to the Express backend in dev (see rewrites below).
  // In production the single server.js serves both, so no rewrite is needed.
  async rewrites() {
    const api = process.env.API_PROXY_TARGET || 'http://127.0.0.1:4000';
    return [{ source: '/api/:path*', destination: `${api}/api/:path*` }];
  },
};

module.exports = nextConfig;
