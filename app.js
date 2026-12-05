"use strict";
// ===== CONTENT: edit this block. Empty strings show a placeholder. =====
const SITE={
 phone:"",email:"",address:"",hours:"",cur:"$",
 social:[{name:"Instagram",url:""},{name:"Facebook",url:""}],
 formEndpoint:"",     // contact form (e.g. Formspree URL)
 bookingEndpoint:""   // booking form
};
const CATS=["Category A","Category B"];
// p = sample price so the cart and checkout can be tested. Replace with real prices.
const PRODUCTS=[
 {id:1,n:"Product name 1",c:"Category A",d:"[Description to be supplied]",p:12},
 {id:2,n:"Product name 2",c:"Category A",d:"[Description to be supplied]",p:9.5},
 {id:3,n:"Product name 3",c:"Category B",d:"[Description to be supplied]",p:15},
 {id:4,n:"Product name 4",c:"Category B",d:"[Description to be supplied]",p:7}];
const SERVICES=[
 {t:"Service 1 (e.g. dine-in)",d:"[Confirm whether offered, then describe]"},
 {t:"Service 2 (e.g. catering)",d:"[Confirm whether offered, then describe]"},
 {t:"Service 3 (e.g. takeaway)",d:"[Confirm whether offered, then describe]"}];
const POSTS=[1,2,3].map(i=>({id:i,t:"Article title "+i,date:"[Date]",ex:"[Short excerpt to be supplied]",body:["[Article content to be supplied. Add paragraphs as separate strings.]"]}));
const NAV=[["index.html","Home","home"],["about.html","About","about"],["menu.html","Menu","menu"],["services.html","Services","services"],["blog.html","Blog","blog"],["booking.html","Book a table","booking"],["contact.html","Contact","contact"]];

// ===== helpers =====
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const m=n=>SITE.cur+Number(n).toFixed(2);
const qs=k=>new URLSearchParams(location.search).get(k);
const img=(l,c="")=>`<div class="ph ${c}" role="img" aria-label="Placeholder: ${esc(l)}">[Photo placeholder: ${esc(l)}]</div>`;
const val=(v,l)=>v?esc(v):`<span class="ph-note">[${l} to be supplied]</span>`;
const phoneL=()=>SITE.phone?`<a href="tel:${esc(SITE.phone.replace(/\s/g,""))}">${esc(SITE.phone)}</a>`:val("","Phone");
const mailL=()=>SITE.email?`<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>`:val("","Email");
const socials=()=>SITE.social.map(s=>s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener">${s.name}</a>`:`<span class="ph-note">${s.name} [link to be supplied]</span>`).join(" · ");
const toast=t=>{const e=document.createElement("div");e.className="toast";e.setAttribute("role","status");e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),1800)};

// ===== cart (localStorage with in-memory fallback) =====
const CK="ll_cart";let mem={};
const load=()=>{try{return JSON.parse(localStorage.getItem(CK))||{}}catch(e){return mem}};
const save=c=>{mem=c;try{localStorage.setItem(CK,JSON.stringify(c))}catch(e){}};
const count=()=>Object.values(load()).reduce((a,b)=>a+b,0);
const badge=()=>{const n=count(),b=$("#bd");if(b){b.textContent=n;b.hidden=!n}};
const add=(id,q=1)=>{const c=load();c[id]=Math.min(20,(c[id]||0)+q);save(c);badge()};
const rows=()=>Object.entries(load()).map(([id,q])=>({p:PRODUCTS.find(x=>x.id==id),q})).filter(r=>r.p);
const total=()=>rows().reduce((a,r)=>a+r.p.p*r.q,0);
const lines=rs=>rs.map(r=>`<div><span>${esc(r.p.n)} × ${r.q}</span><span>${m(r.p.p*r.q)}</span></div>`).join("");

// ===== forms =====
const F=(l,n,t="text",r=1,x="")=>`<label>${l}${r?" *":""}<input name="${n}" type="${t}" ${r?"required":""} ${x}><span class="err"></span></label>`;
const S=(l,n,o,r=1)=>`<label>${l}${r?" *":""}<select name="${n}" ${r?"required":""}><option value="">Select…</option>${o.map(x=>`<option>${x}</option>`).join("")}</select><span class="err"></span></label>`;
const T=(l,n,r=1)=>`<label>${l}${r?" *":""}<textarea name="${n}" rows="4" ${r?"required":""}></textarea><span class="err"></span></label>`;
const formEnd=lbl=>`<button class="btn" type="submit">${lbl}</button><div role="status" aria-live="polite"></div>`;
function valid(f){let ok=true;f.querySelectorAll("[name]").forEach(el=>{const e=el.parentElement.querySelector(".err");if(!e)return;const v=el.value.trim();let x="";
 if(el.required&&!v)x="This field is required.";
 else if(v&&el.type==="email"&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))x="Enter a valid email address.";
 else if(el.name==="message"&&v&&v.length<10)x="Please write at least 10 characters.";
 else if(el.type==="date"&&v&&el.min&&v<el.min)x="Choose today or a later date.";
 e.textContent=x;el.setAttribute("aria-invalid",!!x);if(x)ok=false});return ok}
function bind(sel,o){const f=$(sel),b=f.querySelector("button[type=submit]"),st=f.querySelector("[role=status]");let busy=0;
 f.onsubmit=async e=>{e.preventDefault();if(busy||!valid(f))return;busy=1;b.disabled=true;const t=b.textContent;b.textContent="Sending…";st.innerHTML="";
  const d=Object.fromEntries(new FormData(f));
  try{if(o.ep){const r=await fetch(o.ep,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(d)});if(!r.ok)throw 0}else if(!o.demo)throw 1;
   if(o.done)o.done(d);else{st.innerHTML=`<div class="msg ok">${o.ok}</div>`;f.reset()}}
  catch(x){st.innerHTML='<div class="msg bad">'+(x===1?"This form isn’t connected to an email service yet, so nothing was sent. Please use the contact details instead.":"Something went wrong. Please try again or contact us directly.")+"</div>"}
  busy=0;b.disabled=false;b.textContent=t}}

// ===== cards =====
const card=p=>`<article class="card"><a href="item.html?id=${p.id}" style="text-decoration:none">${img(p.n)}</a><span class="tag">${esc(p.c)}</span><h3><a href="item.html?id=${p.id}" style="text-decoration:none">${esc(p.n)}</a></h3><p>${esc(p.d)}</p><p><strong>${m(p.p)}</strong></p><div class="acts"><a class="btn alt" href="item.html?id=${p.id}">Details</a><button class="btn" data-add="${p.id}">Add to cart</button></div></article>`;
const postCard=p=>`<article class="card">${img(p.t)}<p>${esc(p.date)}</p><h3><a href="post.html?id=${p.id}" style="text-decoration:none">${esc(p.t)}</a></h3><p>${esc(p.ex)}</p><div class="acts"><a href="post.html?id=${p.id}">Read more →</a></div></article>`;
const cta=`<section class="band"><div class="wrap" style="text-align:center"><h2>Let’s talk</h2><p>Questions, bookings or enquiries. We’d love to hear from you.</p><a class="btn" href="contact.html">Contact us</a> <a class="btn alt" href="booking.html">Book a table</a></div></section>`;
const nf=(a,b)=>({t:"Not found – Little Lemon",h:`<section><div class="wrap article"><h1>Not found</h1><p>We couldn’t find that ${a}.</p><a class="btn" href="${b}">Go back</a></div></section>`});

// ===== pages =====
const pages={
home:()=>({t:"Little Lemon – Restaurant",h:`
<section><div class="wrap hero"><div><p class="eyebrow">Welcome</p><h1>Little Lemon</h1><p>[Short supporting description of the restaurant to be supplied.]</p>
<p style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="menu.html">Explore Our Menu</a><a class="btn alt" href="booking.html">Book a Table</a></p></div>${img("Hero food photograph","tall")}</div></section>
<section class="band"><div class="wrap two"><div><h2>Our story</h2><p>[Brand introduction, food philosophy and customer experience to be supplied.]</p><a href="about.html">About Little Lemon →</a></div>${img("Restaurant interior")}</div></section>
<section><div class="wrap"><div class="sec-head"><h2>Featured menu</h2><a href="menu.html">See full menu →</a></div><div class="grid">${PRODUCTS.slice(0,3).map(card).join("")}</div></div></section>
<section class="band"><div class="wrap"><h2>Services</h2><div class="grid">${SERVICES.map(s=>`<article class="card"><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p><a href="services.html">Learn more →</a></article>`).join("")}</div></div></section>
<section><div class="wrap"><div class="sec-head"><h2>From the journal</h2><a href="blog.html">All articles →</a></div><div class="grid">${POSTS.map(postCard).join("")}</div></div></section>${cta}`}),

about:()=>({t:"About – Little Lemon",h:`<section><div class="wrap two"><div><p class="eyebrow">About</p><h1>The Little Lemon story</h1><p>[History, mission, values and food philosophy to be supplied by the restaurant.]</p></div>${img("Restaurant photography")}</div></section>${cta}`}),

menu:()=>({t:"Menu – Little Lemon",h:`<section><div class="wrap"><p class="eyebrow">Menu</p><h1>Our food</h1><div class="filters" id="flt" role="group" aria-label="Filter by category"></div><div class="grid" id="pg"></div></div></section>${cta}`,after(){
 let cur="All";const f=$("#flt"),g=$("#pg");const draw=()=>{f.innerHTML=["All",...CATS].map(c=>`<button aria-pressed="${c===cur}" data-c="${esc(c)}">${esc(c)}</button>`).join("");g.innerHTML=PRODUCTS.filter(p=>cur==="All"||p.c===cur).map(card).join("")};
 f.onclick=e=>{const c=e.target.dataset.c;if(c){cur=c;draw()}};draw()}}),

item:()=>{const p=PRODUCTS.find(x=>x.id==qs("id"));if(!p)return nf("menu item","menu.html");
 return{t:p.n+" – Little Lemon",h:`<section><div class="wrap"><p class="crumb"><a href="menu.html">Menu</a> / ${esc(p.c)} / ${esc(p.n)}</p>
<div class="detail">${img(p.n,"tall")}<div><span class="tag">${esc(p.c)}</span><h1 style="margin-top:10px">${esc(p.n)}</h1><p>${esc(p.d)}</p><p class="price">${m(p.p)}</p>
<p><label style="display:inline-grid">Quantity<span class="qty"><button type="button" id="mn" aria-label="Decrease">−</button><input id="q" type="number" value="1" min="1" max="20" inputmode="numeric"><button type="button" id="pl" aria-label="Increase">+</button></span></label></p>
<p style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="addq">Add to cart</button><a class="btn alt" href="cart.html">View cart</a></p></div></div></div></section>
<section class="band"><div class="wrap"><h2>You may also like</h2><div class="grid">${PRODUCTS.filter(x=>x.id!==p.id).slice(0,3).map(card).join("")}</div></div></section>`,after(){
 const q=$("#q"),n=()=>Math.max(1,Math.min(20,parseInt(q.value)||1));
 $("#mn").onclick=()=>q.value=Math.max(1,n()-1);$("#pl").onclick=()=>q.value=Math.min(20,n()+1);
 $("#addq").onclick=()=>{add(p.id,n());toast(n()+" added to cart")}}}},

services:()=>({t:"Services – Little Lemon",h:`<section><div class="wrap"><p class="eyebrow">Services</p><h1>How we serve you</h1><div class="grid">${SERVICES.map(s=>`<article class="card">${img(s.t)}<h3>${esc(s.t)}</h3><p>${esc(s.d)}</p><div class="acts"><a class="btn alt" href="contact.html">Enquire</a></div></article>`).join("")}</div></div></section>${cta}`}),

blog:()=>({t:"Blog – Little Lemon",h:`<section><div class="wrap"><p class="eyebrow">Journal</p><h1>Updates &amp; stories</h1><div class="grid">${POSTS.map(postCard).join("")}</div></div></section>${cta}`}),

post:()=>{const p=POSTS.find(x=>x.id==qs("id"));if(!p)return nf("article","blog.html");
 return{t:p.t+" – Little Lemon",h:`<section><div class="wrap article"><a href="blog.html">← Back to blog</a><h1 style="margin-top:16px">${esc(p.t)}</h1><p class="ph-note">${esc(p.date)}</p>${img(p.t,"tall")}<div style="margin-top:20px">${p.body.map(x=>`<p>${esc(x)}</p>`).join("")}</div></div></section>
<section class="band"><div class="wrap"><h2>Related articles</h2><div class="grid">${POSTS.filter(x=>x.id!==p.id).map(postCard).join("")}</div></div></section>`}},

cart:()=>({t:"Cart – Little Lemon",h:`<section><div class="wrap"><p class="eyebrow">Cart</p><h1>Your order</h1><div id="cv"></div></div></section>`,after(){
 const v=$("#cv");const draw=()=>{const rs=rows();
  if(!rs.length){v.innerHTML=`<p>Your cart is empty.</p><a class="btn" href="menu.html">Browse the menu</a>`;return}
  v.innerHTML=`<div class="cols"><div class="list">${rs.map(r=>`<div class="row">${img(r.p.n)}<div><h3><a href="item.html?id=${r.p.id}" style="text-decoration:none">${esc(r.p.n)}</a></h3><p class="ph-note" style="margin:0">${m(r.p.p)} each</p><button class="rm" data-q="${r.p.id}|0">Remove</button></div>
<div><span class="qty"><button aria-label="Decrease" data-q="${r.p.id}|-1">−</button><span>${r.q}</span><button aria-label="Increase" data-q="${r.p.id}|1">+</button></span> <strong>${m(r.p.p*r.q)}</strong></div></div>`).join("")}</div>
<aside class="sum"><h3>Summary</h3>${lines(rs)}<div class="tot"><span>Total</span><span>${m(total())}</span></div><a class="btn" href="checkout.html">Checkout</a><a class="btn alt" href="menu.html">Add more</a></aside></div>`};
 v.onclick=e=>{const b=e.target.closest("[data-q]");if(!b)return;const[id,d]=b.dataset.q.split("|"),c=load();
  if(d==="0")delete c[id];else{c[id]=(c[id]||0)+ +d;if(c[id]<1)delete c[id];if(c[id]>20)c[id]=20}save(c);badge();draw()};draw()}}),

checkout:()=>({t:"Checkout – Little Lemon",h:`<section><div class="wrap"><p class="eyebrow">Checkout</p><h1>Almost there</h1>${rows().length?`<p class="msg ok">Demo checkout: no payment is taken and no order is sent.</p><br><div class="cols"><form id="ck" novalidate>
${F("Full name","name","text",1,'autocomplete="name"')}${F("Email address","email","email",1,'autocomplete="email"')}${F("Phone","phone","tel",1,'autocomplete="tel"')}
${S("Order type","type",["Pickup","Delivery"])}${F("Delivery address (if delivery)","address","text",0,'autocomplete="street-address"')}${T("Order notes (optional)","notes",0)}${formEnd("Place demo order")}</form>
<aside class="sum"><h3>Your order</h3>${lines(rows())}<div class="tot"><span>Total</span><span>${m(total())}</span></div><a href="cart.html">Edit cart</a></aside></div>`:`<p>Your cart is empty.</p><a class="btn" href="menu.html">Browse the menu</a>`}</div></section>`,after(){
 if(!$("#ck"))return;
 bind("#ck",{demo:1,done(d){const rs=rows(),t=total(),ref="LL-"+Math.random().toString(36).slice(2,8).toUpperCase();save({});badge();
  $("#app").innerHTML=`<section><div class="wrap article"><p class="eyebrow">Order received (demo)</p><h1>Thank you, ${esc(d.name)}</h1><p>Order reference <strong>${ref}</strong>. This was a demo, so no payment was taken and nothing was sent to the restaurant.</p><div class="sum" style="position:static">${lines(rs)}<div class="tot"><span>Total</span><span>${m(t)}</span></div></div><p><a class="btn" href="index.html">Back to home</a></p></div></section>`;window.scrollTo(0,0)}})}}),

booking:()=>{const today=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
 return{t:"Book a table – Little Lemon",h:`<section><div class="wrap two"><div><p class="eyebrow">Reservations</p><h1>Book a table</h1><p>[Booking policy to be supplied.]</p><p><strong>Hours:</strong> ${val(SITE.hours,"Opening hours")}<br><strong>Phone:</strong> ${phoneL()}</p></div>
<form id="bk" novalidate>${F("Full name","name","text",1,'autocomplete="name"')}${F("Email address","email","email",1,'autocomplete="email"')}${F("Phone","phone","tel",1,'autocomplete="tel"')}
${F("Date","date","date",1,`min="${today}"`)}${F("Time","time","time")}${S("Guests","guests",["1","2","3","4","5","6","7","8","9","10"])}${T("Special requests (optional)","message",0)}${formEnd("Request booking")}</form></div></section>`,
 after(){bind("#bk",{ep:SITE.bookingEndpoint,ok:"Thank you. Your booking request has been sent. We’ll confirm by email."})}}},

contact:()=>({t:"Contact – Little Lemon",h:`<section><div class="wrap two"><div><p class="eyebrow">Contact</p><h1>Get in touch</h1>
<p><strong>Phone:</strong> ${phoneL()}<br><strong>Email:</strong> ${mailL()}<br><strong>Address:</strong> ${val(SITE.address,"Address")}<br><strong>Hours:</strong> ${val(SITE.hours,"Opening hours")}</p><p>${socials()}</p></div>
<form id="cf" novalidate>${F("Full name","name","text",1,'autocomplete="name"')}${F("Email address","email","email",1,'autocomplete="email"')}${F("Phone (optional)","phone","tel",0,'autocomplete="tel"')}
${S("Enquiry type","subject",["General enquiry","Menu question","Service enquiry","Other"])}${T("Message","message")}${formEnd("Send enquiry")}</form></div></section>`,
 after(){bind("#cf",{ep:SITE.formEndpoint,ok:"Thank you. Your enquiry has been sent."})}})
};

// ===== shell =====
const P=document.body.dataset.page,act={item:"menu",post:"blog",cart:"",checkout:""}[P]??P;
$("#hd").innerHTML=`<header><div class="wrap nav"><a class="logo" href="index.html">Little <span>Lemon</span></a><nav aria-label="Main"><ul id="menu">${NAV.map(([h,l,k])=>`<li><a href="${h}" class="${k===act?"on":""}" ${k===act?'aria-current="page"':""}>${l}</a></li>`).join("")}</ul></nav>
<div class="navr"><a class="cartl" href="cart.html" aria-label="Cart">Cart <b id="bd" hidden>0</b></a><button id="burger" aria-expanded="false" aria-controls="menu">Menu</button></div></div></header>`;
$("#ft").innerHTML=`<footer><div class="wrap"><div class="fgrid"><div><div class="logo">Little <span>Lemon</span></div><p>[Short brand description to be supplied]</p></div><div><h3>Explore</h3><ul>${NAV.map(([h,l])=>`<li><a href="${h}">${l}</a></li>`).join("")}</ul></div><div><h3>Contact</h3><ul><li>${phoneL()}</li><li>${mailL()}</li><li>${socials()}</li></ul></div></div><p class="ph-note" style="margin-top:24px">© ${new Date().getFullYear()} Little Lemon. [Placeholder: confirm legal name]</p></div></footer>`;
$("#burger").onclick=()=>{const o=$("#menu").classList.toggle("open");$("#burger").setAttribute("aria-expanded",o)};
document.addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b){add(+b.dataset.add);toast("Added to cart")}});
const pg=pages[P]();document.title=pg.t;$("#app").innerHTML=pg.h;pg.after&&pg.after();badge();
