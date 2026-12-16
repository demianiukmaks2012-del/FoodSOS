'use strict';
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const ROOT=__dirname;
const PORT=Number(process.env.PORT||4173);
const API_KEY=process.env.FOODSOS_PARSE_API_KEY;
const API_ID='b962038c-6239-49b5-a5e2-b171455797cf';
const cache=new Map(), recent=[];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
const send=(res,status,data)=>{res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(data))};
http.createServer(async(req,res)=>{
  const url=new URL(req.url,`http://127.0.0.1:${PORT}`);
  if(req.method==='GET'&&url.pathname==='/api/status')return send(res,200,{online:true,configured:Boolean(API_KEY),provider:'Сільпо онлайн-каталог через Parse',sourceOfficial:false,cacheHours:6});
  if(req.method==='GET'&&url.pathname==='/api/prices'){
    const query=(url.searchParams.get('query')||'').trim();
    if(!query||query.length>120)return send(res,400,{error:'Пошуковий запит має містити від 1 до 120 символів.'});
    if(!API_KEY)return send(res,503,{error:'Не налаштовано ключ цін. Додай FOODSOS_PARSE_API_KEY і перезапусти сервер.'});
    const cacheKey=query.toLocaleLowerCase('uk-UA');
    if(cache.has(cacheKey)&&Date.now()-cache.get(cacheKey).fetchedAt<6*60*60*1000)return send(res,200,cache.get(cacheKey));
    const now=Date.now();while(recent.length&&now-recent[0]>60_000)recent.shift();if(recent.length>=5)return send(res,429,{error:'Досягнуто ліміту 5 пошуків на хвилину. Спробуй трохи пізніше.'});
    recent.push(now);
    try{
      const endpoint=new URL(`https://api.parse.bot/scraper/${API_ID}/search_products`);
      endpoint.searchParams.set('query',query);endpoint.searchParams.set('sort_by','price');endpoint.searchParams.set('sort_direction','asc');endpoint.searchParams.set('in_stock','true');endpoint.searchParams.set('limit','20');
      const response=await fetch(endpoint,{headers:{'X-API-Key':API_KEY},signal:AbortSignal.timeout(15000)});
      const body=await response.json();if(!response.ok)return send(res,response.status,{error:body?.error||`Каталог повернув HTTP ${response.status}.`});
      const raw=Array.isArray(body)?body:body.items||body.results||body.result||body.data?.items||body.data||[];
      const items=(Array.isArray(raw)?raw:[]).map((x,i)=>{const stock=x.in_stock??x.inStock??x.stock??true;let productUrl='';try{const u=new URL(String(x.product_url||x.url||''));if(u.protocol==='https:')productUrl=u.href}catch{}return{id:String(x.id||x.product_id||`${cacheKey}-${i}`),title:String(x.title||x.product||x.name||''),price:Number(x.price),brand:String(x.brand||''),inStock:!(stock===false||stock===0||/^(false|0|out|немає)$/i.test(String(stock))),url:productUrl,store:String(x.store||'Сільпо')}}).filter(x=>x.title&&Number.isFinite(x.price)&&x.price>0&&x.inStock);
      const result={items,source:'Сільпо онлайн-каталог через Parse',official:false,fetchedAt:Date.now()};cache.set(cacheKey,result);return send(res,200,result);
    }catch(e){return send(res,502,{error:`Не вдалося зв’язатися з каталогом: ${e.message}`})}
  }
  if(req.method!=='GET')return send(res,405,{error:'Метод не підтримується.'});
  let pathname;try{pathname=decodeURIComponent(url.pathname)}catch{return send(res,400,{error:'Некоректний шлях.'})}
  if(pathname==='/')pathname='/index.html';const target=path.resolve(ROOT,`.${pathname}`);
  if(!target.startsWith(ROOT+path.sep))return send(res,403,{error:'Доступ заборонено.'});
  fs.readFile(target,(err,data)=>{if(err){res.writeHead(404,{'content-type':'text/plain; charset=utf-8'});return res.end('Файл не знайдено.')}res.writeHead(200,{'content-type':mime[path.extname(target)]||'application/octet-stream','x-content-type-options':'nosniff'});res.end(data)});
}).listen(PORT,'127.0.0.1',()=>console.log(`FoodSOS: http://127.0.0.1:${PORT}`));
