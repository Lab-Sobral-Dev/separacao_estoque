/** @type {import('next').NextConfig} */

// A CSP (frame-ancestors) é definida no middleware, em tempo de execução, para o
// mesmo build servir em qualquer host.
module.exports = {
  output: 'standalone',
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'same-origin' },
        ],
      },
    ];
  },
};
