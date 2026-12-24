'use client';
import {useEffect} from 'react';
import {initRuntime,initMotion} from './runtime-impl';
import {setCatalogData} from '../lib/data';
import {refreshCatalogState} from '../lib/templates';
export default function Runtime(){
 useEffect(()=>{
  // Live catalog embedded by the root layout; swap it in before the
  // runtime reads GRADES/CATS for search, quote dropdowns and chrome.
  try{
   const el=document.getElementById('alkora-catalog');
   if(el&&el.textContent){setCatalogData(JSON.parse(el.textContent));refreshCatalogState();}
  }catch(e){console.error(e)}
  try{initRuntime()}catch(e){console.error(e)}
  let cancelled=false;
  (async()=>{
   try{
    const gsap=(await import('gsap')).default;
    const {ScrollTrigger}=await import('gsap/ScrollTrigger');
    const Lenis=(await import('lenis')).default;
    (window as any).__gsap=gsap;(window as any).__ScrollTrigger=ScrollTrigger;(window as any).__Lenis=Lenis;
    if(!cancelled)initMotion();
   }catch(e){}
  })();
  return ()=>{cancelled=true};
 },[]);
 return null;
}
