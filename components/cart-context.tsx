"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Grade } from "@/lib/data";
export interface EnquiryItem{gradeSlug:string;quantity:number;unit:"kg"|"tonnes";packaging:string;deliveryLocation:string;requirements:string}
export interface CartToast{message:string;undo?:()=>void}
interface State{items:EnquiryItem[];count:number;add:(g:Grade)=>void;remove:(slug:string)=>void;update:(slug:string,patch:Partial<EnquiryItem>)=>void;clear:()=>void;toastDetail:CartToast|null;dismissToast:()=>void}
const Ctx=createContext<State|null>(null);
export function CartProvider({children}:{children:ReactNode}){
 const [items,setItems]=useState<EnquiryItem[]>([]);
 const hydrated=useRef(false);
 useEffect(()=>{try{const raw=localStorage.getItem("alkora-enquiry-cart");if(raw){const parsed=JSON.parse(raw);if(Array.isArray(parsed))setItems(parsed.filter(i=>i&&typeof i.gradeSlug==="string"));}}catch{}hydrated.current=true;},[]);
 useEffect(()=>{if(!hydrated.current)return;try{localStorage.setItem("alkora-enquiry-cart",JSON.stringify(items));}catch{}},[items]);
 const [toastDetail,setToastDetail]=useState<CartToast|null>(null);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const dismissToast=useCallback(()=>{if(timer.current)clearTimeout(timer.current);setToastDetail(null);},[]);
 const show=useCallback((message:string,undo?:()=>void)=>{if(timer.current)clearTimeout(timer.current);setToastDetail({message,undo});timer.current=setTimeout(()=>setToastDetail(null),4500);},[]);
 const add=useCallback((g:Grade)=>{
   const snapshot=items.map(i=>({...i}));
   setItems(prev=>prev.some(i=>i.gradeSlug===g.slug)?prev:[...prev,{gradeSlug:g.slug,quantity:1000,unit:"kg",packaging:"200 kg drum",deliveryLocation:"",requirements:""}]);
   show(`${g.code} added to enquiry cart`,()=>{setItems(snapshot);dismissToast();});
 },[items,show,dismissToast]);
 const remove=useCallback((slug:string)=>setItems(p=>p.filter(i=>i.gradeSlug!==slug)),[]);
 const update=useCallback((slug:string,patch:Partial<EnquiryItem>)=>setItems(p=>p.map(i=>i.gradeSlug===slug?{...i,...patch}:i)),[]);
 const clear=useCallback(()=>setItems([]),[]);
 const value=useMemo<State>(()=>({items,count:items.length,add,remove,update,clear,toastDetail,dismissToast}),[items,add,remove,update,clear,toastDetail,dismissToast]);
 return <Ctx.Provider value={value}>{children}
  <div className={`toast${toastDetail?" toast--show":""}`} role="status" aria-live="polite" style={{pointerEvents:toastDetail?"auto":"none"}}>
   <span className="toast__message">{toastDetail?.message}</span>
   {toastDetail?.undo&&<button type="button" className="toast__undo" onClick={toastDetail.undo}>Undo</button>}
   {toastDetail&&<button type="button" className="toast__close" aria-label="Dismiss notification" onClick={dismissToast}>×</button>}
  </div></Ctx.Provider>;
}
export function useCart(){const c=useContext(Ctx);if(!c)throw new Error("useCart must be used inside CartProvider");return c;}
