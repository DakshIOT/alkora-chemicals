import type {Metadata} from 'next';
import './globals.css';
import Chrome,{ChromeBottom} from '../components/Chrome';
import Runtime from '../components/Runtime';
import {meta} from '../lib/seo';
import {getCatalog} from '../lib/catalog';
import {setCatalogData} from '../lib/data';
const ASSET_BASE=process.env.NEXT_PUBLIC_ASSET_BASE??process.env.NEXT_PUBLIC_BASE_PATH??'';
const ASSET_ORIGIN=(process.env.NEXT_PUBLIC_ASSET_ORIGIN||process.env.NEXT_PUBLIC_SITE_URL||'https://alkorachemicals.com').replace(/\/$/,'');
export const metadata:Metadata={...meta('home'),metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL||'https://alkorachemicals.com'),
 icons:{icon:[{url:ASSET_BASE+'/assets/favicon.png',type:'image/png',sizes:'256x256'}],apple:[{url:ASSET_BASE+'/assets/apple-touch-icon.png',sizes:'180x180'}]}};
const SITE=(process.env.NEXT_PUBLIC_SITE_URL||'https://alkorachemicals.com').replace(/\/$/,'');
const ORG={"@context":"https://schema.org","@graph":[{"@type":["Organization","LocalBusiness"],"@id":SITE+"/#business","name":"Alkora Chemicals","url":SITE+"/","logo":ASSET_ORIGIN+"/assets/alkora-logo.png","image":ASSET_ORIGIN+"/assets/alkora/share/home.jpg","description":"Alkora Chemicals is a resin manufacturer and supplier in Mahim, Mumbai supplying Alkyd Resins, Epoxy Resins, Polyester Resins and Amine Hardeners across India.","email":"info@alkorachemicals.com","telephone":"+91-89750-90043","priceRange":"Quotation on request","address":{"@type":"PostalAddress","streetAddress":"Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim","addressLocality":"Mumbai","addressRegion":"Maharashtra","postalCode":"400016","addressCountry":"IN"},"geo":{"@type":"GeoCoordinates","latitude":19.04031,"longitude":72.83961},"hasMap":"https://www.google.com/maps/search/?api=1&query=Alkora%20Chemicals%2C%20Shop%202B%2C%20Ground%20Floor%2C%2094%20Dinath%20Building%2C%20Cadell%20Road%2C%20Mahim%2C%20Mumbai%20400016","openingHoursSpecification":{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],"opens":"09:00","closes":"19:00"},"contactPoint":[{"@type":"ContactPoint","telephone":"+91-89750-90043","email":"info@alkorachemicals.com","contactType":"sales","areaServed":"IN","availableLanguage":["en","hi","mr"]},{"@type":"ContactPoint","telephone":"+91-84217-22567","email":"info@alkorachemicals.com","contactType":"customer support","areaServed":"IN"}],"areaServed":[{"@type":"City","name":"Mumbai"},{"@type":"State","name":"Maharashtra"},{"@type":"Country","name":"India"}],"knowsAbout":["Alkyd Resins","Epoxy Resins","Polyester Resins","Amine Hardeners","Protective Coatings","Epoxy Flooring","FRP Composites","Marine Coatings"]},{"@type":"WebSite","@id":SITE+"/#website","url":SITE+"/","name":"Alkora Chemicals","publisher":{"@id":SITE+"/#business"},"inLanguage":"en-IN"}]};
export default async function RootLayout({children}:{children:React.ReactNode}){
 const catalog=await getCatalog();
 setCatalogData(catalog);
 const catalogJson=JSON.stringify(catalog).replace(/</g,'\\u003c');
 return <html lang="en"><head>
  <script dangerouslySetInnerHTML={{__html:`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-T7S9MP6R');`}}/>
  <meta name="theme-color" content="#122019"/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet"/>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ORG)}}/>
 </head><body>
  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-T7S9MP6R" height="0" width="0" style={{display:'none',visibility:'hidden'}}></iframe></noscript>
  <script id="alkora-catalog" type="application/json" dangerouslySetInnerHTML={{__html:catalogJson}}/>
  <Chrome/>
  <main id="app">{children}</main>
  <ChromeBottom/>
  <Runtime/>
 </body></html>;
}
