import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // ============================================================================
  // CLOUDFLARE PAGES CONFIGURATION
  // ============================================================================
  // Deploy as static export for Cloudflare Pages with Functions support
  output: 'standalone', // Use standalone mode for Cloudflare compatibility
  
  // ============================================================================
  // IMAGE OPTIMIZATION
  // ============================================================================
  images: {
    remotePatterns: [
      // Cloudflare R2 buckets
      {
        protocol: 'https',
        hostname: '**.r2.cloudflarestorage.com',
      },
      // Supabase storage
      {
        protocol: 'https',
        hostname: '**.supabase.co',
        pathname: '/storage/**',
      },
      // Allow localhost for development
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // ============================================================================
  // ENVIRONMENT VARIABLES
  // ============================================================================
  env: {
    NEXT_PUBLIC_APP_NAME: 'Majay',
  },

  // ============================================================================
  // WEBPACK OPTIMIZATION
  // ============================================================================
  webpack: (config) => {
    config.externals = [...config.externals, 'sharp', 'hnswlib-node'];
    return config;
  },

  // ============================================================================
  // EXPERIMENTAL FEATURES
  // ============================================================================
  experimental: {
    optimizePackageImports: ['@/lib', '@/components'],
    taint: ['process.env.SUPABASE_SERVICE_ROLE_KEY'],
  },

  // ============================================================================
  // HEADERS & SECURITY
  // ============================================================================
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
        ],
      },
    ];
  },

  // ============================================================================
  // REDIRECTS
  // ============================================================================
  async redirects() {
    return [
      {
        source: '/vendor',
        destination: '/dashboard',
        permanent: true,
      },
    ];
  },

  // ============================================================================
  // REWRITES FOR API
  // ============================================================================
  async rewrites() {
    return {
      beforeFiles: [
        // API routes handled by Next.js app/api directory
      ],
    };
  },

  // ============================================================================
  // TYPESCRIPT STRICT MODE
  // ============================================================================
  typescript: {
    tsconfigPath: './tsconfig.json',
  },

  // ============================================================================
  // ESLINT
  // ============================================================================
  eslint: {
    ignoreDuringBuilds: false,
  },

  // ============================================================================
  // COMPRESSION & MINIFICATION
  // ============================================================================
  compress: true,
  poweredByHeader: false,
};

export default nextConfig;
