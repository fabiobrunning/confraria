const { withMicrofrontends } = require('@vercel/microfrontends/next/config')

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000'],
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
    ],
  },
}

// Aplicação padrão do grupo de microfrontends "confraria": /rifa vai para o projeto rifa-confraria.
module.exports = withMicrofrontends(nextConfig)
