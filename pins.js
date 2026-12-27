"use strict";
// Public Pinterest pins reviewed in the Nigerian menswear search.
const pins=[
 ["4594164300345944192","White men’s Dashiki","dashiki white embroidered nigeria native"],
 ["989877193114208306","Adire Danshiki look","adire dashiki danshiki nigeria native"],
 ["837388124509990749","Ankara outfit","ankara nigeria native"],
 ["1135118281121610142","Ankara two-piece outfit","ankara nigeria native modern"],
 ["1077345542110758471","Black Buba and Sokoto","black buba sokoto nigeria native"],
 ["1135259018631394004","Red native outfit","red buba sokoto nigeria native senator"],
 ["4598456831020481408","Yellow Aso Oke Agbada","aso oke agbada yellow wedding groom nigeria native"],
 ["4601693769770473344","Blue Aso Oke Agbada","aso oke agbada blue buba sokoto fila embroidered wedding nigeria native"],
 ["816347870043056910","Purple Aso Oke for men","aso oke agbada purple lilac black nigeria native"],
 ["1079245498214434568","Aso Oke Agbada and Sokoto","aso oke agbada buba sokoto nigeria native"],
 ["780882022903035227","Brown men’s kaftan","kaftan senator brown nigeria native"],
 ["614530311678457903","White men’s kaftan","kaftan senator white nigeria native"],
 ["761952830751429992","White Nigerian kaftan","kaftan senator white nigeria native"],
 ["927319379553618322","Sage green Nigerian kaftan","kaftan green sage nigeria native"],
 ["4594093903306575424","Sky blue senator outfit","kaftan senator blue sky embroidered wedding nigeria native"],
 ["290130401012603079","Teal green Agbada","agbada teal green kaftan nigeria native"],
 ["1120551951070587262","Men’s senator outfit","senator kaftan nigeria native"],
 ["4599723403983890496","White Nigerian Agbada","agbada kaftan white embroidered nigeria native"],
 ["860961653812219220","Emerald green Agbada","agbada kaftan green emerald nigeria native"],
 ["4591771775851378240","Navy men’s senator","senator kaftan agbada navy blue wedding nigeria native"],
 ["4597542033718636096","Nigerian embroidered Agbada","agbada kaftan embroidered wedding nigeria native"],
 ["4609786172703652416","White native Agbada","agbada kaftan white embroidered nigeria native"]
];
const params=new URLSearchParams(location.search);
const q=(params.get("q")||"").toLowerCase();
const ids=(params.get("ids")||"").split(",").filter(Boolean);
let saved=new Set((params.get("saved")||"").split(",").filter(Boolean));
const aliases={nigerian:"nigeria",mens:"",men:"",male:"",menswear:"",outfit:"",outfits:"",wear:"",fashion:"",traditional:"",style:"",styles:"",design:"",designs:"",perfect:"",latest:"",s:""};
const words=q.replace(/[^a-z0-9 ]/g," ").split(/\s+/).map(w=>Object.hasOwn(aliases,w)?aliases[w]:w).filter(Boolean);
const matching=pins.filter(([id,title,tags])=>ids.length?ids.includes(id):words.every(w=>(tags+" "+title.toLowerCase()).includes(w)));
if(ids.length)for(const id of ids){if(!matching.some(p=>p[0]===id)&&/^\d{10,25}$/.test(id))matching.push([id,"Men’s native outfit",""])}
const root=document.getElementById("pins");
matching.forEach(([id,title])=>{
 const cell=document.createElement("div");cell.className="pin";
 const a=document.createElement("a");a.href="https://www.pinterest.com/pin/"+id+"/";a.dataset.pinDo="embedPin";a.textContent=title+" · Pinterest";a.target="_blank";cell.append(a);
 const b=document.createElement("button");b.className="pin-save";b.dataset.id=id;
 function update(){b.textContent=saved.has(id)?"✓ Saved":"♡ Save to Style House";b.setAttribute("aria-pressed",String(saved.has(id)))}
 b.addEventListener("click",()=>parent.postMessage({type:"mhaad-pin-save",id,title},"*"));update();
 window.addEventListener("message",e=>{if(e.source===parent&&e.data?.type==="mhaad-pin-saved"){saved=new Set(e.data.ids||[]);update()}});
 cell.append(b);root.append(cell);
});
function report(){parent.postMessage({type:"mhaad-pin-height",height:Math.ceil(root.getBoundingClientRect().height)+4},"*")}
new ResizeObserver(report).observe(root);window.addEventListener("load",report);report();
