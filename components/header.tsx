"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { grades, industries, applications, SITE } from "@/lib/data";
import { useCart } from "./cart-context";
import { useWishlist } from "./enhancements";
import { QuoteButton } from "./quote-modal";
import { asset } from "@/lib/base";
const NAV=[["/","Home"],["/about","About"],["/products","Products"],["/industries","Industries"],["/applications","Applications"],["/quality-manufacturing","Quality"],["/technical-resources","Technical Resources"],["/contact","Contact"]] as const;
export function Logo(){return <span className="logo alk-logo" aria-label="Alkora Chemicals">
 <svg viewBox="0 0 34 22" className="logo-mark" aria-hidden="true"><path d="M2 20 L14 2 L20 2 L10 20 Z" fill="#d97a1f"/><path d="M14 20 L26 2 L32 2 L22 20 Z" fill="#2e4a2f"/></svg>
 <span>ALKORA<small>CHEMICALS</small></span></span>;}
export default function Header(){
 const pathname=usePathname(),router=useRouter(),{count}=useCart(),{count:wish}=useWishlist();
 const [open,setOpen]=useState(false),[searchOpen,setSearchOpen]=useState(false),[query,setQuery]=useState(""),[scrolled,setScrolled]=useState(false),[pop,setPop]=useState(false),[highlight,setHighlight]=useState(-1);
 const searchRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{const f=()=>setScrolled(scrollY>24);f();addEventListener("scroll",f,{passive:true});return()=>removeEventListener("scroll",f);},[]);
 useEffect(()=>{setOpen(false);setSearchOpen(false);setHighlight(-1);},[pathname]);
 useEffect(()=>{setPop(true);const t=setTimeout(()=>setPop(false),420);return()=>clearTimeout(t);},[count]);
 useEffect(()=>{if(!searchOpen)return;const f=(e:PointerEvent)=>{if(searchRef.current&&!searchRef.current.contains(e.target as Node))setSearchOpen(false);};document.addEventListener("pointerdown",f);return()=>document.removeEventListener("pointerdown",f);},[searchOpen]);
 const suggestions=useMemo(()=>{const q=query.trim().toLowerCase();if(!q)return[];
  const g=grades.filter(x=>[x.name,x.code,x.category,...x.applications].join(" ").toLowerCase().includes(q)).map(x=>({label:x.name,sub:`${x.category} · ${x.code}`,image:x.image,href:`/products/grade/${x.slug}`}));
  const t=[...industries.map(x=>({label:x.name,sub:"Industry",image:x.image,href:`/industries#${x.slug}`})),...applications.map(x=>({label:x.name,sub:"Application",image:x.image,href:`/applications#${x.slug}`}))]
   .filter(x=>x.label.toLowerCase().includes(q));
  return [...g,...t].slice(0,6);},[query]);
 const go=(href:string)=>{setSearchOpen(false);router.push(href);};
 const submit=(e:React.FormEvent)=>{e.preventDefault();if(suggestions[highlight])go(suggestions[highlight].href);else go(`/products?q=${encodeURIComponent(query.trim())}`);};
 return <header className={`site-header${scrolled?" site-header--scrolled":""}`}>
  <div className="container header-inner alk-header-inner">
   <Link href="/" className="logo-link"><Logo/></Link>
   <nav className="main-nav alk-main-nav" aria-label="Primary">
    {NAV.map(([href,label])=><Link key={href} href={href} className={(href==="/"?pathname==="/":pathname.startsWith(href))?"nav-link nav-link--active":"nav-link"} aria-current={(href==="/"?pathname==="/":pathname.startsWith(href))?"page":undefined}>{label}</Link>)}
   </nav>
   <div className="header-actions">
    <button type="button" className="icon-btn" aria-label="Search products" aria-expanded={searchOpen} onClick={()=>setSearchOpen(v=>!v)}>
     <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>
    <Link href="/products?shortlist=1" className="icon-btn cart-btn" aria-label={`Shortlist, ${wish} items`}><span aria-hidden="true" style={{fontSize:19,lineHeight:1}}>♡</span>{wish>0&&<span className="cart-badge">{wish}</span>}</Link>
    <Link href="/enquiry-cart" className="icon-btn cart-btn" aria-label={`Enquiry cart, ${count} items`}>
     <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M2 3h3l2.6 12.5a1 1 0 0 0 1 .5h8.9a1 1 0 0 0 1-.8L20.5 7H6"/></svg>
     {count>0&&<span className={`cart-badge${pop?" cart-badge--pop":""}`}>{count}</span>}</Link>
    <QuoteButton className="btn btn--olive btn--sm header-quote">Request a Quote →</QuoteButton>
    <button type="button" className="icon-btn burger" aria-label={open?"Close menu":"Open menu"} aria-expanded={open} aria-controls="mobile-drawer" onClick={()=>setOpen(v=>!v)}><span className={`burger-lines${open?" burger-lines--open":""}`}/></button>
   </div></div>
  {searchOpen&&<div className="container search-wrap" ref={searchRef}>
   <form className="search-bar" onSubmit={submit} role="search">
    <input autoFocus value={query} onChange={e=>{setQuery(e.target.value);setHighlight(-1);}}
     onKeyDown={e=>{if(e.key==="Escape")setSearchOpen(false);else if(e.key==="ArrowDown"){e.preventDefault();setHighlight(h=>Math.min(h+1,suggestions.length-1));}else if(e.key==="ArrowUp"){e.preventDefault();setHighlight(h=>Math.max(h-1,-1));}}}
     placeholder="Search grades, industries, applications…" aria-label="Search Alkora Chemicals" role="combobox" aria-expanded={query.length>0} aria-controls="search-suggestions" aria-autocomplete="list" aria-activedescendant={highlight>=0?`search-suggestion-${highlight}`:undefined}/>
    <button className="btn btn--olive btn--sm" type="submit">Search</button></form>
   {query.trim()&&<ul className="search-suggestions" id="search-suggestions" role="listbox" aria-label="Search suggestions">
    {suggestions.length===0?<li className="search-suggestions-empty">No matches — try a grade code like AK-240 or EP-450.</li>:
     suggestions.map((s,i)=><li key={s.href+s.label} id={`search-suggestion-${i}`} role="option" aria-selected={highlight===i} className={`search-suggestion${highlight===i?" search-suggestion--active":""}`}
      onMouseEnter={()=>setHighlight(i)} onClick={()=>go(s.href)}>
      <Image src={asset(s.image)} alt="" width={52} height={52}/><span className="search-suggestion-copy"><strong>{s.label}</strong><span>{s.sub}</span></span>
      <span className="search-suggestion-meta"><small>Enquire →</small></span></li>)}
    <li><button type="button" className="search-suggestions-all" onClick={()=>go(`/products?q=${encodeURIComponent(query.trim())}`)}>View all results for “{query.trim()}” →</button></li>
   </ul>}</div>}
  <div id="mobile-drawer" className={`mobile-drawer${open?" mobile-drawer--open":""}`} inert={!open} aria-hidden={!open}>
   {NAV.map(([href,label],i)=><Link key={href} href={href} style={{transitionDelay:`${i*40}ms`}}>{label}</Link>)}
   <Link href="/enquiry-cart">Enquiry Cart ({count})</Link>
   <a href={SITE.phone1Href}>Call {SITE.phone1}</a>
   <QuoteButton className="btn btn--olive">Request a Quote →</QuoteButton>
  </div>
  <nav className="alk-mobile-bar" aria-label="Quick actions">
   <a href={SITE.phone1Href}><span aria-hidden="true">☎</span>Call</a>
   <a href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hello Alkora Chemicals, I would like to enquire about your resins.")}`} target="_blank" rel="noreferrer" className="alk-mobile-wa">
    <svg viewBox="0 0 32 32" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M16 3C9.4 3 4 8.3 4 14.9c0 2.3.7 4.6 1.9 6.6L4 29l7.7-2c1.3.7 2.8 1.1 4.3 1.1 6.6 0 12-5.3 12-11.9S22.6 3 16 3Zm5.9 16.9c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3Z"/></svg>WhatsApp</a>
   <QuoteButton className="alk-mobile-quote" ariaLabel="Request a quote"><span aria-hidden="true">✎</span>Quote</QuoteButton>
   <Link href="/enquiry-cart"><span aria-hidden="true">🛒</span>Enquiry{count>0?` (${count})`:""}</Link>
  </nav>
 </header>;
}
