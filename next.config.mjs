/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Skip type checking and linting during build for faster CI (already done separately)
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // Experimental features to handle SSR issues
  experimental: {
    // Disable the strict mode for missing Suspense boundaries
    missingSuspenseWithCSRBailout: false,
  },
};

export default nextConfig;
