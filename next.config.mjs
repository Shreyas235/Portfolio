/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
  // PREVIEW=1 builds with relative asset paths (used only for the Claude preview link)
  ...(process.env.PREVIEW ? { assetPrefix: "." } : {}),
};

export default nextConfig;
