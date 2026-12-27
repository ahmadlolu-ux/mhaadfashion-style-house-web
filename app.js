"use strict";
const styles=["Agbada","Senator","Kaftan","Ankara","Dashiki","Adire","Buba & Sokoto"];
const pins=window.STYLE_PINS;
const el=id=>document.getElementById(id);
let query="Agbada",savedMode=false,selected=null;
let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem("mhaad-picture-saves")||"[]"))}catch{}
const aliases={nigerian:"nigeria",caftan:"kaftan",danshiki:"dashiki",mens:"",men:"",male:"",menswear:"",outfit:"",outfits:"",wear:"",fashion:"",style:"",styles:"",design:"",designs:"",native:"",nigeria:"",traditional:"",and:"",s:""};
function words(q){return q.toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).map(w=>Object.hasOwn(aliases,w)?aliases[w]:w).filter(Boolean)}
function matches(pin,q){const text=(pin[1]+" "+pin[2]).toLowerCase();return words(q).every(w=>text.includes(w))}
function refresh(){}
window.refreshPins=refresh;
function tile(pin,openable=true){
 const [id,title]=pin;
 const box=document.createElement("article");box.className="tile";
 const img=document.createElement("img");img.alt=title;img.loading="lazy";img.decoding="async";
 const path=window.PICTURE_PATHS[id];
 img.src="https://i.pinimg.com/736x/"+path;
 img.onerror=()=>{if(!img.dataset.fallback){img.dataset.fallback="1";img.src="https://i.pinimg.com/236x/"+path}else{img.alt="Picture unavailable"}};
 box.append(img);
 if(openable){const button=document.createElement("button");button.className="open-tile";button.setAttribute("aria-label","View "+title+" and similar outfits");button.addEventListener("click",()=>showDetail(pin));box.append(button)}
 return box
}
function render(){
 const available=pins.filter(p=>window.PICTURE_PATHS[p[0]]); const list=savedMode?available.filter(p=>saved.has(p[0])):available.filter(p=>matches(p,query));
 const gallery=el("gallery");gallery.replaceChildren(...list.map(p=>tile(p)));
 el("empty").textContent=savedMode?"No saved pictures yet. Open a picture to save it.":"No matching pictures yet. Try another style or colour.";
 el("empty").hidden=!!list.length;
 el("count").textContent=saved.size?"("+saved.size+")":"";
 el("saved").setAttribute("aria-pressed",String(savedMode));
 document.querySelectorAll("#styles button").forEach(b=>b.setAttribute("aria-pressed",String(!savedMode&&words(query).includes(b.dataset.key))));
 refresh()
}
function showDetail(pin){
 selected=pin;el("selected").replaceChildren(tile(pin,false));
 const styleNames=styles.map(s=>({s,key:words(s)})).filter(x=>x.key.every(w=>matches(pin,w)));
 const colorWords=["white","black","red","yellow","blue","purple","green","brown","navy","teal","sage","emerald","lilac"].filter(w=>matches(pin,w));
 const related=pins.filter(p=>window.PICTURE_PATHS[p[0]]&&p[0]!==pin[0]).map(p=>({p,score:styleNames.filter(x=>x.key.every(w=>matches(p,w))).length*3+colorWords.filter(w=>matches(p,w)).length})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,10).map(x=>x.p);
 el("related").replaceChildren(...related.map(p=>tile(p)));
 updateSave();if(!el("detail").open)el("detail").showModal();el("detail").scrollTop=0;refresh()
}
function updateSave(){el("detailSave").textContent=selected&&saved.has(selected[0])?"✓ Saved":"♡ Save"}
el("detailSave").onclick=()=>{if(!selected)return;const id=selected[0];saved.has(id)?saved.delete(id):saved.add(id);try{localStorage.setItem("mhaad-picture-saves",JSON.stringify([...saved]))}catch{}updateSave();render()};
el("back").onclick=el("closeBottom").onclick=()=>el("detail").close();
el("detail").addEventListener("click",e=>{if(e.target===el("detail")){const r=el("detail").getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el("detail").close()}});
el("searchForm").onsubmit=e=>{e.preventDefault();query=el("query").value.trim();savedMode=false;render()};
el("saved").onclick=()=>{savedMode=!savedMode;render()};
el("home").onclick=e=>{e.preventDefault();query="Agbada";el("query").value="";savedMode=false;render()};
styles.forEach(s=>{const b=document.createElement("button");b.textContent=s;b.dataset.key=words(s)[0];b.onclick=()=>{query=s;savedMode=false;el("query").value="";render()};el("styles").append(b)});
render();

