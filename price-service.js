(() => {
  const KEY='foodsos_silpo_products_v1', read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return{}}}, write=x=>{try{localStorage.setItem(KEY,JSON.stringify(x))}catch{}};
  const norm=s=>window.FoodSOSNutrition.key(s);
  function pack(product){const title=String(product?.title||'').replace(',', '.');const m=title.match(/(\d+(?:\.\d+)?)\s*(кг|г|мл|л|шт\.?|штук)/i);if(!m)return null;let amount=Number(m[1]),unit=m[2].toLowerCase();if(unit==='кг'||unit==='л')amount*=1000;return {amount,unit:/шт|штук/.test(unit)?'each':'g'};}
  function options(ingredient){return read()[norm(ingredient?.name)]||null}
  function selected(ingredient){const entry=options(ingredient);return entry?.items?.find(p=>p.id===entry.selectedId)||null}
  function portionCost(ingredient){const p=selected(ingredient);if(!p)return null;const pkg=pack(p),g=window.FoodSOSNutrition?.measure(ingredient)||0,price=Number(p.price);if(!pkg||!g||!Number.isFinite(price))return null;const amount=pkg.unit==='each'?(/шт|штук|пачк|лист|банки/i.test(ingredient.amount)?Number((String(ingredient.amount).match(/[\d]+(?:[.,][\d]+)?/)||['1'])[0].replace(',','.')):g/120):g;return Math.round(price*amount/pkg.amount*100)/100}
  function saveSearch(ingredient,items,fetchedAt=Date.now()){const all=read(),k=norm(ingredient.name),old=all[k];all[k]={items,fetchedAt,selectedId:old?.selectedId&&items.some(x=>x.id===old.selectedId)?old.selectedId:null};write(all)}
  function choose(ingredient,id){const all=read(),k=norm(ingredient.name);if(!all[k])return;all[k].selectedId=id||null;write(all)}
  async function status(){try{const r=await fetch('/api/status');return await r.json()}catch{return{configured:false,online:false,error:'Локальний сервер цін не запущено'}}}
  async function search(ingredient){const r=await fetch(`/api/prices?query=${encodeURIComponent(ingredient.name)}`);const data=await r.json();if(!r.ok)throw new Error(data.error||`HTTP ${r.status}`);saveSearch(ingredient,data.items||[],data.fetchedAt||Date.now());return data}
  window.FoodSOSPrices={key:norm,pack,options,selected,portionCost,saveSearch,choose,status,search,exportData:read,importData:write,reset:()=>write({}),ready:()=>true};
})();
