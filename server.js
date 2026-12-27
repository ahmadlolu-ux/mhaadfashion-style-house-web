const http=require("node:http");
const fs=require("node:fs");
const path=require("node:path");
const port=Number(process.env.PORT||8765);
const files={"/":"index.html","/index.html":"index.html","/style.css":"style.css","/app.js":"app.js","/pins.js":"pins.js","/pictures.js":"pictures.js"};
const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8"};
http.createServer((req,res)=>{
 const file=files[new URL(req.url,"http://localhost").pathname];
 if(req.method!=="GET"||!file){res.writeHead(404);return res.end("Page not found")}
 fs.readFile(path.join(__dirname,file),(err,data)=>{
  if(err){res.writeHead(500);return res.end("Page unavailable")}
  res.writeHead(200,{"Content-Type":types[path.extname(file)],"Cache-Control":"no-store"});res.end(data)
 })
}).listen(port,"0.0.0.0",()=>console.log("Mhaadfashion Style House listening on "+port));
