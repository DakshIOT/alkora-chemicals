// @ts-nocheck
import {NAV,logoHtml,icon,waLink,esc,catLabel} from '../lib/templates';
import {CATS,GRADES,CERTS,PHONE,PHONE2,EMAIL,ADDRESS} from '../lib/data';
import {fixHtml} from '../lib/fix';
function headerHtml(){
 const links=NAV.map(l=>'<a href="#/'+l[1]+'">'+l[0]+'</a>').join('');
 return fixHtml('<div class="wrap hd">'+logoHtml()+'<nav class="main" aria-label="Main navigation">'+links+'</nav><div class="hd-actions">'
 +'<button class="icon-btn" onclick="openSearch()" aria-label="Search products">'+icon("search")+'</button>'
 +'<button class="icon-btn" onclick="openShortlist()" aria-label="Enquiry shortlist">'+icon("heart")+'</button>'
 +'<a class="icon-btn" href="#/enquiry" aria-label="Enquiry cart">'+icon("cart")+'</a>'
 +'<button class="btn btn-orange btn-quote" onclick="openQuote()">Request a Quote '+icon("arrow")+'</button>'
 +'<button class="icon-btn burger" onclick="toggleNav(true)" aria-label="Open menu">'+icon("menu")+'</button></div></div>');
}
function footerHtml(){
 return fixHtml('<div class="wrap"><div class="ft"><div>'+logoHtml(true)
 +'<p>Alkora Chemicals — resin manufacturer &amp; supplier in Mahim, Mumbai. Alkyd, Epoxy and Polyester Resins with Amine Hardeners for paints, coatings, flooring, FRP, marine and protective systems across India.</p>'
 +'<p style="margin-top:10px"><b style="color:#fff">Support:</b> <a href="mailto:'+EMAIL+'">'+EMAIL+'</a><br><a href="tel:+918975090043">'+PHONE+'</a></p>'
 +'<div class="ft-iso" style="margin:14px 0 0">'+CERTS.map(c=>'<span>'+c[0]+'</span>').join('')+'</div></div>'
 +'<div><h4>Sitemap</h4><ul>'+NAV.map(l=>'<li><a href="#/'+l[1]+'">'+l[0]+'</a></li>').join('')
 +'<li><a href="#/quote">Request a Quote</a></li><li><a href="#/enquiry">Enquiry Cart</a></li><li><a href="#/sitemap">Sitemap</a></li></ul></div>'
 +'<div><h4>Our Products</h4><ul>'+Object.keys(CATS).map(k=>'<li><a href="/products/'+esc(k)+'/">'+esc(CATS[k].name)+'</a></li>').join('')
 +'<li><a href="#/products">All '+GRADES.length+' Grades</a></li><li><button class="ft-link" onclick="openQuote()">Request a Quote</button></li><li><a href="#/technical">TDS / SDS Request</a></li></ul></div>'
 +'<div><h4>Policies &amp; Support</h4><ul>'
 +'<li><a href="#/terms">Terms &amp; Conditions</a></li><li><a href="#/privacy">Privacy Policy</a></li>'
 +'<li><a href="#/pricing">Pricing</a></li><li><a href="#/shipping">Shipping &amp; Delivery Policy</a></li>'
 +'<li><a href="#/refund">Refund &amp; Cancellation Policy</a></li><li><a href="#/disclaimer">Disclaimer</a></li>'
 +'<li><a href="#/sitemap">Sitemap</a></li><li><a href="#/contact">Contact &amp; Directions</a></li>'
 +'<li><a href="mailto:'+EMAIL+'">Email Support</a></li></ul></div>'
 +'<div><h4>Contact Alkora Chemicals</h4><ul>'
 +'<li class="contact-li">'+icon("pin")+'<span>'+ADDRESS+'</span></li>'
 +'<li class="contact-li">'+icon("phone")+'<span><a href="tel:+918975090043">'+PHONE+'</a><br><a href="tel:+918421722567">'+PHONE2+'</a></span></li>'
 +'<li class="contact-li">'+icon("mail")+'<span><a href="mailto:'+EMAIL+'">'+EMAIL+'</a></span></li>'
 +'<li class="contact-li">'+icon("clock")+'<span>Mon–Sat, 9:00 AM – 7:00 PM IST</span></li></ul></div></div>'
 +'<div class="ft-bottom"><span>© '+new Date().getFullYear()+' Alkora Chemicals, Mahim, Mumbai. All rights reserved.</span><span>|</span><a href="#/terms">Terms &amp; Conditions</a><span>|</span><a href="#/privacy">Privacy Policy</a><span>|</span><a href="#/pricing">Pricing</a><span>|</span><a href="#/shipping">Shipping Policy</a><span>|</span><a href="#/refund">Refund Policy</a><span>|</span><a href="#/disclaimer">Disclaimer</a><span>|</span><a href="#/sitemap">Sitemap</a>'
 +'<span class="ft-visitors" title="Unique visitors to alkorachemicals.com"><span class="ft-visitors-ic">'+icon("eye")+'</span><b id="visitor-count" aria-label="Visitor count">—</b><span>Visitors</span></span>'
 +'<div class="ft-iso">'+Object.keys(CATS).map(k=>'<span>'+esc(catLabel(CATS[k]))+'</span>').join('')+'</div></div></div>');
}
function stickyHtml(){
 return '<a class="sb-call" href="tel:+918975090043">'+icon("phone")+'Call</a>'
 +'<a class="sb-wa" target="_blank" rel="noopener" href="'+waLink("Hello Alkora Chemicals, I would like a quotation for your resins.")+'">'+icon("wa")+'WhatsApp</a>'
 +'<button class="sb-quote" onclick="openQuote()">'+icon("doc")+'Request Quote</button>';
}
export default function Chrome(){
 return <>
  <div className="scroll-progress" id="scroll-progress"></div>
  <header id="site-header" dangerouslySetInnerHTML={{__html:headerHtml()}}/>
  <div className="nav-backdrop" id="nav-backdrop"></div>
 </>;
}
export function ChromeBottom(){
 return <>
  <nav className="mobile-nav" id="mobile-nav" aria-label="Mobile navigation" data-lenis-prevent></nav>
  <footer id="site-footer" dangerouslySetInnerHTML={{__html:footerHtml()}}/>
  <a className="wa-float" id="wa-float" target="_blank" rel="noopener" aria-label="Chat with Alkora Chemicals on WhatsApp"
     href={waLink("Hello Alkora Chemicals, I would like product information and a quotation.")}
     dangerouslySetInnerHTML={{__html:icon("wa")}}/>
  <button className="back-top" id="back-top" aria-label="Back to top" dangerouslySetInnerHTML={{__html:icon("up")}}/>
  <div className="sticky-bar" id="sticky-bar" dangerouslySetInnerHTML={{__html:stickyHtml()}}/>
  <div className="overlay" id="search-overlay" role="dialog" aria-modal="true" aria-label="Search products" data-lenis-prevent>
   <div className="search-box">
    <div className="modal-head"><div><span className="eyebrow">Search Alkora</span><h3>Find a resin, grade or application</h3></div>
    <button className="x-btn" id="search-close" aria-label="Close search">✕</button></div>
    <input id="search-input" type="search" placeholder="Try AK-240, epoxy flooring, FRP…" autoComplete="off"/>
    <div className="search-results" id="search-results"></div>
   </div>
  </div>
  <div className="overlay" id="modal-overlay" role="dialog" aria-modal="true" aria-label="Alkora Chemicals dialog" data-lenis-prevent><div className="modal-box" id="modal-box" tabIndex={-1}></div></div>
  <div className="toast" id="toast" role="status"></div>
 </>;
}
