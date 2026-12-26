import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import handler from '../api/ferro.js';
const root=process.cwd();
const types={'.woff2':'font/woff2','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json'};
http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');if(url.pathname==='/api/ferro'){let body='';for await(const part of req)body+=part;return handler({...req,method:req.method,query:Object.fromEntries(url.searchParams),body:body?JSON.parse(body):{},headers:req.headers,socket:req.socket},{setHeader:(...a)=>res.setHeader(...a),status(n){res.statusCode=n;return this},json(j){res.end(JSON.stringify(j));return this}})}let p=url.pathname==='/'?'/index.html':url.pathname;if(!path.extname(p))p+='.html';const file=path.join(root,'dist',p);if(!file.startsWith(path.join(root,'dist')+path.sep)){res.statusCode=403;return res.end()}const content=await fs.readFile(file);res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(content)}catch{res.statusCode=404;res.end('Not found')}}).listen(4173,()=>console.log('FERRO demo on http://localhost:4173'));
