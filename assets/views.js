function priceStatusBox() {const hasPreloaded=Boolean(window.FOODSOS_SILPO_PRELOADED&&Object.keys(window.FOODSOS_SILPO_PRELOADED).length);const text=S.ui.priceMessage||(hasPreloaded?'Збережені ціни можуть відрізнятися від цін у магазині.':'Вартість страв орієнтовна.');return `<div class="price-state"><span class="price-sync-message" role="status">${esc(text)}</span><button class="btn" data-a="refreshPrices">Оновити ціни Сільпо</button></div>`}
function shoppingItems(r) {
  const out=new Map();
  MEALS.forEach(([m])=>{const rec=r.slots[m];if(!rec)return;const factor=(Number(S.plan.portions[m])||1)*S.settings.peopleCount;
    rec.ingredients.forEach(ing=>{const key=productKey(ing.name),item=out.get(key)||{key,name:ing.name,rawAmounts:[],grams:0,price:0,nutrition:{kcal:0,protein:0,fat:0,carbs:0},from:[],ingredients:[]};
      item.rawAmounts.push({amount:ing.amount,factor});item.grams+=FoodSOSNutrition.measure(ing)*factor;item.price+=ingredientPrice(ing)*factor;
      const macro=FoodSOSNutrition.ingredient(ing,factor);if(macro)for(const k of Object.keys(item.nutrition))item.nutrition[k]+=macro[k];
      if(!item.from.includes(rec.title))item.from.push(rec.title);item.ingredients.push(ing);out.set(key,item);
    });
  });
  return [...out.values()].map(item=>{
    const chosen=item.ingredients.map(i=>FoodSOSPrices.selected(i)).find(Boolean)||null,pack=chosen&&FoodSOSPrices.pack(chosen);
    const packCount=chosen&&pack?Math.max(1,Math.ceil(item.grams/pack.amount)):0;
    const amount=item.rawAmounts.length===1?`${item.rawAmounts[0].amount}${item.rawAmounts[0].factor>1?` × ${item.rawAmounts[0].factor}`:''}`:`≈ ${Math.round(item.grams)} г загалом`;
    return {...item,amount,selected:chosen,packCount,purchasePrice:chosen&&pack?Number(chosen.price)*packCount:item.price,
      nutrition:Object.fromEntries(Object.entries(item.nutrition).map(([k,v])=>[k,Math.round(v*10)/10]))};
  });
}
function priceLabel(r) {const p=recipePriceState(r);if(!p.matched)return 'демо-оцінка';return p.all?'ціни Сільпо':'частково Сільпо · '+p.matched+'/'+p.total;}
function priceLabelForRation(r) {const chosen=Object.values(r.slots).filter(Boolean),total=chosen.reduce((n,x)=>n+x.ingredients.length,0),matched=chosen.reduce((n,x)=>n+x.ingredients.filter(i=>FoodSOSPrices.portionCost(i)!==null).length,0);return matched===0?'демо-оцінка':matched===total?'ціни Сільпо':'частково Сільпо · '+matched+'/'+total}
function priceSelect(item) {
  const ing=item.ingredients[0],entry=FoodSOSPrices.options(ing);if(!entry?.items?.length)return '';
  return `<select class="price-select" data-a="choosePrice" data-key="${esc(item.key)}" aria-label="Вибрати товар Сільпо для ${esc(item.name)}"><option value="">Оберіть точний товар</option>${entry.items.map(p=>`<option value="${esc(p.id)}" ${item.selected?.id===p.id?'selected':''}>${esc(p.title)} — ${Number(p.price).toFixed(2)} ₴${p.brand?' · '+esc(p.brand):''}</option>`).join('')}</select>`;
}
function ingredientMarkup(ing,multiplier=1) {
  const macro=FoodSOSNutrition.ingredient(ing,multiplier),selected=FoodSOSPrices.selected(ing),entry=FoodSOSPrices.options(ing),price=ingredientPrice(ing)*multiplier;
  const link=selected?.url?`<a class="price-product" href="${esc(selected.url)}" target="_blank" rel="noopener noreferrer">${esc(selected.title)} — ${Number(selected.price).toFixed(2)} ₴ / упаковка · Сільпо</a>`:'';
  const date=entry?.fetchedAt?new Date(entry.fetchedAt).toLocaleString('uk-UA'):'';
  return `<div class="ing"><div><b>${esc(ing.name)}</b> — ${esc(ing.amount)}${macroText(macro)}<span class="nutrition-note">КБЖУ продукту — приблизно для вказаної кількості${macro?.uncertain?' · залежить від вибраного варіанта':''}</span>${priceSelect({key:productKey(ing.name),name:ing.name,ingredients:[ing],selected})}${link}${entry?`<small class="price-product">Дані каталогу: ${esc(date)}. ${entry.items.length?'Обери відповідний товар зі списку.':'Збігів не знайдено.'}</small>`:''}</div><b>~${price.toFixed(2)} ₴</b></div>`;
}

function syncChecked(prevItems = null) {
  const nextItems = shoppingItems(ration());
  const nextMap = new Map(nextItems.map(i => [i.key, i]));
  for (const k of Object.keys(S.checked)) {
    if (!nextMap.has(k)) delete S.checked[k];
  }
  if (prevItems) {
    const prevMap = new Map(prevItems.map(i => [i.key, i]));
    for (const [k, item] of nextMap) {
      const prev = prevMap.get(k);
      if (prev && item.grams > prev.grams + 0.01) delete S.checked[k];
    }
  }
}
function activeFilterTags(s) {
  const tags = [];
  if (!s.hasElectricity) tags.push({label:'Без світла', warn:true});
  if (!s.hasFridge) tags.push({label:'Без холодильника', warn:true});
  const eq = Array.isArray(s.equipment) && s.equipment.length ? s.equipment : ['none'];
  if (eq.includes('none')) tags.push({label:'Без техніки', warn:true});
  else if (eq.length < 3) tags.push({label:'Техніка: ' + eq.map(e => EQ_SHORT[e] || e).join(', '), warn:false});
  if (s.maxTimeMin !== null) tags.push({label:`До ${s.maxTimeMin} хв`, warn:false});
  if (s.avoidAllergens?.length) {
    const names = s.avoidAllergens.map(id => FoodSOSNutrition.allergenOptions.find(a => a.id === id)?.label || id);
    tags.push({label:'Без: ' + names.join(', '), warn:true});
  }
  if (s.peopleCount > 1) tags.push({label:`${s.peopleCount} ${plural(s.peopleCount,['людина','людини','людей'])}`, warn:false});
  return tags;
}
function filterBannerHTML(compCount, inSheet = false) {
  const tags = activeFilterTags(S.settings), restricted = compCount < RECIPES.length;
  const summary = `Доступно ${compCount} з ${RECIPES.length} страв`;
  if (!tags.length && !inSheet) return '';
  return `<div class="filter-banner ${restricted ? 'restricted' : ''}" role="status">
    <div class="filter-pills"><b style="font-size:12px">${summary}</b>
      ${tags.map(t => `<span class="filter-pill ${t.warn ? 'warn' : ''}">${esc(t.label)}</span>`).join('')}
      ${!tags.length ? '<span class="filter-pill">Без обмежень</span>' : ''}</div>
    ${inSheet ? '' : '<button class="link" style="font-size:12px;color:var(--ink)" data-a="sheet">Змінити</button>'}
  </div>`;
}
const ICONS = {
  search:'<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
  sliders:'<path d="M10 5H3M12 19H3M14 3v4M16 17v4M21 12h-9M21 19h-5M21 5h-7M8 10v4M8 12H3"/>',
  heart:'<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
  plus:'<path d="M5 12h14M12 5v14"/>', minus:'<path d="M5 12h14"/>', back:'<path d="m15 18-6-6 6-6"/>',
  arrow:'<path d="M5 12h14m-7-7 7 7-7 7"/>', check:'<path d="M20 6 9 17l-5-5"/>',
  clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  bolt:'<path d="M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z"/>',
  boltoff:'<path d="M10.768 5.111 13.44 2.44a1.5 1.5 0 0 1 2.474 1.561l-1.633 4.625M18.889 13.232l.672-.672A1.5 1.5 0 0 0 18.5 10h-2.844M2 2l20 20M7.94 7.94l-3.5 3.499A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l5.5-5.5"/>',
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  grid:'<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  bag:'<path d="M16 10a4 4 0 0 1-8 0M3.103 6.034h17.794"/><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/>',
  snow:'<path d="M2 12h20M12 2v20m7.07-17.07-14.14 14.14m0-14.14 14.14 14.14"/>',
  info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  refresh:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5"/>',
  reset:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5"/>',
  trash:'<path d="M10 11v6M14 11v6M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  warn:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01"/>',
  shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  utensils:'<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7"/>',
  fridge:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 10h14M9 6v1M9 14v3"/>',
  chev:'<path d="m9 18 6-6-6-6M4 18l6-6-6-6" opacity=".5"/>'
};
const ic = (n, s = 20, extra = '') => `<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${ICONS[n]}</svg>`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plural = (n, f) => { const a = n % 10, b = n % 100; return f[a === 1 && b !== 11 ? 0 : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? 1 : 2]; };
const $ = s => document.querySelector(s);

function toast(kind, msg) {
  const el = document.createElement('div'); el.className = 'toast ' + kind;
  el.innerHTML = ic(kind === 'ok' ? 'check' : 'warn', 17) + '<span>' + esc(msg) + '</span>';
  const box = $('#toasts'); box.append(el); while (box.children.length > 2) box.firstChild.remove();
  setTimeout(() => el.remove(), 3000);
}

function recipeCard(r, inRation) {
  const fav = S.fav.includes(r.id);
  const dishPrice=recipePrice(r), macros=FoodSOSNutrition.recipe(r);
  return `<article class="rc">
    <div class="media" data-a="open" data-id="${r.id}"><img referrerpolicy="no-referrer" src="${r.image}" alt="${esc(r.title)}" loading="lazy">
      <span class="tag pill-tag">${r.requiresElectricity ? EQ_SHORT[r.equipment[0]] || 'Чайник' : 'Без світла'}</span>
      <button class="fav" data-a="fav" data-id="${r.id}" aria-label="${fav ? 'Прибрати з обраного' : 'Додати в обране'}">${ic('heart', 16, fav ? 'fill="#C83E37" stroke="#C83E37"' : '')}</button></div>
    <h3 data-a="open" data-id="${r.id}">${esc(r.title)}</h3>
    <p class="sub">${MEAL_LABEL[r.mealType]} • ${r.prepTimeMin} хв</p>${macroText(macros)}
    <div class="foot"><span><span class="price">${dishPrice.toFixed(2)} ₴</span><small class="nutrition-line">за порцію · ${priceLabel(r)}</small></span>
      <button class="plus-btn ${inRation ? 'in' : ''}" data-a="add" data-id="${r.id}" aria-label="${inRation ? 'Вже у раціоні' : 'Додати в раціон: ' + esc(r.title)}">${ic(inRation ? 'check' : 'plus', 18)}</button></div></article>`;
}
const header = ({title, sub, left = true, right = ''}) => `<div class="phead">
  ${left ? `<button class="round" data-a="back" aria-label="Назад">${ic('back')}</button>` : ''}
  <div class="t"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div>${right || '<span></span>'}</div>`;

/* ---------- 5. VIEWS ---------- */
const FILTERS = [['all','Усі'],['breakfast','Сніданок'],['lunch','Обід'],['dinner','Вечеря'],['snack','Перекуси'],['nolight','Без світла']];
function gridHTML() {
  const inR = new Set(Object.values(ration().slots).filter(Boolean).map(r => r.id));
  const q = S.ui.q.trim().toLowerCase();
  const list = compatible().filter(r => (S.ui.cat === 'all' || (S.ui.cat === 'nolight' ? !r.requiresElectricity : r.mealType === S.ui.cat))
    && (!q || r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)));
  const note = `<p class="muted" style="font-size:12px;margin:-4px 4px 10px">Показано ${list.length} з ${RECIPES.length} страв — за твоїми умовами</p>`;
  if (!list.length) return note + `<div class="panel empty"><span class="ic">${ic('utensils', 26)}</span><h3>Нічого не знайдено</h3>
    <p class="muted" style="font-size:14px;max-width:320px">Спробуй інший запит або змінь умови: світло, холодильник чи ліміт часу.</p>
    <button class="btn dark" data-a="resetFilters">Скинути фільтри</button> <button class="btn" data-a="sheet">Змінити умови</button></div>`;
  return note + `<div class="grid">${list.map(r => recipeCard(r, inR.has(r.id))).join('')}</div>`;
}
function homeView() {
  const r = ration(), b = S.settings.budget > 0 ? S.settings.budget : 0, h = new Date().getHours();
  const greet = h < 5 ? 'Доброї ночі' : h < 12 ? 'Доброго ранку' : h < 18 ? 'Доброго дня' : 'Доброго вечора';
  const comp = compatible(), chosen = Object.values(r.slots).filter(Boolean);
  const picks = [...chosen, ...comp.filter(x => !chosen.includes(x)).sort((a, c) => recipePrice(a) - recipePrice(c))].slice(0, 3);
  const inR = new Set(chosen.map(x => x.id));
  const eqN = S.settings.equipment.includes('none') ? 0 : S.settings.equipment.length;
  return `<div class="view main">
    <div class="top"><div><small>${greet}</small><b>FoodSOS • Студентська кухня</b></div>
      <div class="acts"><button class="round" data-a="focusSearch" aria-label="Пошук страв">${ic('search')}</button>
      <button class="round ${S.settings.hasElectricity ? '' : 'dark'}" data-a="light" aria-label="${S.settings.hasElectricity ? 'Увімкнути режим без світла' : 'Увімкнути світло'}">${ic(S.settings.hasElectricity ? 'bolt' : 'boltoff')}</button></div></div>
    <section class="hero"><h1><span>Меню на день</span><br><b>у твоєму бюджеті</b></h1>
      <div class="hero-row">
        <button class="hero-num" data-a="sheet" aria-label="Змінити бюджет"><span class="n">${b}</span><span class="u">₴</span></button>
        <button class="status" data-a="sheet" aria-label="Змінити умови"><small>Змінити умови</small><span class="dots">
          <span class="dot" style="background:${S.settings.hasElectricity ? 'var(--lime)' : 'var(--ink)'};color:${S.settings.hasElectricity ? 'var(--ink)' : '#fff'}">${ic(S.settings.hasElectricity ? 'bolt' : 'boltoff', 14)}</span>
          <span class="dot" style="background:${S.settings.hasFridge ? 'var(--yellow)' : '#E4E6E1'}">${ic('fridge', 14)}</span>
          <span class="dot" style="background:var(--ink);color:#fff">${eqN}${eqN ? '+' : ''}</span></span></button></div></section>
    <div class="sync"><span id="bridge-status" role="status"></span><button id="bridge-retry" type="button">Підключити MCP</button></div>
    ${filterBannerHTML(comp.length, false)}
    <section><div class="row" style="margin-bottom:10px"><h2 class="sec-title">Тобі підійде</h2><button class="link" data-a="toGrid">До каталогу ↓</button></div>
      ${picks.length ? `<div class="picks">${picks.map(p => `<article class="pick" data-a="open" data-id="${p.id}">
        <div style="min-width:0"><span class="pill-tag">${inR.has(p.id) ? 'У раціоні' : p.requiresElectricity ? 'Вибір дня' : 'Без світла'}</span>
          <h3>${esc(p.title)}</h3><div class="meta">${ic('clock', 12, 'style="display:inline;vertical-align:-2px"')} ${p.prepTimeMin} хв • ${p.difficulty}</div>${macroText(FoodSOSNutrition.recipe(p))}<div class="pr">${recipePrice(p).toFixed(2)} ₴ / порція</div></div>
        <div class="ph"><img referrerpolicy="no-referrer" src="${p.image}" alt="${esc(p.title)}" loading="lazy">
          <button class="plus-btn add" data-a="add" data-id="${p.id}" aria-label="Додати в раціон: ${esc(p.title)}">${ic(inR.has(p.id) ? 'check' : 'plus', 17)}</button></div></article>`).join('')}</div>`
      : `<div class="panel muted">Під ці умови страв немає — відкрий «Умови» і послаб обмеження.</div>`}</section>
    <section id="catalog"><div class="row" style="margin-bottom:10px"><div><h2 class="sec-title">Каталог страв</h2></div></div>
      <div class="search"><label>${ic('search', 18)}<input id="q" type="search" placeholder="Пошук: гречка, омлет…" value="${esc(S.ui.q)}" aria-label="Пошук страв" autocomplete="off"></label>
        <button class="round dark" data-a="sheet" style="width:48px;height:48px" aria-label="Умови та фільтри">${ic('sliders')}</button></div>
      <div class="chips" style="margin:12px 0" role="tablist">${FILTERS.map(([id, l]) => `<button class="chip ${S.ui.cat === id ? 'on' : ''}" data-a="cat" data-id="${id}">${l}</button>`).join('')}</div>
      <div id="grid">${gridHTML()}</div></section></div>`;
}

function recipeView(id) {
  const r = BY_ID[id];
  if (!r) return `<div class="view main">${header({title:'Не знайдено'})}<div class="panel empty"><h3>Такої страви немає</h3><button class="btn dark" data-a="go" data-id="">На головну</button></div></div>`;
  const ok = isCompatible(r, S.settings), fav = S.fav.includes(r.id), q = S.ui.qty, servings=q*S.settings.peopleCount, dishMacros=FoodSOSNutrition.recipe(r), totalMacros=FoodSOSNutrition.recipe(r,servings), totalPrice=recipePrice(r)*servings;
  const cur = ration().slots[r.mealType], inR = cur && cur.id === r.id;
  return `<div class="view main">
    ${header({title:'Деталі', right:`<button class="round" data-a="fav" data-id="${r.id}" aria-label="${fav ? 'Прибрати з обраного' : 'Додати в обране'}">${ic('heart', 19, fav ? 'fill="#C83E37" stroke="#C83E37"' : '')}</button>`})}
    <div class="hero-img"><img referrerpolicy="no-referrer" src="${r.image}" alt="${esc(r.title)}"><span class="tag pill-tag">${r.requiresElectricity ? r.difficulty : 'Без світла'}</span>
      <span class="time">${ic('clock', 13)} ${r.prepTimeMin} хв</span></div>
    <div><p class="muted" style="font-size:12px;font-weight:600">${MEAL_LABEL[r.mealType]} • ${r.equipment.map(e => EQ_SHORT[e] || e).join(', ')}</p>
      <h1 class="d-title" style="margin-top:2px">${esc(r.title)}</h1><p class="muted" style="font-size:14px;margin-top:6px">${esc(r.description)}</p></div>
    <div class="nutrition-total">КБЖУ на 1 порцію: ${Math.round(dishMacros?.kcal||0)} ккал · Білки ${Math.round(dishMacros?.protein||0)} г · Жири ${Math.round(dishMacros?.fat||0)} г · Вуглеводи ${Math.round(dishMacros?.carbs||0)} г</div>
    <div class="nutrition-total">На все замовлення (${servings} порц.): ${Math.round(totalMacros?.kcal||0)} ккал · Б ${Math.round(totalMacros?.protein||0)} г · Ж ${Math.round(totalMacros?.fat||0)} г · В ${Math.round(totalMacros?.carbs||0)} г</div>
    <div class="nutrition-note">КБЖУ орієнтовні, обчислені за середнім складом продуктів; для альтернатив береться перший зазначений продукт. Точні значення звіряй з етикеткою.</div>
    <div class="row"><div><div class="d-price">${totalPrice.toFixed(2)} ₴</div><span class="pill-lime" style="margin-top:4px">${ic('info', 12)} ${priceLabel(r)} за ${servings} порц.</span></div>
      <div><p class="muted" style="font-size:11px;font-weight:700;text-align:right;margin-bottom:5px">ПОРЦІЇ</p><div class="seg">${[1,2,3].map(n => `<button class="${q === n ? 'on' : ''}" data-a="qty" data-n="${n}" aria-pressed="${q === n}">${n}</button>`).join('')}</div></div></div>
    ${!ok ? `<div class="alert err">${ic('warn', 18)}<div><b>Не підходить під твої умови.</b> Змін світло, холодильник, техніку чи ліміт часу в «Умови», щоб додати цю страву.</div></div>` : ''}
    ${FoodSOSNutrition.allergens(r).length?`<div class="alert warn">${ic('warn',18)}<div><b>Можливі алергени:</b> ${FoodSOSNutrition.allergens(r).map(a=>esc(a.label)).join(', ')}. Перевір склад конкретного продукту та маркування виробника.</div></div>`:''}
    ${r.safetyNote ? `<div class="alert warn">${ic('shield', 18)}<div><b>Правило безпеки:</b> ${esc(r.safetyNote)}</div></div>` : ''}
    <section class="panel" style="display:grid;gap:8px"><h3>Продукти та КБЖУ</h3>
      ${r.ingredients.map(i => ingredientMarkup(i,servings)).join('')}</section>
    <section class="panel" style="display:grid;gap:12px"><h3>Покроково — навіть якщо готуєш уперше</h3><ol class="steps">${r.steps.map(s => `<li><span>${esc(s)}</span></li>`).join('')}</ol></section>
    <div class="dock"><div class="dock-bar">
      <div class="stepper"><button data-a="qty" data-n="${Math.max(1, q - 1)}" aria-label="Менше порцій">${ic('minus', 14)}</button><b>${q}</b><button class="plus" data-a="qty" data-n="${Math.min(5, q + 1)}" aria-label="Більше порцій">${ic('plus', 14)}</button></div>
      <button class="cta" data-a="addDetail" data-id="${r.id}" ${ok ? '' : 'disabled'}><span>${inR ? 'Оновити' : 'У раціон'} • ${totalPrice.toFixed(2)} ₴</span><span class="go">${ic('bag', 20)}</span></button></div></div></div>`;
}

function rationView(aside = false) {
  const r = ration(), s = S.settings, budget = Math.max(0, s.budget), total = rationCost(r), left = budget - total, macros=dayMacros(r);
  const pct = budget ? Math.min(100, Math.round(total / budget * 100)) : 0, n = rationCount(r);
  const head = aside
    ? header({left:false, title:'Мій раціон', sub:`${n} ${plural(n, ['страва','страви','страв'])} • бюджет ${budget} ₴`, right:`<button class="round" data-a="resetPlan" aria-label="Перебудувати раціон" title="Перебудувати автоматично">${ic('reset', 18)}</button>`})
    : header({title:'Мій раціон', sub:`${n} ${plural(n, ['страва','страви','страв'])} • бюджет ${budget} ₴`, right:`<button class="round" data-a="resetPlan" aria-label="Перебудувати раціон" title="Перебудувати автоматично">${ic('reset', 18)}</button>`});
  let body;
  if (r.status === 'impossible') {
    body = `<div class="panel" style="display:grid;gap:12px"><div class="alert err">${ic('warn', 20)}<div><b style="display:block;margin-bottom:3px">За цих умов меню не вдалося скласти</b>${esc(r.reason)}</div></div>
      <h3>Що можна зробити зараз:</h3>${r.alternatives.map(a => `<div class="alt"><b style="font-size:14px">${esc(a.title)}</b><p class="muted" style="font-size:12.5px">${esc(a.description)}</p>
        <div class="row"><span class="pill-lime">~${a.cost} ₴</span>${a.apply ? `<button class="btn dark" data-a="budget" data-n="${a.apply}">Спробувати ${a.apply} ₴</button>` : ''}</div></div>`).join('')}</div>`;
  } else {
     body = `${r.status === 'partial' ? `<div class="alert warn">${ic('warn', 18)}<div><b>Неповний раціон:</b> ${esc(r.reason)}</div></div>` : ''}
      ${priceStatusBox()}
      <div class="nutrition-total">КБЖУ раціону (${s.peopleCount} ${plural(s.peopleCount,['людина','людини','людей'])}): ${Math.round(macros.kcal)} ккал · Білки ${Math.round(macros.protein)} г · Жири ${Math.round(macros.fat)} г · Вуглеводи ${Math.round(macros.carbs)} г</div>
      <p class="nutrition-note">Поживність орієнтовна; альтернативи продуктів рахуються за першим варіантом.</p>
      ${s.hasElectricity && s.equipment.includes('kettle') ? `<div class="alert ok">${ic('shield', 18)}<div><b>Безпека чайника:</b> заливай окропом у мисці, не вари їжу в колбі.</div></div>` : ''}
      <div class="items">${MEALS.map(([m, label]) => {
        const rec = r.slots[m], q = S.plan.portions[m] || 1;
        if (!rec) return `<div class="item empty-slot"><div class="info"><div class="sub">${label}</div><div style="font-weight:700;font-size:13px">Не вистачило бюджету</div></div></div>`;
        const alts = compatible().filter(x => x.mealType === m && x.id !== rec.id);
        return `<div style="display:grid;gap:8px"><div class="item"><img referrerpolicy="no-referrer" src="${rec.image}" alt="" data-a="open" data-id="${rec.id}">
          <div class="info"><div class="ttl" data-a="open" data-id="${rec.id}">${esc(rec.title)}</div><div class="sub">${label} • ${rec.prepTimeMin} хв${rec.requiresElectricity ? '' : ' • без світла'}</div><div class="pr">${(recipePrice(rec)*q*s.peopleCount).toFixed(2)} ₴</div>${macroText(FoodSOSNutrition.recipe(rec,q*s.peopleCount))}<small class="nutrition-note">КБЖУ на ${(q*s.peopleCount)} порц.</small></div>
          <div class="side"><div class="stepper"><button data-a="portion" data-slot="${m}" data-d="-1" aria-label="Менше порцій">${ic('minus', 13)}</button><b>${q}</b><button class="plus" data-a="portion" data-slot="${m}" data-d="1" aria-label="Більше порцій">${ic('plus', 13)}</button></div>
            ${alts.length ? `<button class="link" style="font-size:11px;display:inline-flex;gap:4px;align-items:center" data-a="swapToggle" data-slot="${m}">${ic('refresh', 11)} Замінити</button>` : ''}</div></div>
          ${S.ui.swapOpen === m ? `<div class="swaps">${alts.map(a => {
            const swapTotal = recipePrice(a) * q * s.peopleCount, perPortion = recipePrice(a);
            const swapLabel = q * s.peopleCount > 1 ? `${swapTotal.toFixed(2)} ₴ (${perPortion.toFixed(2)}/порц.)` : `${perPortion.toFixed(2)} ₴`;
            return `<button class="swap" data-a="swap" data-id="${a.id}"><span><b>${esc(a.title)}</b></span><b>${swapLabel}</b></button>`;
          }).join('')}</div>` : ''}</div>`;
      }).join('')}</div>
      <div class="power"><div class="row" style="gap:12px;justify-content:flex-start"><span class="ic">${ic(s.hasElectricity ? 'bolt' : 'boltoff', 19)}</span>
        <div><b>${s.hasElectricity ? 'Світло є' : 'Режим блекауту'}</b><small>${s.hasElectricity ? 'Перемкни, якщо вимкнули електрику' : 'Показано лише страви без світла'}</small></div></div>
        <button class="switch" role="switch" aria-checked="${s.hasElectricity}" data-a="light" aria-label="Наявність світла"></button></div>
      <div class="panel sum"><div class="l"><span>Бюджет на день</span><b style="color:var(--ink)">${budget} ₴</b></div>
        <div class="l"><span>Вартість страв (${priceLabelForRation(r)})</span><b style="color:var(--ink)">${total.toFixed(2)} ₴</b></div>
        <div class="bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
        <div class="l"><span>${left >= 0 ? 'Резерв' : 'Перевищено'}</span><b style="color:${left < 0 ? 'var(--red)' : 'var(--ink)'}">${Math.abs(left).toFixed(2)} ₴</b></div>
        <div class="l tot"><span>Разом • ${s.peopleCount} ${plural(s.peopleCount,['людина','людини','людей'])}</span><span>${total.toFixed(2)} ₴</span></div><small class="nutrition-note">Залишок ${left.toFixed(2)} ₴ включає резерв не менше 6%.</small></div>
      <button class="cta" data-a="go" data-id="shopping"><span>Список покупок • ${total.toFixed(2)} ₴</span><span class="go">${ic('arrow', 22)}</span></button>`;
  }
  return `<div class="view" style="display:grid;gap:14px;align-content:start;${aside ? '' : 'padding-top:0'}">${head}${body}</div>`;
}
function rationRoute() { return `<div class="main">${rationView(false)}</div>`; }

function shoppingView() {
  const r=ration(),items=shoppingItems(r),left=items.filter(i=>!S.checked[i.key]),sum=left.reduce((a,i)=>a+i.purchasePrice,0),usage=left.reduce((a,i)=>a+i.price,0),done=left.length===0;
  if(!items.length)return `<div class="view main">${header({title:'Покупки'})}<div class="panel empty"><span class="ic">${ic('bag',26)}</span><h3>Список порожній</h3><p class="muted" style="font-size:14px;max-width:320px">Спочатку склади раціон — продукти з’являться тут автоматично.</p><button class="btn dark" data-a="go" data-id="">Скласти раціон</button></div></div>`;
  const unpriced=left.filter(i=>!i.selected).length;
  return `<div class="view main">
    ${header({title:'Покупки',sub:`${left.length} позицій залишилося`,right:`<button class="round" data-a="clearChecked" aria-label="Очистити позначки">${ic('trash',18)}</button>`})}
    ${priceStatusBox()}
    <div class="panel sum"><div class="row"><b>Список зведено за продуктами</b><span class="pill-lime">${items.length-left.length} / ${items.length}</span></div>
      <div class="bar"><i style="width:${Math.round((items.length-left.length)/items.length*100)}%"></i></div>
      <div class="l"><span>Орієнтовна сума до покупки</span><b>${sum.toFixed(2)} ₴</b></div>
      <div class="l"><span>Вартість використаної кількості</span><b>${usage.toFixed(2)} ₴</b></div>
      ${unpriced?`<small class="nutrition-note">Для ${unpriced} позицій показано демо-оцінку; точну упаковку ще не вибрано.</small>`:''}</div>
    <section style="display:grid;gap:10px">${items.map(i=>{const checked=!!S.checked[i.key],selected=i.selected,macro=macroText(i.nutrition),link=selected?.url?`<a class="price-product" href="${esc(selected.url)}" target="_blank" rel="noopener noreferrer">${esc(selected.title)} · Сільпо</a>`:'';return `<div>
      <button class="buy ${checked?'done':''}" data-a="check" data-key="${esc(i.key)}" role="checkbox" aria-checked="${checked}"><span class="cb">${checked?ic('check',14,'stroke-width="3"'):''}</span><span class="nm">${esc(i.name)}<small>${esc(i.amount)} · ${esc(i.from.join('; '))}</small></span><span class="pp">~${Number(i.purchasePrice).toFixed(2)} ₴</span></button>
      ${macro}<small class="nutrition-note">КБЖУ приблизно для списаної кількості; значення можуть різнитися за брендом.</small>${link}${priceSelect(i)}
    </div>`}).join('')}</section>
    <div class="dock above">${done?`<div class="swipe done"><span style="padding:0">Усе куплено — смачного! 🍽️</span></div>`:`<button class="cta" data-a="completeShopping"><span>Позначити весь список купленим</span><span class="go">${ic('check',20)}</span></button>`}</div>
  </div>`;
}function savedView() {
  const inR = new Set(Object.values(ration().slots).filter(Boolean).map(r => r.id));
  const list = RECIPES.filter(r => S.fav.includes(r.id));
  return `<div class="view main">${header({title:'Обране', sub:`${list.length} збережено`})}
    ${list.length ? `<div class="grid">${list.map(r => recipeCard(r, inR.has(r.id))).join('')}</div>`
    : `<div class="panel empty"><span class="ic">${ic('heart', 26)}</span><h3>Поки нічого не збережено</h3><p class="muted" style="font-size:14px;max-width:320px">Тисни на сердечко на картці страви — вона з’явиться тут.</p><button class="btn dark" data-a="go" data-id="">До каталогу</button></div>`}</div>`;
}

function sheetHTML() {
  const s = S.settings, r = ration(), comp = compatible();
  return `<div class="sheet-bg" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="Умови на сьогодні"><div class="grab"></div>
    <div class="row"><h2 class="sec-title">Умови на сьогодні</h2><button class="round" style="width:38px;height:38px" data-a="closeSheet" aria-label="Закрити">${ic('plus', 18, 'style="transform:rotate(45deg)"')}</button></div>
    ${filterBannerHTML(comp.length, true)}
    <div class="field"><label>Скільки людей?</label><div class="chips">${[1,2,3,4,5,6].map(n=>`<button class="chip ${s.peopleCount===n?'on':''}" data-a="people" data-n="${n}" aria-pressed="${s.peopleCount===n}">${n}</button>`).join('')}</div><small class="nutrition-note">Бюджет і список покупок рахуються на всіх людей разом.</small></div>
    <div class="field"><label for="budget">Денний бюджет, ₴</label><input id="budget" type="number" inputmode="numeric" min="1" placeholder="Наприклад: 100" value="${s.budget > 0 ? s.budget : ''}"><span class="err" id="budgetErr">${s.budget > 0 ? '' : 'Введи суму бюджету на день (від 1 грн)'}</span></div>
    <div class="chips">${[40, 70, 100, 150].map(v => `<button class="chip ${s.budget === v ? 'on' : ''}" data-a="budget" data-n="${v}">${v} ₴</button>`).join('')}</div>
    <div class="field"><label>Техніка під рукою</label><div class="chips" style="flex-wrap:wrap">${EQUIP.map(([id, l]) => `<button class="chip ${s.equipment.includes(id) ? 'on' : ''}" data-a="equip" data-id="${id}" aria-pressed="${s.equipment.includes(id)}">${l}</button>`).join('')}</div></div>
    <div class="trow"><div><b>Є світло</b><small>${s.hasElectricity ? 'Чайник і мікрохвильовка працюють' : 'Блекаут: прилади з електрикою вимкнено'}</small></div><button class="switch" role="switch" aria-checked="${s.hasElectricity}" data-a="light" aria-label="Є світло"></button></div>
    <div class="trow"><div><b>Є холодильник</b><small>${s.hasFridge ? 'Доступні яйця, йогурти, сир' : 'Лише продукти тривалого зберігання'}</small></div><button class="switch" role="switch" aria-checked="${s.hasFridge}" data-a="fridge" aria-label="Є холодильник"></button></div>
    <div class="field"><label>Ліміт часу на готування</label><div class="chips">${[['До 10 хв', 10], ['До 25 хв', 25], ['Будь-який', null]].map(([l, v]) => `<button class="chip ${s.maxTimeMin === v ? 'on' : ''}" data-a="time" data-n="${v === null ? '' : v}">${l}</button>`).join('')}</div></div>
    <div class="field"><label>Виключити алергени</label><div class="chips" style="flex-wrap:wrap">${FoodSOSNutrition.allergenOptions.map(a=>`<button class="chip ${s.avoidAllergens.includes(a.id)?'on':''}" data-a="allergen" data-id="${a.id}" aria-pressed="${s.avoidAllergens.includes(a.id)}">${a.label}</button>`).join('')}</div><small class="nutrition-note">Склад залежить від бренду та перехресного забруднення; перевіряй упаковку.</small></div>
    ${priceStatusBox()}
    <div class="panel" style="display:grid;gap:8px"><b>Моя статистика на цьому пристрої</b><small>Плани створено: ${S.metrics.plansGenerated} · Списки покупок завершено: ${S.metrics.shoppingCompleted}</small><small class="nutrition-note">Лічильники зберігаються лише в цьому браузері.</small></div>
    <div class="settings-row"><button class="btn" data-a="export">Експортувати дані</button><button class="btn" data-a="import">Імпортувати дані</button></div>
    <button class="btn" data-a="resetData">Скинути локальні дані</button>
    <button class="cta" data-a="sheetDone"><span>Показати раціон • ${rationCost(r).toFixed(2)} ₴</span><span class="go">${ic('arrow', 22)}</span></button></div>`;
}
function renderSheet() { const el = $('#sheet'); el.classList.toggle('open', S.ui.sheet); el.innerHTML = S.ui.sheet ? sheetHTML() : ''; }
