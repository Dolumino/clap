/* Clap V5 — puts daisyUI 5 component classes on the app's elements (the app logic is unchanged).
   Runs once, then again on every re-render (MutationObserver), so dynamic screens keep the classes.
   Also: mood order badges, Seen tape counter, Surprise me reel (from V4). No slide on the main CTA. */
(function(){
"use strict";
const $=s=>document.querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const FRL=document.documentElement.lang==="fr";
const add=(el,...c)=>{for(const x of c)if(x&&!el.classList.contains(x))el.classList.add(x)};
const tog=(el,c,on)=>{if(el.classList.contains(c)!==!!on)el.classList.toggle(c,!!on)};
const pressed=el=>el.getAttribute("aria-pressed")==="true"||el.classList.contains("on");

function daisy(root){
  /* buttons: the app's variants → daisyUI variants */
  const V={filled:"btn-primary",outlined:"btn-outline",tonal:"btn-soft",text:"btn-ghost"};
  $$(".btn.filled,.btn.outlined,.btn.tonal,.btn.text",root).forEach(b=>{
    const k=Object.keys(V).find(x=>b.classList.contains(x));for(const x in V)tog(b,V[x],x===k)});
  const go=$("#go");if(go)add(go,"btn","btn-primary","btn-block");
  /* Who's watching, theme, diary range… → join */
  $$(".seg",root).forEach(s=>{add(s,"join");$$(":scope>button",s).forEach(b=>add(b,"btn","join-item"))});
  /* chips & summary chips → small buttons; picked = mustard */
  $$(".chip",root).forEach(c=>{add(c,"btn","btn-sm");tog(c,"btn-secondary",pressed(c));tog(c,"btn-soft",!pressed(c))});
  $$(".assist",root).forEach(c=>add(c,"btn","btn-sm","btn-soft"));
  /* Seen / Save actions */
  $$(".d-act",root).forEach(b=>{add(b,"btn");const list=b.matches("[data-addlist],#d-list"),on=b.classList.contains("on");
    tog(b,"btn-secondary",on&&!list);tog(b,"btn-primary",on&&list);
    const inPick=!!b.closest(".pick");tog(b,"btn-ghost",!on&&inPick&&!list);tog(b,"btn-soft",!on&&!inPick)});
  /* icon buttons → daisyUI circles; Seen = mustard, saved = rust */
  $$(".icon-btn",root).forEach(b=>{add(b,"btn","btn-circle");
    const top=!!b.closest(".topbar,.dbar");
    const seen=b.classList.contains("eye")&&b.getAttribute("aria-pressed")==="true";
    const saved=b.matches("[data-addlist]")&&/^(Saved|Dans une)/.test(b.getAttribute("aria-label")||"");
    tog(b,"btn-secondary",seen);tog(b,"btn-primary",saved);tog(b,"btn-soft",!top&&!seen&&!saved);tog(b,"btn-ghost",top)});
  /* badges */
  $$(".rtag",root).forEach(t=>add(t,"badge","badge-sm","badge-soft","badge-secondary"));
  $$(".rpct",root).forEach(t=>add(t,"badge","badge-sm","badge-soft","badge-primary"));
  $$(".match",root).forEach(t=>add(t,"badge","badge-neutral"));
  $$(".seen-tag",root).forEach(t=>add(t,"badge","badge-sm","badge-secondary"));
  /* match ring → radial progress */
  $$(".pick .pct:not(.radial-progress)",root).forEach(p=>{const n=(p.textContent.match(/\d+/)||["0"])[0];
    p.setAttribute("aria-label",p.textContent.trim());p.setAttribute("role","progressbar");p.setAttribute("aria-valuenow",n);
    add(p,"radial-progress");p.style.setProperty("--value",n);p.innerHTML=`<span aria-hidden="true"><b>${n}</b><small>${FRL?"accord":"match"}</small></span>`});
  /* inputs, range, cards, toasts */
  $$(".searchbar",root).forEach(l=>add(l,"input"));
  const fame=$("#fame");if(fame)add(fame,"range","range-secondary","range-sm");
  $$(".lcard",root).forEach(c=>add(c,"card"));
  const sn=$(".snack");if(sn)add(sn,"alert");
  $$(".upd-go").forEach(b=>add(b,"btn","btn-secondary","btn-sm"));
  /* tab bar → dock */
  const nav=$("#navbar");if(nav){add(nav,"dock");$$(".nav-item",nav).forEach(n=>tog(n,"dock-active",n.getAttribute("aria-current")==="page"))}
}
let queued=false;
const run=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;mo.disconnect();daisy(document);moods();tape();watch()})};
const mo=new MutationObserver(run);
const watch=()=>mo.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["aria-pressed","aria-current","class","aria-label"]});

/* mood order badges (1, 2, 3) */
let order=[];
function moods(){
  const on=$$("[data-mood]").filter(b=>b.getAttribute("aria-pressed")==="true").map(b=>b.dataset.mood);
  order=order.filter(k=>on.includes(k));on.forEach(k=>{if(!order.includes(k))order.push(k)});
  $$("[data-mood]").forEach(b=>{const i=order.indexOf(b.dataset.mood);if(i<0){if(b.hasAttribute("data-order"))b.removeAttribute("data-order")}else if(b.dataset.order!==String(i+1))b.dataset.order=i+1});
}
/* Seen total as a tape counter */
function tape(){const n=$(".seen-num:not([data-tape])");if(!n)return;
  const v=String(parseInt(n.textContent,10)||0),pad=v.padStart(3,"0");n.dataset.tape="1";
  n.innerHTML=[...pad].map((d,i)=>`<b class="${i<pad.length-v.length?"dim":""}">${d}</b>`).join("")}
/* Surprise me reel */
const sh=$("#shuffle");
if(sh)new MutationObserver(()=>sh.classList.toggle("rolling",sh.disabled)).observe(sh,{attributes:true,attributeFilter:["disabled"]});

daisy(document);moods();tape();watch();
})();
