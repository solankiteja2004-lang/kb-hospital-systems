/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  webpack: (config, { dev }) => {
    if (dev) {
      // Disable Webpack filesystem disk caching during dev on Windows
      // Prevents corrupt vendor-chunks, ENOENT readlink, and missing module errors during HMR & page refreshes.
      config.cache = false;
    }
    return config;
  },
};

export default nextConfig;
