'use client';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
import {COOKIE_CHOICE_KEY, clearMeasurementAttribution, getBookingAttribution, startMeasurement} from '../lib/measurement';
const key=COOKIE_CHOICE_KEY;
export default function CookieConsent(){
 const [choice,setChoice]=useState<string|null>(null);
 const [open,setOpen]=useState(false);
 const pathname=usePathname();
 useEffect(()=>{try{const saved=localStorage.getItem(key);setChoice(saved);setOpen(saved!=='yes'&&saved!=='no');}catch{setOpen(true)}},[]);
 useEffect(()=>{if(choice==='yes'){startMeasurement();getBookingAttribution()}},[choice,pathname]);
 function save(value:string){try{localStorage.setItem(key,value)}catch{};setChoice(value);setOpen(false);if(value==='no')clearMeasurementAttribution();if(choice==='yes'&&value==='no'){document.cookie.split(';').forEach(item=>{const name=item.split('=')[0].trim();if(/^(_ga|_gid|_gat|_gcl|_fbp|_fbc|_ttp)/.test(name)){for(const domain of ['',location.hostname,'.padeltripper.com'])document.cookie=name+'=; Max-Age=0; path=/'+(domain?'; domain='+domain:'')}});location.reload()}}
 return <>{open?<section aria-label="Cookie preferences" className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-xl rounded-xl border border-stone-300 bg-white p-4 text-stone-900 shadow-xl"><h2 className="font-bold">Your privacy matters</h2><p className="my-2 text-sm">We use essential storage to operate the website. With your permission, Google Analytics and Google Ads measure website use and completed enquiries from advertising. You can reject optional tracking and change your choice at any time.</p><div className="grid grid-cols-2 gap-2"><button onClick={()=>save('no')} className="rounded-lg bg-stone-900 px-3 py-2 font-semibold text-white">Reject optional</button><button onClick={()=>save('yes')} className="rounded-lg bg-stone-900 px-3 py-2 font-semibold text-white">Accept all</button></div>{choice&&<button className="mt-2 text-sm underline" onClick={()=>setOpen(false)}>Close preferences</button>}</section>:<button onClick={()=>setOpen(true)} className="fixed bottom-2 left-2 z-40 rounded bg-white px-2 py-1 text-xs text-stone-800 shadow">Cookie settings</button>}</>
}
