export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE ?? BASE;
const R: Record<string, string> = { home: "/", about: "/about/", products: "/products/", industries: "/industries/", applications: "/applications/", quality: "/quality-manufacturing/", technical: "/technical-resources/", contact: "/contact/", enquiry: "/enquiry-cart/", quote: "/request-a-quote/", thanks: "/thank-you/", terms: "/terms-and-conditions/", privacy: "/privacy-policy/", refund: "/refund-policy/", pricing: "/pricing/", shipping: "/shipping-policy/", disclaimer: "/disclaimer/", sitemap: "/sitemap/" };
export const ROUTES: Record<string, string> = Object.fromEntries(Object.entries(R).map(([k, v]) => [k, BASE + v]));
export function fixHtml(html: string): string {
  return html
    .replace(/href="#\/product\/([a-z0-9-]+)"/g, 'href="' + BASE + '/products/grade/$1/"')
    .replace(/href="#\/(home|about|products|industries|applications|quality|technical|contact|enquiry|quote|thanks|terms|privacy|refund|pricing|shipping|disclaimer|sitemap)"/g, (_m, p) => 'href="' + ROUTES[p] + '"')
    .replace(/(src|poster|href|data-src)="assets\//g, '$1="' + ASSET_BASE + '/assets/')
    .replace(/(src|poster|href|data-src)="\/assets\//g, '$1="' + ASSET_BASE + '/assets/')
    .replace(/href="\/(products|enquiry-cart|technical-resources|request-a-quote|thank-you|about|industries|applications|quality-manufacturing|contact|terms-and-conditions|privacy-policy|refund-policy|pricing|shipping-policy|disclaimer|sitemap)\//g, 'href="' + BASE + '/$1/')
    .replace(/url\(assets\//g, 'url(' + ASSET_BASE + '/assets/');
}
