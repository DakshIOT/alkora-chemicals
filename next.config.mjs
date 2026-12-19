/** @type {import('next').NextConfig} */
// GitHub Pages build (workflow sets GITHUB_PAGES=true): static export served
// from https://dakshiot.github.io/alkora-chemicals/ so basePath is required.
// Normal local/server builds are unaffected.
const isPages = process.env.GITHUB_PAGES === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const nextConfig = {
  ...(isPages ? { output: "export", basePath, trailingSlash: true } : {}),
  images: {
    // Static export has no image optimizer server; serve masters as-is.
    unoptimized: isPages,
    remotePatterns: [],
    qualities: [75, 85, 92],
    deviceSizes: [390, 640, 768, 1024, 1280, 1600, 2048],
    imageSizes: [128, 256, 384, 512, 720, 900],
  },
};
export default nextConfig;
