/* Clap V4 — interactions layered on the V1 app (no app logic changed).
   1. Slide to clap: replaces the Find films button. Drag the clapperboard to the end to start the search.
      Keyboard: Enter / Space. A plain tap only nudges the knob to show the gesture.
   2. Mood order badges (1, 2, 3) in the order you picked them.
   3. Seen counter shown as a tape counter (007).
   4. Surprise me: the icon rolls like a reel while it works. */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const FRL=document.documentElement.lang==="fr";
const T=FRL?{slide:"Glisse pour clapper",go:"Clap ! Lecture…",aria:"Lancer la recherche : glisse le clap vers la droite, ou appuie sur Entrée"}
          :{slide:"Slide to clap",go:"Clap! Rolling…",aria:"Find films: slide the clapper to the right, or press Enter"};
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 1. Slide to clap ---------- */
const go=$("#go");
if(go){
  const bar=go.parentElement;
  const c=document.createElement("div");
  c.className="clap";c.setAttribute("role","button");c.tabIndex=0;c.setAttribute("aria-label",T.aria);c.setAttribute("data-notr","");
  c.innerHTML=`<span class="fill"></span><span class="trk"></span><span class="lbl"><span class="t">${T.slide}</span><span class="ff" aria-hidden="true"><i></i><i></i><i></i></span></span>
    <span class="knob" aria-hidden="true"><span class="clapper"><span class="base"></span><span class="arm"></span></span></span>`;
  bar.appendChild(c);
  const knob=c.querySelector(".knob"),arm=c.querySelector(".arm"),fill=c.querySelector(".fill"),lbl=c.querySelector(".lbl"),txt=c.querySelector(".t");
  const sync=()=>{const off=go.hidden;c.classList.toggle("off",off);c.setAttribute("aria-disabled",off);};
  new MutationObserver(sync).observe(go,{attributes:true,attributeFilter:["hidden"]});sync();
  let x0=0,dx=0,max=0,drag=false,moved=false,busy=false;
  const set=(p)=>{knob.style.transform=`translateX(${p*max}px)`;fill.style.transform=`scaleX(${p})`;arm.style.transform=`rotate(${-18-30*p}deg)`;lbl.style.opacity=String(1-p*.8)};
  const reset=()=>{knob.style.transition=fill.style.transition=arm.style.transition=lbl.style.transition=reduce?"none":"transform .38s cubic-bezier(.3,.6,.15,1),opacity .3s";
    set(0);setTimeout(()=>{knob.style.transition=fill.style.transition=arm.style.transition=lbl.style.transition="";txt.textContent=T.slide;busy=false},400)};
  const fire=()=>{if(busy||go.hidden)return;busy=true;max=c.clientWidth-knob.offsetWidth-2*knob.offsetLeft;
    knob.style.transition=fill.style.transition="transform .22s cubic-bezier(.3,.6,.15,1)";set(1);
    setTimeout(()=>{arm.style.transition="transform .12s ease-in";arm.style.transform="rotate(0deg)";txt.textContent=T.go;lbl.style.opacity="1";c.classList.remove("snap");void c.offsetWidth;c.classList.add("snap");
      try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}
      setTimeout(()=>{go.click();setTimeout(reset,500)},260)},220)};
  c.addEventListener("pointerdown",e=>{if(go.hidden||busy)return;drag=true;moved=false;x0=e.clientX;max=c.clientWidth-knob.offsetWidth-2*knob.offsetLeft;
    knob.style.transition=fill.style.transition=arm.style.transition=lbl.style.transition="none";try{c.setPointerCapture(e.pointerId)}catch(_){}});
  c.addEventListener("pointermove",e=>{if(!drag)return;dx=Math.max(0,Math.min(max,e.clientX-x0));if(dx>6)moved=true;set(dx/max)});
  const end=()=>{if(!drag)return;drag=false;
    if(moved&&dx/max>.8){fire()}
    else{reset();if(!moved){c.classList.remove("nudge");void c.offsetWidth;c.classList.add("nudge")}}
    dx=0};
  c.addEventListener("pointerup",end);c.addEventListener("pointercancel",end);
  c.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fire()}});
}

/* ---------- 2. Mood order badges ---------- */
let order=[];
const moodSync=()=>{
  const on=[...document.querySelectorAll("[data-mood]")].filter(b=>b.getAttribute("aria-pressed")==="true").map(b=>b.dataset.mood);
  order=order.filter(k=>on.includes(k));on.forEach(k=>{if(!order.includes(k))order.push(k)});
  document.querySelectorAll("[data-mood]").forEach(b=>{const i=order.indexOf(b.dataset.mood);if(i<0)b.removeAttribute("data-order");else if(b.dataset.order!==String(i+1))b.dataset.order=i+1});
};
const moods=$("#moods");
if(moods)new MutationObserver(moodSync).observe(moods,{subtree:true,attributes:true,attributeFilter:["aria-pressed"],childList:true});

/* ---------- 3. Seen tape counter ---------- */
const lists=$("#v-lists");
const tape=()=>{const n=lists&&lists.querySelector(".seen-num:not([data-tape])");if(!n)return;
  const v=String(parseInt(n.textContent,10)||0),pad=v.padStart(3,"0");n.dataset.tape="1";
  n.innerHTML=[...pad].map((d,i)=>`<b class="${i<pad.length-v.length?"dim":""}">${d}</b>`).join("")};
if(lists)new MutationObserver(tape).observe(lists,{childList:true,subtree:true});

/* ---------- 5. Match ring on Tonight's pick ---------- */
const res=$("#v-results");
const ring=()=>{const p=res&&res.querySelector(".pick .pct:not([data-ring])");if(!p)return;
  const n=(p.textContent.match(/\d+/)||["0"])[0];p.dataset.ring="1";p.style.setProperty("--p",n);p.setAttribute("aria-label",p.textContent.trim());
  p.innerHTML=`<span class="rin" aria-hidden="true"><b>${n}</b><small>${FRL?"accord":"match"}</small></span>`};
if(res)new MutationObserver(ring).observe(res,{childList:true,subtree:true});

/* ---------- 4. Surprise me reel ---------- */
const sh=$("#shuffle");
if(sh)new MutationObserver(()=>sh.classList.toggle("rolling",sh.disabled)).observe(sh,{attributes:true,attributeFilter:["disabled"]});
})();
