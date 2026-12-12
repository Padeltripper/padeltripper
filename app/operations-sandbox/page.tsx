'use client';
import { useState } from 'react';

const initial = [
 {id: 'TEST-001', name: 'Sample Guest A', date: '16–19 February 2027', room: 'Twin', guests: 2, total: 1490, paid: 300, pts: '', confirmed: false, hotel: 'Not requested', partner: 'DEMO', cost: 0},
 {id: 'TEST-002', name: 'Sample Guest B', date: '16–19 February 2027', room: 'Single', guests: 1, total: 895, paid: 0, pts: '', confirmed: false, hotel: 'Not requested', partner: '', cost: 0},
];
type Booking = typeof initial[number];
export default function TestDashboard(){
 const [bookings,setBookings]=useState(initial);
 const [selected,setSelected]=useState(initial[0].id);
 const [log,setLog]=useState<string[]>([]);
 const [preview,setPreview]=useState(false);
 const b=bookings.find(x=>x.id===selected)!;
 const update=(patch:Partial<Booking>)=>setBookings(old=>old.map(x=>x.id===selected?{...x,...patch}:x));
 const money=(n:number)=>'£'+n.toLocaleString('en-GB');
 const field='w-full rounded-lg border border-stone-300 bg-white p-2 text-stone-900';
 const button='rounded-lg bg-brand-red px-4 py-2 font-semibold text-white disabled:opacity-40';
 const hotelMessage='Hotel Alicante Golf — reservation request\nGuest: '+b.name+'\nDates: '+b.date+'\nRoom: '+b.room+'\nGuests: '+b.guests+'\nPlease confirm availability and booking reference.';
 const clientMessage='Dear '+b.name+',\nYour PT booking for '+b.date+' is confirmed. Room: '+b.room+'. Total: '+money(b.total)+'. Balance: '+money(b.total-b.paid)+'. PTS reference: '+b.pts+'.';
 return <main className="min-h-screen bg-stone-100 px-4 pb-16 pt-28 text-stone-900"><div className="mx-auto max-w-5xl space-y-5">
 <header><p className="font-bold text-brand-red">SANDBOX • NO LIVE EMAILS OR PAYMENTS</p><h1 className="text-3xl font-bold">PT Booking Operations</h1><p>Demonstration data only. Changes reset on refresh.</p></header>
 <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{[['Bookings',String(bookings.length)],['Guests',String(bookings.reduce((s,x)=>s+x.guests,0))],['Revenue',money(bookings.reduce((s,x)=>s+x.total,0))],['Outstanding',money(bookings.reduce((s,x)=>s+x.total-x.paid,0))]].map(([label,value])=><div key={label} className="rounded-xl bg-white p-4"><p>{label}</p><p className="text-xl font-bold">{value}</p></div>)}</div>
 <div className="grid gap-4 md:grid-cols-[1fr_2fr]"><aside className="space-y-2">{bookings.map(x=><button key={x.id} onClick={()=>{setSelected(x.id);setPreview(false)}} className={'block w-full rounded-xl border p-4 text-left '+(x.id===selected?'border-brand-red bg-white':'border-stone-200 bg-white')}><strong>{x.name}</strong><p>{x.date}</p><p>{x.confirmed?'Confirmed':'Pending'} · {x.hotel}</p></button>)}</aside>
 <section className="space-y-4 rounded-xl bg-white p-5"><h2 className="text-xl font-bold">{b.id} · {b.name}</h2><p>{b.date} · {b.guests} guests</p>
 <div className="grid gap-3 sm:grid-cols-2"><label>Room<select className={field} value={b.room} disabled={b.confirmed} onChange={e=>{update({room:e.target.value});setPreview(false)}}><option>Twin</option><option>Double</option><option>Single</option></select></label><label>PTS reference<input className={field} value={b.pts} disabled={b.confirmed} onChange={e=>{update({pts:e.target.value});setPreview(false)}}/></label><label>Payment received (£)<input className={field} type="number" min={0} max={b.total} value={b.paid} onChange={e=>{update({paid:Math.max(0,Math.min(b.total,Number(e.target.value)))});setPreview(false)}}/></label><label>Partner code<input className={field} value={b.partner} onChange={e=>update({partner:e.target.value})}/></label><label>Estimated costs (£)<input className={field} type="number" min={0} value={b.cost} onChange={e=>update({cost:Math.max(0,Number(e.target.value))})}/></label></div>
 <p>Total {money(b.total)} · Balance {money(b.total-b.paid)} · {b.cost>0?'Estimated profit '+money(b.total-b.cost):'Profit not calculated: enter costs'}</p>
 <button className={button} disabled={b.confirmed||!b.pts.trim()||b.paid<=0} onClick={()=>setPreview(true)}>Preview confirmation and hotel request</button>
 {preview&&!b.confirmed&&<div className="space-y-3 rounded-lg border p-3"><h3 className="font-bold">Simulated email previews</h3><pre className="whitespace-pre-wrap text-sm">{clientMessage}</pre><hr/><pre className="whitespace-pre-wrap text-sm">{hotelMessage}</pre><button className={button} onClick={()=>{update({confirmed:true,hotel:'Requested'});setLog(old=>[...old,b.id+' — simulated client confirmation',b.id+' — simulated hotel request']);setPreview(false)}}>Simulate sending both emails</button></div>}
 <p>Hotel status: <strong>{b.hotel}</strong></p><button className={button} disabled={b.hotel!=='Requested'} onClick={()=>{update({hotel:'Confirmed'});setLog(old=>[...old,b.id+' — hotel confirmation recorded'])}}>Record hotel confirmation</button>
 </section></div><section className="rounded-xl bg-white p-5"><h2 className="font-bold">Simulated activity log</h2>{log.length?log.map((entry,i)=><p key={i}>{entry}</p>):<p>No activity yet.</p>}</section></div></main>
}
