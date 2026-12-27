"use strict";
const $=id=>document.getElementById(id);
const styles=["Agbada","Senator","Kaftan","Ankara","Dashiki","Adire","Buba & Sokoto"];
const stylePatterns=[
 ["Agbada",/\bagbada\b/i],["Senator",/\bsenators?\b/i],
 ["Kaftan",/\b(kaftans?|caftans?)\b/i],["Ankara",/\bankara\b/i],
 ["Dashiki",/\bdashikis?\b/i],["Adire",/\badi?re\b/i],
 ["Buba & Sokoto",/\b(buba|sokoto)\b/i]
];
let style="Agbada", color="", term="Agbada", mode="live", page=1, items=[], saved=[], run=0, loading=false, canMore=false, toastTimer, brave=false, source="Photos";
let variant=0, emptyPages=0, baseQuery="", seen=new Set();
const relatedTerms=["Nigerian wedding","Nigerian embroidered","Nigerian traditional menswear","Nigerian designer","African menswear"];
const platforms={TikTok:"tiktok.com",Instagram:"instagram.com",Pinterest:"pinterest.com"};
const brands=[
 ["FAWLUX","Lagos · Bespoke native wear","https://fawlux.com.ng/"],
 ["LAYI","African luxury menswear","https://layiojomo.com/"],
 ["Kenavid Couture","Bespoke male fashion","https://www.kenavidcouture.com/"],
 ["NWOKÉ","Abuja · Made-to-measure menswear","https://wearnwoke.com/"],
 ["Frankie Styles","Nigerian bespoke fashion","https://frankiestylesng.com/"],
 ["Ugo Monye","Designer profile · African menswear","https://hautefashionafrica.com/directory/designer/ugo-monye/"]
];
const publicExamples={
 TikTok:[
  ["Men’s black Agbada set","Agbada","https://shop.tiktok.com/us/pdp/agbada-set-black-premium-wool-traditional-3-piece-by-traditional-trims/1729404211293884755"],
  ["Ivory Nigerian senator kaftan","Kaftan Senator","https://shop.tiktok.com/us/pdp/traditional-nigerian-mens-kaftan-set-ivory-white-gold/1732869616015545114"],
  ["Purple embroidered Agbada set","Agbada","https://shop.tiktok.com/us/pdp/bariga-light-purple-embroidered-agbada-set-for-men-silk-cotton/1732873863141757722"]
 ],
 Instagram:[["Ugo Monye · Instagram profile","Agbada Kaftan","https://www.instagram.com/ugomonye.official/"]]
};
function platformUrl(platform,q){
 if(platform==="TikTok")return "https://www.tiktok.com/search?q="+encodeURIComponent(q);
 if(platform==="Pinterest")return "https://www.pinterest.com/search/pins/?q="+encodeURIComponent(q);
 return "https://www.google.com/search?q="+encodeURIComponent("site:instagram.com "+q);
}
function externalLink(label,url){
 const a=node("a","",label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;
}
function sourceNavigation(){
 const nav=$("sourceNav");nav.replaceChildren();
 ["Photos","Designers","TikTok","Instagram","Pinterest"].forEach(s=>{
  const b=node("button",source===s&&mode!=="saved"?"selected":"",s);
  b.setAttribute("aria-pressed",String(source===s&&mode!=="saved"));
  b.onclick=()=>{source=s;search()};nav.append(b);
 });
}
function pinterestGallery(){
 const q=currentQuery();
 const relevant=/agbada|kaftan|caftan|senator|ankara|dashiki|adire|buba|sokoto/i.test(q);
 const section=$("pinSection"), frame=$("pinFrame");
 section.hidden=!relevant||excludedStyle(q)||mode==="saved"||source!=="Photos";
 if(!section.hidden){
  const url="pins.html?q="+encodeURIComponent(q)+"&saved="+encodeURIComponent(saved.filter(p=>p.pinId).map(p=>p.pinId).join(","));
  section.querySelector(".pin-label").textContent="PINTEREST OUTFIT INSPIRATION";
  if(frame.getAttribute("src")!==url){frame.style.height="440px";frame.src=url}
 }
}
window.addEventListener("message",e=>{
 if(e.source!==$("pinFrame").contentWindow)return;
 if(e.data?.type==="mhaad-pin-save"&&/^\d{10,25}$/.test(e.data.id||"")){
  const id=e.data.id;
  const p={id:"pin:"+id,pinId:id,menOnly:true,title:String(e.data.title||"Men’s native outfit").slice(0,100),provider:"Pinterest",url:"https://www.pinterest.com/pin/"+id+"/"};
  toggle(p);
  if(mode==="saved")showSaved();
  else e.source.postMessage({type:"mhaad-pin-saved",ids:saved.filter(x=>x.pinId).map(x=>x.pinId)},"*");
 }
 if(e.data?.type==="mhaad-pin-height"&&Number.isFinite(e.data.height)){
  $("pinSection").hidden=e.data.height<=10;
  $("pinFrame").style.height=Math.max(120,Math.min(5000,e.data.height))+"px";
 }
});
function sourcePanel(){
 const panel=$("sourcePanel");panel.replaceChildren();panel.hidden=source==="Photos";
 if(source==="Photos")return;
 if(source==="Designers"){
  panel.append(node("h2","","Nigerian menswear designers"),node("p","","Explore these designers’ collections and search their public social posts."));
  const grid=node("div","brand-grid");
  brands.forEach(([name,desc,url])=>{
   const card=node("article","brand-card");card.append(node("strong","",name),node("p","",desc),externalLink("Collection ↗",url));
   const links=node("div","brand-links");Object.keys(platforms).forEach(p=>links.append(externalLink(p+" ↗",platformUrl(p,name+" "+currentQuery()+" men"))));
   if(name==="Ugo Monye")links.append(externalLink("Official Instagram ↗","https://www.instagram.com/ugomonye.official/"));
   card.append(links);grid.append(card);
  });panel.append(grid);return;
 }
 const q=currentQuery()+" men";
 panel.append(node("h2","","Explore "+source),node("p","",source==="Instagram"?"Search public Instagram posts through Google.":"Open the live "+source+" search for this outfit."));
 panel.append(externalLink("Search "+source+" for “"+q+"” ↗",platformUrl(source,q)));
 const examples=(publicExamples[source]||[]).filter(e=>/agbada|kaftan|senator|native/i.test(q)&&(/native/i.test(q)||e[1].split(" ").some(w=>q.toLowerCase().includes(w.toLowerCase()))));
 if(examples.length){
  panel.append(node("p","","Public links to explore"));
  const links=node("div","brand-links");examples.forEach(([label,,url])=>links.append(externalLink(label+" ↗",url)));panel.append(links);
 }
 if(!brave)panel.append(node("p","","Social photo previews require a configured web-search provider. The link opens the platform’s public results."));
}
try{saved=JSON.parse(localStorage.getItem("mhaad-live-saved")||"[]")}catch{}
function node(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x}
function toast(t){$("toast").textContent=t;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2300)}
function store(){try{localStorage.setItem("mhaad-live-saved",JSON.stringify(saved));return true}catch{toast("Browser storage is full");return false}}
function currentQuery(){return term||style||"Agbada"}
function selectedStyle(q){return stylePatterns.find(([,re])=>re.test(q))?.[0]||""}
function qualifiers(q){
 return (q.match(/\b(blue|navy|white|black|gold|green|wine|burgundy|red|cream|ivory|purple|pink|brown|grey|gray|yellow|orange|beige|teal|sage|silver|embroidered|wedding|groom|modern|plain|luxury)\b/gi)||[]).join(" ");
}
function normalizeWords(s){
 const aliases={nigerian:"nigeria",caftan:"kaftan",caftans:"kaftan",kaftans:"kaftan",senators:"senator",dashikis:"dashiki",gray:"grey",embroideries:"embroidered",embroidery:"embroidered"};
 return String(s||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").split(/\s+/).map(w=>aliases[w]||w).filter(Boolean);
}
function matchesQuery(p,q){
 const ignored=new Set(["men","mens","male","man","for","the","wear","outfit","outfits","style","styles","fashion","traditional","design","designs","and","of"]);
 const wanted=normalizeWords(q).filter(w=>!ignored.has(w));
 const found=new Set(normalizeWords(p.matchText||p.title));
 return wanted.every(w=>found.has(w));
}
function sourceLinks(){
 const q=currentQuery()+" men menswear photography";
 $("google").href="https://www.google.com/search?tbm=isch&q="+encodeURIComponent(q);
 $("pinterest").href="https://www.pinterest.com/search/pins/?q="+encodeURIComponent(q);
}
function filters(){
 $("styles").replaceChildren();$("colors").replaceChildren();
 styles.forEach(s=>{const b=node("button","pill"+(style===s&&mode==="live"?" active":""),s);b.setAttribute("aria-pressed",String(style===s&&mode==="live"));b.onclick=()=>{const extra=qualifiers(term);style=s;term=[s,extra].filter(Boolean).join(" ");$("query").value=term;search()};$("styles").append(b)});
 const visibleSaved=saved.filter(p=>!excludedStyle(p.title)&&(p.menOnly||maleFashion(p.title))).length;
 $("count").textContent=visibleSaved?"("+visibleSaved+")":"";
}
function maleFashion(text){
 const t=String(text||"").toLowerCase().replace(/_/g," ");
 return /\b(men|mens|man|male|menswear|gents|gentleman|gentlemen|groom|grooms|boys|boy)\b/i.test(t)
 && !/\b(women|womens|woman|female|ladies|lady|girl|girls|bride|bridal|womenswear)\b/i.test(t) && !excludedStyle(t);
}
function excludedStyle(text){return /\b(isi[\s-]*agu|baba[\s-]*riga|babban[\s-]*riga|kente|bubu|boubou)\b/i.test(String(text||"").replace(/_/g," "))}
function plain(html){const d=new DOMParser().parseFromString(html||"","text/html");return d.body.textContent.trim()}
function webUrl(s){try{const u=new URL(s);return ["https:","http:"].includes(u.protocol)?u.href:""}catch{return ""}}
async function json(url,signal){const r=await fetch(url,{signal});if(!r.ok)throw Error("Request failed");return r.json()}
async function openverse(q,p,signal){
 const u=new URL("https://api.openverse.org/v1/images/");
 u.search=new URLSearchParams({q:q+" men",page:String(p),page_size:"20",category:"photograph",license:"cc0,by,by-sa,pdm",mature:"false","unstable__sort_by":"indexed_on","unstable__sort_dir":"desc"});
 const data=await json(u,signal);
 return {rows:(data.results||[]).filter(x=>maleFashion([x.title,...(x.tags||[]).map(t=>t.name)].join(" "))).map(x=>({menOnly:true,matchText:[x.title,...(x.tags||[]).map(t=>t.name)].join(" "),id:"ov:"+x.id,src:webUrl(x.thumbnail||x.url),title:x.title||"Fashion photograph",url:webUrl(x.foreign_landing_url),credit:x.creator||"Openverse contributor",license:(x.license||"").toUpperCase(),licenseUrl:webUrl(x.license_url),provider:"Openverse",ratio:x.width&&x.height?x.width/x.height:.8})),more:p<(data.page_count||1)};
}
async function commons(q,p,signal){
 const u=new URL("https://commons.wikimedia.org/w/api.php");
 u.search=new URLSearchParams({action:"query",format:"json",origin:"*",generator:"search",gsrsearch:q+" men filetype:bitmap",gsrnamespace:"6",gsrlimit:"20",gsrsort:"create_timestamp_desc",gsroffset:String((p-1)*20),prop:"imageinfo",iiprop:"url|extmetadata|size|mime",iiurlwidth:"700"});
 const data=await json(u,signal);
 const rows=Object.values(data.query?.pages||{}).sort((a,b)=>(a.index||0)-(b.index||0)).flatMap(x=>{
  const i=x.imageinfo?.[0], m=i?.extmetadata;if(!i||!m||!/^image\/(jpeg|png|webp)/i.test(i.mime||""))return [];
  const description=plain(m.ImageDescription?.value)+" "+plain(m.Categories?.value);
  if(!maleFashion(x.title+" "+description))return [];
  const lic=plain(m.LicenseShortName?.value);
  if(!/^(CC BY(?:-SA)?(?:\s|$)|CC0|Public domain|PD\b)/i.test(lic))return [];
  return [{menOnly:true,matchText:x.title+" "+description,id:"wc:"+x.pageid,src:webUrl(i.thumburl||i.url),title:x.title.replace(/^File:/,"").replace(/\.[^.]+$/,"").replace(/_/g," "),url:webUrl(i.descriptionurl),credit:plain(m.Artist?.value)||"Wikimedia contributor",license:lic,licenseUrl:webUrl(m.LicenseUrl?.value),provider:"Wikimedia Commons",ratio:i.thumbwidth&&i.thumbheight?i.thumbwidth/i.thumbheight:.8}];
 });
 return {rows,more:!!data.continue};
}
async function wide(q,p,signal){
 const data=await json("/api/images?q="+encodeURIComponent(q)+"&page="+p+"&source="+encodeURIComponent(source),signal);
 return {rows:(data.results||[]).filter(x=>maleFashion(x.title)).map(x=>({menOnly:true,id:"web:"+x.url,src:webUrl(x.thumbnail?.src),title:x.title||"Fashion picture",url:webUrl(x.url),credit:x.source||"Web source",license:"Check source for usage rights",provider:"Web search",ratio:x.thumbnail?.width&&x.thumbnail?.height?x.thumbnail.width/x.thumbnail.height:.8})),more:false};
}
function ncols(){return innerWidth<=520?2:innerWidth<=780?3:innerWidth<=1100?4:5}
function tile(p){
 const t=node("article","tile"), b=node("button","tile-open"), img=node("img");
 b.type="button";b.setAttribute("aria-label","View "+p.title);img.src=p.src;img.alt=p.title;img.loading="lazy";
 img.style.aspectRatio=String(Math.min(2,Math.max(.5,p.ratio||.8)));
 img.onerror=()=>{t.remove();};b.append(img);
 const info=node("div","tile-info");info.append(node("strong","",p.title),node("small","",p.provider));b.append(info);b.onclick=()=>detail(p);t.append(b);
 const mark=node("button","bookmark"+(saved.some(s=>s.id===p.id)?" on":""),"♡");
 mark.type="button";mark.dataset.pictureId=p.id;mark.setAttribute("aria-label","Save "+p.title);mark.setAttribute("aria-pressed",String(saved.some(s=>s.id===p.id)));mark.onclick=()=>{toggle(p);if(mode==="saved")showSaved();else refreshMarks()};t.append(mark);return t;
}
function refreshMarks(){
 document.querySelectorAll(".bookmark[data-picture-id]").forEach(b=>{
  const on=saved.some(p=>p.id===b.dataset.pictureId);b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on));
 });
}
function toggle(p){
 const at=saved.findIndex(s=>s.id===p.id);if(at>=0){saved.splice(at,1);toast("Removed from saved")}else{saved.unshift(p);toast("Saved picture")}
 store();filters();
}
function render(){
 const wall=$("wall");wall.replaceChildren();const cols=Array.from({length:ncols()},()=>node("div","column"));
 items.forEach((p,i)=>cols[i%cols.length].append(tile(p)));cols.forEach(c=>wall.append(c));lastCols=cols.length;
}
function appendTiles(start){
 const cols=[...$("wall").querySelectorAll(".column")];
 if(cols.length!==ncols()){render();return}
 items.slice(start).forEach((p,i)=>cols[(start+i)%cols.length].append(tile(p)));
}
function detail(p){
 const body=$("detailBody");body.replaceChildren();const box=node("div","detail-layout"),img=node("img");img.src=p.src;img.alt=p.title;
 const copy=node("div","detail-copy");copy.append(node("h2","",p.title),node("p","",p.credit+" · "+p.provider),node("p","",p.license));
 const b=node("button","",saved.some(s=>s.id===p.id)?"Remove from saved":"Save picture");b.onclick=()=>{toggle(p);$("detail").close();if(mode==="saved")showSaved();else refreshMarks()};copy.append(b);
 if(p.url){const a=node("a","","Visit original source ↗");a.href=p.url;a.target="_blank";a.rel="noopener noreferrer";copy.append(a)}
 if(p.licenseUrl){const a=node("a","","View licence ↗");a.href=p.licenseUrl;a.target="_blank";a.rel="noopener noreferrer";copy.append(a)}
 box.append(img,copy);body.append(box);$("detail").showModal();
}
let lastCols=0, controller;
async function search(append=false){
 if(append&&loading)return;
 const ticket=++run;if(controller)controller.abort();controller=new AbortController();
 const signal=controller.signal;const q=currentQuery();mode="live";loading=true;
 if(!append){page=1;variant=0;emptyPages=0;baseQuery=q;seen=new Set();items=[];render()}else page++;
 $("retry").hidden=true;
 filters();sourceNavigation();sourcePanel();sourceLinks();$("title").textContent=q+" · Men’s styles";$("eyebrow").textContent="LIVE MEN’S FASHION DISCOVERY";
 pinterestGallery();
 if(excludedStyle(q)){
  loading=false;$("wall").hidden=true;$("more").hidden=true;$("status").textContent="";
  $("message").hidden=false;$("message").textContent="Choose another outfit style.";return;
 }
 $("sources").hidden=false;
 if(source==="Designers"||(platforms[source]&&!brave)){
  loading=false;$("wall").hidden=true;$("status").textContent="";$("more").hidden=true;return;
 }
 $("wall").hidden=false;
 $("status").textContent="Searching online…";$("message").hidden=true;$("more").hidden=true;
 const timeout=setTimeout(()=>controller?.signal===signal&&controller.abort(),18000);
 const providers=platforms[source]?[wide]:[openverse,commons];if(brave&&page===1&&source==="Photos")providers.unshift(wide);
 const requestQ=variant===0?baseQuery:baseQuery+" "+relatedTerms[variant-1];
 const results=await Promise.allSettled(providers.map(f=>f(requestQ,page,signal)));clearTimeout(timeout);
 if(ticket!==run)return;
 loading=false;
 const good=results.filter(r=>r.status==="fulfilled").map(r=>r.value);
 if(!good.length){
  if(append)page--;
  $("more").hidden=true;$("retry").hidden=false;$("retry").onclick=()=>search(append);
  $("status").textContent="Online sources temporarily unavailable";return;
 }
 const before=items.length;
 const max=Math.max(0,...good.map(g=>g.rows.length));
 for(let i=0;i<max;i++)for(const g of good){
  const p=g.rows[i];if(!p||!p.src||!p.url||!matchesQuery(p,baseQuery))continue;
  const keys=pictureKeys(p);if(keys.some(k=>seen.has(k)))continue;
  keys.forEach(k=>seen.add(k));items.push(p);
 }
 emptyPages=items.length===before?emptyPages+1:0;
 canMore=good.some(g=>g.more)&&emptyPages<3;
 if(!canMore&&variant<relatedTerms.length&&source==="Photos"){
  variant++;page=0;emptyPages=0;canMore=true;
 }
 if(append)appendTiles(before);else render();
 $("status").textContent=items.length?items.length+" indexed photos"+(good.length<providers.length?" · Some sources unavailable":""):(good.length?"":"Online photo sources unavailable");
 $("more").hidden=!canMore;
 if(!items.length&&$("pinSection").hidden&&!canMore){$("message").hidden=false;$("message").textContent="No matching photos found. Try a shorter style name."}
 requestAnimationFrame(maybeLoad);
}
function pictureKeys(p){
 let url="";try{const u=new URL(p.url);url=u.hostname.toLowerCase()+decodeURIComponent(u.pathname).toLowerCase().replace(/_/g," ");}catch{}
 const title=String(p.title||"").toLowerCase().replace(/\.(jpe?g|png|webp)$/i,"").replace(/[^a-z0-9]+/g," ").trim();
 return ["id:"+p.id,...(url?["url:"+url]:[]),...(title.length>=16?["title:"+title]:[])];
}
function maybeLoad(){
 const sentinel=$("more");
 if(mode==="live"&&!loading&&canMore&&!sentinel.hidden&&sentinel.getBoundingClientRect().top<innerHeight+900)search(true);
}
function showSaved(){
 $("pinSection").hidden=true;
 source="Photos";sourceNavigation();$("sourcePanel").hidden=true;$("wall").hidden=false;
 ++run;if(controller)controller.abort();loading=false;mode="saved";
 const visible=saved.filter(p=>!excludedStyle(p.title)&&(p.menOnly||maleFashion(p.title)));
 const pins=visible.filter(p=>p.pinId).map(p=>p.pinId);
 items=visible.filter(p=>!p.pinId);
 if(pins.length){
  const section=$("pinSection"),frame=$("pinFrame");section.hidden=false;
  section.querySelector(".pin-label").textContent="SAVED PINTEREST PICTURES";
  frame.style.height="440px";frame.src="pins.html?ids="+encodeURIComponent(pins.join(","))+"&saved="+encodeURIComponent(pins.join(","));
 }
 filters();render();$("title").textContent="Saved pictures";$("eyebrow").textContent="YOUR COLLECTION";$("status").textContent=visible.length+" saved";$("more").hidden=true;$("retry").hidden=true;$("sources").hidden=true;$("message").hidden=!!visible.length;$("message").textContent="Save a picture from the image wall to see it here.";
}
function liveSearch(){ $("sources").hidden=false;search() }
$("searchForm").onsubmit=e=>{e.preventDefault();term=$("query").value.trim();if(!term)return;style=selectedStyle(term);color="";liveSearch();window.scrollTo({top:0,behavior:"smooth"})};
$("home").onclick=e=>{e.preventDefault();style="Agbada";color="";term="Agbada";$("query").value="Agbada";liveSearch();window.scrollTo({top:0,behavior:"smooth"})};
$("saved").onclick=showSaved;$("close").onclick=()=>$("detail").close();
let scrollTick=false;
window.addEventListener("scroll",()=>{
 if(scrollTick)return;scrollTick=true;
 requestAnimationFrame(()=>{scrollTick=false;maybeLoad()});
},{passive:true});
new IntersectionObserver(()=>maybeLoad(),{rootMargin:"900px"}).observe($("more"));
window.addEventListener("resize",()=>{if(ncols()!==lastCols)render()});
if(location.protocol!=="file:")fetch("/api/config").then(r=>r.ok?r.json():{}).then(c=>{brave=!!c.brave}).catch(()=>{});
$("query").value=term;filters();liveSearch();

