// Minimal static server for local play: `npm start`. Binds to this machine only.
import http from "node:http";
import {readFile} from "node:fs/promises";
import {extname,join,normalize,sep} from "node:path";
import {fileURLToPath} from "node:url";
const ROOT=fileURLToPath(new URL("..",import.meta.url));
const TYPES={".html":"text/html; charset=utf-8",".mjs":"text/javascript",".js":"text/javascript",".json":"application/json",".css":"text/css"};
const PUBLIC=["index.html","src","vendor","data"];
export function serve(port=8000){
  const server=http.createServer(async (req,res)=>{
    let path;
    try{path=normalize(decodeURIComponent(new URL(req.url,"http://x").pathname)).replace(/^[/\\]+/,"")||"index.html"}catch{path=""}
    if(!PUBLIC.includes(path.split(sep)[0])){res.writeHead(404).end();return}
    try{const body=await readFile(join(ROOT,path));res.writeHead(200,{"content-type":TYPES[extname(path)]??"application/octet-stream","cache-control":"no-cache"}).end(body)}
    catch{res.writeHead(404).end()}
  });
  return new Promise((ok,no)=>server.once("error",no).listen(port,"127.0.0.1",()=>ok(server)));
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT)||8000;
  await serve(port);console.log(`Time Warp : http://localhost:${port}`);
}
