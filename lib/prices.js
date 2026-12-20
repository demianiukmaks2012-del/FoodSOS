const API_KEY=process.env.FOODSOS_PARSE_API_KEY;
const API_ID='b962038c-6239-49b5-a5e2-b171455797cf';
const cache=new Map(), recent=[];
const send=(res,status,data)=>{res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(data))};
module.exports=async function prices(req,res){
  const url=new URL(req.url,`http://localhost`);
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
      const body=await response.json();if(!response.ok)return send(res,response.status,{error:`Каталог повернув HTTP ${response.status}.`});
      const raw=Array.isArray(body)?body:body.items||body.results||body.result||body.data?.items||body.data||[];
      const items=(Array.isArray(raw)?raw:[]).map((x,i)=>{const stock=x.in_stock??x.inStock??x.stock??true;let productUrl='';try{const u=new URL(String(x.product_url||x.url||''));if(u.protocol==='https:')productUrl=u.href}catch{}return{id:String(x.id||x.product_id||`${cacheKey}-${i}`),title:String(x.title||x.product||x.name||''),price:Number(x.price),brand:String(x.brand||''),inStock:!(stock===false||stock===0||/^(false|0|out|немає)$/i.test(String(stock))),url:productUrl,store:String(x.store||'Сільпо')}}).filter(x=>x.title&&Number.isFinite(x.price)&&x.price>0&&x.inStock);
      const result={items,source:'Сільпо онлайн-каталог через Parse',official:false,fetchedAt:Date.now()};if(cache.size>=500)cache.delete(cache.keys().next().value);cache.set(cacheKey,result);return send(res,200,result);
    }catch(e){return send(res,502,{error:'Каталог недоступний.'})}
  }
  send(res,405,{error:"Метод не підтримується."});
}
