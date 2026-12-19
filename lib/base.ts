// Prefix for raw public-asset URLs (video src/poster, plain <img>) that
// Next does not rewrite with basePath. Empty locally; "/alkora-chemicals"
// on GitHub Pages (set via NEXT_PUBLIC_BASE_PATH in the deploy workflow).
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const asset = (path: string) => `${BASE_PATH}${path}`;
