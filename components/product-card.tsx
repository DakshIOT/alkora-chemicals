"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import type { Grade } from "@/lib/data";
import { useCart } from "./cart-context";
import { applyGradeTheme, gradeColor, recordRecentlyViewed, WishlistButton } from "./enhancements";
import { asset } from "@/lib/base";
export default function ProductCard({grade,delay=0}:{grade:Grade;delay?:number}){
 const {add}=useCart(); const router=useRouter(); const mediaRef=useRef<HTMLAnchorElement>(null); const flying=useRef(false);
 const href=`/products/grade/${grade.slug}`;
 const theme=()=>applyGradeTheme(grade.category);
 const onPointerMove=(e:PointerEvent<HTMLElement>)=>{if(e.pointerType!=="mouse")return;const m=mediaRef.current;if(!m)return;const r=m.getBoundingClientRect();if(!r.width)return;
  const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;const card=e.currentTarget;
  card.style.setProperty("--mx",`${x*100}%`);card.style.setProperty("--my",`${y*100}%`);
  card.style.setProperty("--tx",`${(0.5-x)*12}px`);card.style.setProperty("--ty",`${(0.5-y)*9}px`);};
 const open=(e:MouseEvent<HTMLAnchorElement>)=>{recordRecentlyViewed(grade.slug);theme();
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||flying.current||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const img=mediaRef.current?.querySelector("img");if(!img)return;const rect=img.getBoundingClientRect();if(!rect.width)return;
  e.preventDefault();flying.current=true;router.prefetch(href);
  const clone=document.createElement("img");clone.src=img.currentSrc||img.src;clone.alt="";clone.setAttribute("aria-hidden","true");clone.className="enh-flip-clone";
  Object.assign(clone.style,{left:`${rect.left}px`,top:`${rect.top}px`,width:`${rect.width}px`,height:`${rect.height}px`,transformOrigin:"top left"});
  document.body.appendChild(clone);
  const tw=Math.min(560,innerWidth*0.86),th=tw*0.62,dx=(innerWidth-tw)/2-rect.left,dy=88-rect.top;
  const cleanup=()=>{clone.remove();flying.current=false;};
  try{const flight=clone.animate([{transform:"translate(0,0) scale(1,1)",opacity:1},{transform:`translate(${dx}px,${dy}px) scale(${tw/rect.width},${th/rect.height})`,opacity:.94}],{duration:540,easing:"cubic-bezier(0.16,1,0.3,1)",fill:"forwards"});
   const nav=setTimeout(()=>router.push(href),360);
   flight.finished.then(()=>clone.animate([{opacity:.94},{opacity:0}],{duration:260,fill:"forwards"}).finished).catch(()=>undefined).finally(()=>{clearTimeout(nav);cleanup();});
   setTimeout(cleanup,1600);}catch{cleanup();router.push(href);}};
 return <article className="product-card product-card--enhanced" data-reveal data-reveal-delay={delay} data-grade={grade.category.toLowerCase()}
  style={{"--card-accent":gradeColor(grade.category)} as CSSProperties} onMouseEnter={()=>{theme();router.prefetch(href);}} onFocus={theme} onPointerMove={onPointerMove}>
  <div className="enh-card-media-wrap">
   <Link href={href} ref={mediaRef} className="product-card-media" aria-label={grade.name} onClick={open}>
    <Image src={asset(grade.image)} alt={`${grade.name} by Alkora Chemicals`} width={640} height={420}/>
    <span className="product-card-shine" aria-hidden="true"/><span className="product-card-liquid" aria-hidden="true"/></Link>
   <WishlistButton productId={grade.slug} name={grade.name}/></div>
  <div className="product-card-body">
   <p className="product-tags">{grade.category} · {grade.code}</p>
   <h3><Link href={href} onClick={open}>{grade.name}</Link></h3><p>{grade.blurb}</p>
   <p className="alk-quote-note">Price on request · Bulk quotation</p>
   <div className="card-actions">
    <button type="button" className="btn btn--orange btn--sm btn--card-primary" onClick={()=>add(grade)} aria-label={`Add ${grade.name} to enquiry`}>
     <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M3 3h2l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h7.9a1.5 1.5 0 0 0 1.5-1.2L20 7H6"/></svg>
     <span>Add to Enquiry</span></button>
    <Link className="btn btn--ghost btn--sm btn--card-secondary" href={href} onClick={open} aria-label={`View details for ${grade.name}`}><span>Details</span><span className="btn-arrow" aria-hidden="true">→</span></Link>
   </div></div></article>;
}
