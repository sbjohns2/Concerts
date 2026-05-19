/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Recharts pulls in d3-style deps; transpiling avoids occasional webpack
  // chunk / module resolution issues in Next.js (especially in dev / HMR).
  transpilePackages: ["recharts"],
};

export default nextConfig;
