import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'image.tmdb.org',
        pathname: '/t/p/**',
      },
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
        pathname: '/vi/**',
      },
      {
        protocol: 'https',
        hostname: 'peach.blender.org',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'archive.org',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
