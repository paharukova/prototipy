(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const T=s=>window.typo?typo(s):s,rub=n=>String(n).replace(/\B(?=(\d{3})+$)/g," ");
const press=(list,on)=>list.forEach(b=>b.setAttribute("aria-pressed",b===on));
// меню
const bg=$(".burger"),nav=$("#nav");
const menu=o=>{nav.classList.toggle("open",o);bg.setAttribute("aria-expanded",o);bg.setAttribute("aria-label",o?"Закрыть меню":"Открыть меню")};
bg.onclick=()=>menu(!nav.classList.contains("open"));
nav.onclick=e=>{if(e.target.closest("a"))menu(false)};
addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});
const box=$("#doors");if(!box)return;

// дверцы
const doors=$$(".door",box);
const open=d=>doors.forEach(x=>{const on=x===d;x.classList.toggle("on",on);$("button",x).setAttribute("aria-pressed",on)});
if(!matchMedia("(prefers-reduced-motion:reduce)").matches){box.classList.add("shut");setTimeout(()=>box.classList.remove("shut"),260)}
let hov;doors.forEach(d=>{
  $("button",d).onclick=()=>open(d);
  d.onpointerenter=e=>{if(e.pointerType!=="mouse")return;clearTimeout(hov);hov=setTimeout(()=>open(d),140)};
  d.onpointerleave=()=>clearTimeout(hov);
  $("a",d).onclick=e=>{filter(e.currentTarget.dataset.cat)};
});

// цены на рулетке
const track=$("#track");let kind="kuhni",cur=null;
function show(it,b){cur=it;press($$("button:not(.tl)",track),b);
  $("#pimg").src=`img/w/${it.id}-0.webp`;$("#pimg").alt=it.t;
  $("#psum").innerHTML=(it.about?"<small>около </small>":"")+rub(it.p)+" ₽";
  $("#pt").textContent=T(it.t);$("#pm").textContent=T(it.m);$("#plike").textContent=T(it.like||"");$("#pwhen").textContent="Цена на "+it.when.replace(" ","\u00a0")+"\u00a0года.";}
function ruler(k){kind=k;const d=PRICES[k];track.innerHTML="";
  d.items.forEach(it=>{const b=document.createElement("button");b.type="button";b.style.left=(it.p/1000-d.min)/(d.max-d.min)*100+"%";
    b.setAttribute("aria-label",T(it.t)+", "+rub(it.p)+" рублей");b.innerHTML=`<span>${Math.round(it.p/1000)}</span>`;b.onclick=()=>show(it,b);track.append(b)});
  const i=1;show(d.items[i],track.children[i]);}
$$("#ptabs [data-k]").forEach(b=>b.onclick=()=>{press($$("#ptabs button"),b);ruler(b.dataset.k)});
const near=x=>{const r=track.getBoundingClientRect(),bs=$$("button:not(.tl)",track);let best=0,m=1e9;bs.forEach((b,i)=>{const c=b.getBoundingClientRect(),q=Math.abs(c.left+c.width/2-x);if(q<m){m=q;best=i}});const it=PRICES[kind].items[best];if(it!==cur)show(it,bs[best])};
let drag=false;const rl=$("#ruler");
rl.onpointerdown=e=>{drag=true;near(e.clientX)};addEventListener("pointermove",e=>{if(drag)near(e.clientX)});["pointerup","pointercancel"].forEach(n=>addEventListener(n,()=>drag=false));
rl.onkeydown=e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(!s)return;e.preventDefault();const bs=$$("button:not(.tl)",track),i=Math.max(0,Math.min(bs.length-1,PRICES[kind].items.indexOf(cur)+s));show(PRICES[kind].items[i],bs[i]);bs[i].focus()};
ruler("kuhni");
$("#pcta").onclick=()=>want("kuhnya",cur.t);

// работы
const ul=$("#works"),wl=$("#wl"),wr=$("#wr");
WORKS.forEach(w=>{const li=document.createElement("li");li.dataset.cat=w.cat;li.innerHTML=`<button type="button"><div class="ph"><img src="img/t/${w.id}.webp" alt="" loading="lazy" width="600" height="800"></div><b>${T(w.t)}</b><small>${w.d}</small></button>`;$("button",li).onclick=()=>view(w);ul.append(li)});
function arr(){wl.disabled=ul.scrollLeft<4;wr.disabled=ul.scrollLeft+ul.clientWidth>ul.scrollWidth-4}
function filter(){ul.scrollLeft=0;arr()}
const go=s=>ul.scrollBy({left:s*ul.clientWidth*.7,behavior:"smooth"});wl.onclick=()=>go(-1);wr.onclick=()=>go(1);
ul.onscroll=arr;addEventListener("resize",arr);arr();
const dlg=$("#view");let vw;
function view(w){vw=w;$("#vt").textContent=T(w.t);$("#vm").textContent=T(w.m);$("#vd").textContent=w.d;const th=$("#vth");th.innerHTML="";
  const set=(i,b)=>{$("#vimg").src=`img/w/${w.id}-${i}.webp`;$("#vimg").alt=w.t+", фото "+(i+1);press($$("button",th),b)};
  for(let i=0;i<w.n;i++){const b=document.createElement("button");b.type="button";b.setAttribute("aria-label","Фото "+(i+1));b.innerHTML=`<img src="img/w/${w.id}-${i}.webp" alt="">`;b.onclick=()=>set(i,b);th.append(b)}
  set(0,th.children[0]);dlg.showModal()}
$(".x").onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
$("#vcta").onclick=()=>{dlg.close();want("kuhnya",vw.cat==="kuhni"?vw.t:"")};

// расчёт и набросок
const form=$("#form"),len=$("#len");let like="";
function want(v,t){like=t;const r=form.elements.what&&[...form.elements.what].find(x=>x.value===v);if(r)r.checked=true;draw()}
const NAME={kuhnya:"Кухня"};
function draw(){
  const L=+len.value,v="kuhnya",txt=L.toFixed(1).replace(".",",")+" м";$("#lenO").textContent=txt;
  const S=92,W=L*S,x0=(640-W)/2,F=318,n=Math.max(2,Math.round(L/(v==="tv"?.9:.6))),m=W/n;let o="";
  const R=(x,y,w,h,k="")=>`<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${h}" ${k}/>`,H=(x,y,h)=>`<path d="M${x.toFixed(1)} ${y}v${h}" stroke-width="3"/>`;
  for(let i=0;i<n;i++){const x=x0+i*m;
    if(v==="kuhnya"){if(i===0)o+=R(x,68,m,F-68)+H(x+m-8,150,60);else{o+=R(x,68,m,76)+R(x,218,m,F-218-9);o+=i%2?`<path d="M${x.toFixed(1)} 252h${m.toFixed(1)}"/>`:H(x+m-8,230,30)}}
    }
  if(v==="kuhnya")o+=`<path d="M${(x0+m).toFixed(1)} 214h${(W-m).toFixed(1)}" stroke-width="5"/>`;
  $("#svg").innerHTML=`<g fill="none" stroke="currentColor" stroke-width="1.5">${o}<path d="M20 ${F}h600" opacity=".4"/><path d="M${x0.toFixed(1)} 340v20M${(x0+W).toFixed(1)} 340v20M${x0.toFixed(1)} 350h${W.toFixed(1)}"/></g><g transform="translate(320 350)"><rect x="-44" y="-14" width="88" height="28" fill="#282626"/><text text-anchor="middle" y="7" fill="currentColor" font-size="20" font-family="Roboto Condensed">${txt}</text></g>`;
  $("#sumup").textContent=T(NAME[v]+", "+txt+(like?". За образец взяли: "+like.charAt(0).toLowerCase()+like.slice(1)+".":". Точные размеры снимет замерщик, это бесплатно."));
}
form.oninput=e=>{if(e.target.name==="what")like="";if(e.target.name==="what"||e.target===len)draw();if(e.target.getAttribute("aria-invalid"))e.target.removeAttribute("aria-invalid")};
form.onsubmit=e=>{e.preventDefault();window.openLock()};
draw();
})();
