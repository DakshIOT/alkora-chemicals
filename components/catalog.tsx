"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { categories, grades } from "@/lib/data";
import ProductCard from "./product-card";
import { AnimatedCount, SkeletonCards, useWishlist } from "./enhancements";
export default function Catalog({initialCategory="All"}:{initialCategory?:string}){
 const params=useSearchParams();
 const [cat,setCat]=useState(initialCategory);
 const [query,setQuery]=useState(params.get("q")||"");
 const [app,setApp]=useState("All applications");
 const [loading,setLoading]=useState(false);
 const {ids}=useWishlist();
 const shortlistOnly=params.get("shortlist")==="1";
 useEffect(()=>{setQuery(params.get("q")||"");},[params]);
 const apps=useMemo(()=>["All applications",...Array.from(new Set(grades.flatMap(g=>g.applications))).sort()],[]);
 const filtered=useMemo(()=>grades.filter(g=>{
   if(shortlistOnly&&!ids.includes(g.slug))return false;
   if(cat!=="All"&&g.category!==cat)return false;
   if(app!=="All applications"&&!g.applications.includes(app))return false;
   const q=query.trim().toLowerCase();
   if(q&&![g.name,g.code,g.category,g.blurb,...g.applications].join(" ").toLowerCase().includes(q))return false;
   return true;}),[cat,app,query,shortlistOnly,ids]);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const change=(fn:()=>void)=>{fn();if(timer.current)clearTimeout(timer.current);setLoading(true);timer.current=setTimeout(()=>setLoading(false),360);};
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 return <div>
  <div className="cat-pills" role="group" aria-label="Product categories">
   {["All",...categories.map(c=>c.short)].map(c=>{
    const n=c==="All"?grades.length:grades.filter(g=>g.category===c).length;
    return <button type="button" key={c} aria-pressed={cat===c} className={`cat-pill${cat===c?" cat-pill--active":""}`} onClick={()=>change(()=>setCat(c))}>
     <span className="cat-pill-label">{c==="All"?"All Products":c}</span><span className="cat-pill-count">{n}</span></button>;})}
  </div>
  <div className="form-grid" style={{marginBottom:"1.2rem"}}>
   <div className="field"><label>Search grades</label><input value={query} onChange={e=>change(()=>setQuery(e.target.value))} placeholder="Grade code, resin type, application…" aria-label="Search grades"/></div>
   <div className="field"><label>Application</label><select aria-label="Application" value={app} onChange={e=>change(()=>setApp(e.target.value))}>{apps.map(a=><option key={a}>{a}</option>)}</select></div>
  </div>
  <p aria-live="polite"><AnimatedCount value={filtered.length}/> grade{filtered.length===1?"":"s"} match{shortlistOnly?" your shortlist":""} — prices on request, add grades to your enquiry cart for a quotation.</p>
  {loading?<SkeletonCards count={6}/>:
   filtered.length===0?<div className="empty-state"><h3>No grades match</h3><p>Try a different category, application or search term — or ask our team for a recommendation.</p></div>:
   <div className="grid-3 shop-grid">{filtered.map((g,i)=><ProductCard key={g.slug} grade={g} delay={i%3*60}/>)}</div>}
 </div>;
}
