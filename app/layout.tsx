import type { Metadata } from "next";
import type { ReactNode } from "react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import Motion from "@/components/motion";
import { CartProvider } from "@/components/cart-context";
import { WhatsAppButton, WishlistProvider } from "@/components/enhancements";
import { QuoteProvider } from "@/components/quote-modal";
import { seo, orgJsonLd } from "@/lib/seo";
import { Inter } from "next/font/google";
import "./globals.css";
import "./enhancements.css";
import "./responsive.css";
import "./alkora.css";
import "./parity.css";
export const metadata:Metadata=seo({
 title:"Alkora Chemicals — Alkyd, Epoxy & Polyester Resin Manufacturer in India",
 description:"Alkora Chemicals offers specialised Alkyd Resins, Epoxy Resins, Polyester Resins and Amine Hardeners for paints, coatings, construction, automotive, marine and composite industries. Request a quote.",
 path:"/",share:"/images/share/home.jpg",
 keywords:["Alkora Chemicals","resin manufacturer India","alkyd resin manufacturer","epoxy resin supplier","polyester resin manufacturer","amine hardener supplier","industrial resins Gujarat"]});
const inter=Inter({subsets:["latin"],weight:["400","500","600","700","800","900"],display:"swap"});
export default function RootLayout({children}:{children:ReactNode}){
 return <html lang="en"><body className={inter.className}>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(orgJsonLd)}}/>
  <CartProvider><QuoteProvider><WishlistProvider>
   <a className="skip-link" href="#main-content">Skip to content</a>
   <Header/><main id="main-content">{children}</main><Footer/><Motion/>
   <WhatsAppButton message="Hello Alkora Chemicals, I would like to enquire about your resins."/>
  </WishlistProvider></QuoteProvider></CartProvider>
 </body></html>;
}
