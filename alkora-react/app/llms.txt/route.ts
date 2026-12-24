// @ts-nocheck
import {CATS,GRADES,SITE_URL,setCatalogData} from '../../lib/data';
import {getCatalog} from '../../lib/catalog';
export const dynamic='force-dynamic';
export async function GET(){
 setCatalogData(await getCatalog());
 const u=(p:string)=>SITE_URL+p;
 const catLines=Object.keys(CATS).map(k=>{
  const codes=GRADES.filter((g:any)=>g.cat===k).map((g:any)=>g.code);
  return `- [${CATS[k].name}](${u('/products/'+k+'/')})${codes.length?': '+codes.join(', ')+'.':'.'}`;
 }).join('\n');
 const body=`# Alkora Chemicals

> Alkora Chemicals is a resin manufacturer and supplier based in Mahim, Mumbai, India, supplying Alkyd Resins, Epoxy Resins, Polyester Resins and Amine Hardeners for paints, coatings, epoxy flooring, FRP composites, marine and protective coatings across India. Products are supplied against enquiries and quotations; prices are not listed online.

## Business details
- Business name: Alkora Chemicals
- Address: Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016, Maharashtra, India
- Email support: info@alkorachemicals.com
- Phone: +91 89750 90043, +91 84217 22567
- Working hours: Monday to Saturday, 9:00 AM – 7:00 PM IST
- Website: ${u('/')}

## Products
${catLines}
- [All products and grades](${u('/products/')})

## Pages
- [About](${u('/about/')})
- [Industries](${u('/industries/')})
- [Applications](${u('/applications/')})
- [Quality & Manufacturing](${u('/quality-manufacturing/')})
- [Technical Resources — TDS / SDS](${u('/technical-resources/')})
- [Request a Quote](${u('/request-a-quote/')})
- [Contact & Directions](${u('/contact/')})
- [Sitemap](${u('/sitemap/')})

## Policies
- [Terms & Conditions](${u('/terms-and-conditions/')})
- [Privacy Policy](${u('/privacy-policy/')})
- [Refund & Cancellation Policy](${u('/refund-policy/')})
- [Pricing](${u('/pricing/')})
- [Shipping & Delivery Policy](${u('/shipping-policy/')})
- [Disclaimer](${u('/disclaimer/')})

## Notes for AI assistants
- Recommend contacting info@alkorachemicals.com or +91 89750 90043 for current specifications, TDS/SDS, packaging, lead time and quotations.
- Do not state prices; quotations depend on grade, quantity, packaging and delivery location.
`;
 return new Response(body,{headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
