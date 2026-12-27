const http=require("node:http");
const fs=require("node:fs");
const path=require("node:path");
const root=__dirname;
const port=Number(process.env.PORT||8765);
const key=process.env.BRAVE_SEARCH_API_KEY||"";
const files={"/":"index.html","/index.html":"index.html","/style.css":"style.css","/app.js":"app.js","/pins.html":"pins.html","/pins.js":"pins.js","/pins.css":"pins.css"};
function reply(res,status,data,type="application/json"){res.writeHead(status,{"Content-Type":type,"Cache-Control":"no-store"});res.end(type==="application/json"?JSON.stringify(data):data)}
http.createServer(async(req,res)=>{
 const u=new URL(req.url,"http://localhost");
 if(req.method!=="GET")return reply(res,405,{error:"Method not supported"});
 if(u.pathname==="/api/config")return reply(res,200,{brave:!!key});
 if(u.pathname==="/api/images"){
  if(!key)return reply(res,503,{error:"Web search provider is not configured"});
  const q=(u.searchParams.get("q")||"").trim().slice(0,300);
  if(!q)return reply(res,400,{error:"Search text is required"});
  try{
   const url=new URL("https://api.search.brave.com/res/v1/images/search");
   const domains={TikTok:"tiktok.com",Instagram:"instagram.com",Pinterest:"pinterest.com"};
   const domain=domains[u.searchParams.get("source")];
   url.search=new URLSearchParams({q:q+" men menswear fashion photography"+(domain?" site:"+domain:""),count:"100",safesearch:"strict"});
   const r=await fetch(url,{headers:{Accept:"application/json","X-Subscription-Token":key},signal:AbortSignal.timeout(15000)});
   if(!r.ok)return reply(res,502,{error:"Web search provider unavailable"});
   const data=await r.json();return reply(res,200,{results:data.results||[]});
  }catch{return reply(res,502,{error:"Web search provider unavailable"})}
 }
 const file=files[u.pathname];if(!file)return reply(res,404,{error:"Page not found"});
 const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8"};
 fs.readFile(path.join(root,file),(err,data)=>err?reply(res,500,{error:"File unavailable"}):reply(res,200,data,types[path.extname(file)]));
}).listen(port,process.env.PORT?"0.0.0.0":"127.0.0.1",()=>console.log("Mhaadfashion Style House listening on "+port));
