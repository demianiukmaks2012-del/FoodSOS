/* ---------- 6. ROUTER ---------- */
function parseRoute() {
  const [name = '', arg = ''] = location.hash.replace(/^#\/?/, '').split('/');
  return {name: ['recipe', 'ration', 'shopping', 'saved'].includes(name) ? name : 'home', arg: decodeURIComponent(arg)};
}
const go = to => { location.hash = '#/' + to; };
function render() {
  const y = window.scrollY, {name, arg} = parseRoute();
  const key = name + ':' + arg, same = $('#app').dataset.route === key;
  const eff = name;
  const main = eff === 'recipe' ? recipeView(arg) : eff === 'ration' ? rationRoute() : eff === 'shopping' ? shoppingView() : eff === 'saved' ? savedView() : homeView();
  const items = shoppingItems(ration()).filter(i => !S.checked[i.key]).length, nR = rationCount(ration());
  const tab = (id, label, icon, badge) => `<button class="tab ${eff === id ? 'on' : ''}" data-a="go" data-id="${id === 'home' ? '' : id}" aria-label="${label}">${ic(icon, 21)}<span>${label}</span>${badge ? `<span class="badge">${badge}</span>` : ''}</button>`;
  const dn = (id, label, badge) => `<button class="${eff === id || (id === 'home' && eff === 'recipe') ? 'on' : ''}" data-a="go" data-id="${id === 'home' ? '' : id}">${label}${badge ? ' (' + badge + ')' : ''}</button>`;
  const s = S.settings, showAside = eff !== 'ration';
  const deskbar = `<header class="deskbar">
    <div class="logo" data-a="go" data-id="" role="button" tabindex="0">FoodSOS<small>Студентська кухня</small></div>
    <nav class="dnav" aria-label="Навігація">${dn('home', 'Головна')}${dn('ration', 'Раціон', nR)}${dn('shopping', 'Покупки', items)}${dn('saved', 'Обране', S.fav.length)}</nav>
    <div class="dstat">
      <button class="btn" data-a="sheet">${s.budget > 0 ? s.budget + ' ₴' : 'Бюджет'} • Умови</button>
      <button class="round ${s.hasElectricity ? '' : 'dark'}" data-a="light" aria-label="${s.hasElectricity ? 'Увімкнути режим без світла' : 'Увімкнути світло'}" title="${s.hasElectricity ? 'Світло є' : 'Без світла'}">${ic(s.hasElectricity ? 'bolt' : 'boltoff')}</button>
      <button class="btn dark" data-a="quick" title="Зібрати раціон автоматично">+ Автопідбір</button>
    </div>
  </header>`;
  $('#app').innerHTML = `
    ${deskbar}
    <div class="layout ${showAside ? 'with-aside' : ''}">${main}${showAside ? `<aside class="aside" aria-label="Мій раціон">${rationView(true)}</aside>` : ''}</div>
    <nav class="botnav" aria-label="Головна навігація">${tab('home', 'Головна', 'home')}${tab('ration', 'Раціон', 'grid', nR)}
      <button class="fab" data-a="quick" aria-label="Швидкий підбір раціону" title="Зібрати раціон автоматично">${ic('plus', 26, 'stroke-width="2.6"')}</button>
      ${tab('shopping', 'Покупки', 'bag', items)}${tab('saved', 'Обране', 'heart', S.fav.length)}</nav>`;
  $('#app').dataset.route = key;
  $('#app').classList.toggle('no-nav', eff === 'recipe');
  $('#app').classList.toggle('has-dock-above', eff === 'shopping' && shoppingItems(ration()).length > 0);
  bindSwipe();
  updateBridgeStatus();
  window.scrollTo(0, same ? y : 0);
  if (!same) document.title = eff === 'recipe' && BY_ID[arg] ? BY_ID[arg].title + ' — FoodSOS' : 'FoodSOS — Меню на день';
}
function refresh() { persist(); render(); if (S.ui.sheet) { /* sheet is rebuilt only by its own actions */ } }
window.addEventListener('hashchange', () => { S.ui.swapOpen = null; S.ui.qty = 1; render(); });


/* ---------- Image fallback: Unsplash -> proxy -> placeholder ---------- */
const PLATE = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#E9EBE6"/><circle cx="60" cy="60" r="30" fill="none" stroke="#B8F26A" stroke-width="8"/><circle cx="60" cy="60" r="16" fill="#fff"/></svg>');
document.addEventListener('error', e => {
  const im = e.target; if (!im || im.tagName !== 'IMG' || im.dataset.fb === '2') return;
  if (im.dataset.fb !== '1' && /images\.unsplash\.com/.test(im.src)) { im.dataset.fb = '1'; im.src = 'https://images.weserv.nl/?w=640&output=jpg&url=' + encodeURIComponent(im.src.replace(/^https?:\/\//, '')); }
  else { im.dataset.fb = '2'; im.src = PLATE; }
}, true);

/* ---------- 7. EVENTS ---------- */
function addToRation(id, qty) {
  const r = BY_ID[id]; if (!r) return false;
  if (!isCompatible(r, S.settings)) { toast('warn', 'Не підходить під твої умови'); return false; }
  const prevItems = shoppingItems(ration());
  const m=r.mealType,prev=S.plan.overrides[m],prevQty=S.plan.portions[m];S.plan.overrides[m]=id;S.plan.portions[m]=Math.max(1,Math.min(5,Number(qty)||1));
  const proposed=ration();
  if (proposed.slots[m]?.id!==id||proposed.totalCost>S.settings.budget-reserveFor(S.settings.budget)) {
    if (prev) S.plan.overrides[m] = prev; else delete S.plan.overrides[m];S.plan.portions[m]=prevQty||DEFAULT_PORTIONS[m];
    toast('warn', 'Не вмістилось у бюджет'); return false;
  }
  syncChecked(prevItems);
  toast('ok', 'У раціоні: ' + r.title); return true;
}
function bindSwipe() {
  const el = $('#swipe'); if (!el) return; const knob = el.querySelector('.swipe-knob');
  let sx = 0, dx = 0, drag = false; const max = () => el.clientWidth - knob.offsetWidth - 12;
  knob.onpointerdown = e => { drag = true; sx = e.clientX; knob.setPointerCapture(e.pointerId); el.classList.add('drag'); };
  knob.onpointermove = e => { if (!drag) return; dx = Math.max(0, Math.min(max(), e.clientX - sx)); knob.style.transform = `translateX(${dx}px)`; el.style.setProperty('--p', dx / max()); };
  const end = () => { if (!drag) return; drag = false; el.classList.remove('drag');
    if (dx >= max() * .88) toggleAllShopping(); else { dx = 0; knob.style.transform = ''; el.style.setProperty('--p', 0); } };
  knob.onpointerup = end; knob.onpointercancel = end;
  knob.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleAllShopping(); } };
}
const setBudget = v => { S.settings.budget = v; };
async function refreshPrices() {
  const nodes=()=>document.querySelectorAll('.price-sync-message');
  const message=t=>nodes().forEach(el=>el.textContent=t);
  S.ui.priceMessage='Перевіряю сервер цін…'; message(S.ui.priceMessage);
  const status=await FoodSOSPrices.status();S.ui.priceConfigured=!!status.configured;
  if(!status.online||!status.configured){
    S.ui.priceMessage = status.online ? 'Ключ каталогу не налаштовано. Ціни орієнтовні.' : 'Каталог недоступний. Залишили збережені ціни.';
    message(S.ui.priceMessage);return;
  }
  const r=ration(),all=[];Object.values(r.slots).filter(Boolean).forEach(rec=>rec.ingredients.forEach(ing=>{if(!all.some(x=>productKey(x.name)===productKey(ing.name)))all.push(ing)}));
  const pending=all.filter(ing=>{const e=FoodSOSPrices.options(ing);return !e||Date.now()-e.fetchedAt>6*60*60*1000});
  if(!pending.length){S.ui.priceMessage='Ціни в кеші (до 6 год). Перевір відповідність товарів у списку.';message(S.ui.priceMessage);return}
  for(let i=0;i<pending.length;i++){
    message(`Пошук ${i+1}/${pending.length}: ${pending[i].name}. Успішний пошук витрачає кредит; кеш — 6 год.`);
    try{await FoodSOSPrices.search(pending[i])}catch(err){S.ui.priceMessage=`Помилка пошуку «${pending[i].name}»: ${err.message}`;message(S.ui.priceMessage);return}
    if(i<pending.length-1)await new Promise(resolve=>setTimeout(resolve,Number(status.rateLimitMs)||250));
  }
  S.ui.priceMessage=`Оновлено ${pending.length} пошуків. Обери точний товар зі списку; невідповідності рахуються за демо-ціною.`;render();if(S.ui.sheet)renderSheet();
}
function exportBackup(){const data={version:1,exportedAt:new Date().toISOString(),settings:S.settings,fav:S.fav,checked:S.checked,plan:S.plan,metrics:S.metrics,prices:FoodSOSPrices.exportData()};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='foodsos-backup.json';a.click();URL.revokeObjectURL(a.href);toast('ok','Резервну копію збережено')}
function importBackup(file){if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const d=JSON.parse(reader.result);if(d.version!==1||!d.settings||!d.plan)throw Error('Непідтримуваний формат резервної копії');S.settings={...S.settings,...d.settings};S.settings.peopleCount=Math.max(1,Math.min(8,Number(S.settings.peopleCount)||1));S.settings.avoidAllergens=Array.isArray(S.settings.avoidAllergens)?S.settings.avoidAllergens.filter(x=>FoodSOSNutrition.allergenOptions.some(a=>a.id===x)):[];S.fav=Array.isArray(d.fav)?d.fav.filter(id=>BY_ID[id]):[];S.checked=d.checked&&typeof d.checked==='object'?d.checked:{};S.plan={overrides:{},portions:{...DEFAULT_PORTIONS,...d.plan.portions}};for(const [m,id]of Object.entries(d.plan.overrides||{}))if(BY_ID[id])S.plan.overrides[m]=id;S.metrics={plansGenerated:Math.max(0,Number(d.metrics?.plansGenerated)||0),shoppingCompleted:Math.max(0,Number(d.metrics?.shoppingCompleted)||0)};if(d.prices&&typeof d.prices==='object')FoodSOSPrices.importData(d.prices);persist();S.ui.priceMessage='Дані імпортовано з резервної копії.';render();renderSheet();toast('ok','Резервну копію імпортовано')}catch(err){toast('warn','Не вдалося імпортувати: '+err.message)}};reader.readAsText(file)}
function toggleAllShopping(){const items=shoppingItems(ration());const newly=items.some(i=>!S.checked[i.key]);items.forEach(i=>S.checked[i.key]=true);if(newly)S.metrics.shoppingCompleted++;persist();toast('ok','Усе куплено — смачного!');render()}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]'); if (!t) return;
  const a = t.dataset.a, id = t.dataset.id, n = t.dataset.n;
  if (t.closest('.fav') || a === 'fav' || a === 'add') e.stopPropagation();
  switch (a) {
    case 'go': { S.ui.sheet = false; renderSheet(); const cur = parseRoute(), here = cur.name === 'home' ? '' : cur.name;
      if ((id || '') === here && !cur.arg) window.scrollTo({top:0, behavior:'smooth'}); else go(id || ''); break; }
    case 'open': go('recipe/' + id); break;
    case 'back': if (history.length > 1) history.back(); else go(''); break;
    case 'fav': { const was = S.fav.includes(id); S.fav = was ? S.fav.filter(x => x !== id) : [...S.fav, id]; toast('ok', was ? 'Прибрано з обраного' : 'Збережено в обране'); refresh(); break; }
    case 'add': { addToRation(id, S.plan.portions[BY_ID[id].mealType] || 1); refresh(); break; }
    case 'addDetail': { if (addToRation(id, S.ui.qty)) { S.ui.qty = 1; refresh(); history.length > 1 ? history.back() : go('ration'); } else refresh(); break; }
    case 'qty': S.ui.qty = +n; render(); break;
    case 'cat': S.ui.cat = id; document.querySelectorAll('.chip[data-a="cat"]').forEach(c => c.classList.toggle('on', c.dataset.id === id)); $('#grid').innerHTML = gridHTML(); break;
    case 'resetFilters': S.ui.q = ''; S.ui.cat = 'all'; render(); break;
    case 'focusSearch': { const q = $('#q'); if (q) { q.scrollIntoView({behavior:'smooth', block:'center'}); q.focus(); } else go(''); break; }
    case 'toGrid': $('#catalog')?.scrollIntoView({behavior:'smooth'}); break;
    case 'light': { const prev = shoppingItems(ration()); S.settings.hasElectricity = !S.settings.hasElectricity; S.plan.overrides = {}; syncChecked(prev); toast(S.settings.hasElectricity ? 'ok' : 'warn', S.settings.hasElectricity ? 'Світло увімкнено — раціон оновлено' : 'Режим «Без світла» — прилади з електрикою вимкнено'); persist(); render(); if (S.ui.sheet) renderSheet(); break; }
    case 'fridge': { const prev = shoppingItems(ration()); S.settings.hasFridge = !S.settings.hasFridge; S.plan.overrides={}; syncChecked(prev); persist(); render(); renderSheet(); break; }
    case 'time': { const prev = shoppingItems(ration()); S.settings.maxTimeMin = n === '' ? null : +n; S.plan.overrides={}; syncChecked(prev); persist(); render(); renderSheet(); break; }
    case 'budget': { const prev = shoppingItems(ration()); setBudget(+n); S.plan.overrides={}; S.plan.portions={...DEFAULT_PORTIONS}; syncChecked(prev); persist(); render(); if (S.ui.sheet) renderSheet(); break; }
    case 'equip': { const prev = shoppingItems(ration()), eq = S.settings.equipment, has = eq.includes(id);
      let next = id === 'none' ? (has ? ['none'] : ['none']) : (has ? eq.filter(x => x !== id) : [...eq.filter(x => x !== 'none'), id]);
      if (!next.length) next = ['none'];
      S.settings.equipment = next; S.plan.overrides={}; syncChecked(prev); persist(); render(); renderSheet(); break; }
    case 'sheet': S.ui.sheet = true; renderSheet(); break;
    case 'closeSheet': S.ui.sheet = false; renderSheet(); break;
    case 'sheetDone': S.ui.sheet = false; S.metrics.plansGenerated++;persist();renderSheet(); go('ration'); break;
    case 'portion': { const prev = shoppingItems(ration()), m=t.dataset.slot,next=Math.max(1,Math.min(5,(S.plan.portions[m]||1)+ +t.dataset.d)),trial={...S.plan.portions,[m]:next},check=buildRation(RECIPES,S.settings,S.plan.overrides,trial);if((S.plan.overrides[m]&&check.slots[m]?.id!==S.plan.overrides[m])||check.totalCost>S.settings.budget-reserveFor(S.settings.budget)){toast('warn','Ця кількість перевищує доступний бюджет із резервом');break}S.plan.portions=trial;syncChecked(prev);refresh();break; }
    case 'swapToggle': S.ui.swapOpen = S.ui.swapOpen === t.dataset.slot ? null : t.dataset.slot; render(); break;
    case 'swap': { S.ui.swapOpen = null; addToRation(id, S.plan.portions[BY_ID[id].mealType] || 1); refresh(); break; }
    case 'resetPlan': { const prev = shoppingItems(ration()); S.plan = {overrides:{}, portions:{...DEFAULT_PORTIONS}}; S.ui.swapOpen = null; S.metrics.plansGenerated++; syncChecked(prev); toast('ok', 'Раціон перебудовано автоматично'); refresh(); break; }
    case 'quick': { const prev = shoppingItems(ration()); S.plan = {overrides:{}, portions:{...DEFAULT_PORTIONS}}; S.ui.swapOpen = null; S.metrics.plansGenerated++; syncChecked(prev); persist(); toast('ok', 'Раціон зібрано під твій бюджет'); go('ration'); requestAnimationFrame(() => document.querySelectorAll('[data-a="quick"]').forEach(el => { el.classList.remove('pulse-ok'); void el.offsetWidth; el.classList.add('pulse-ok'); })); break; }
    case 'check': S.checked[t.dataset.key] = !S.checked[t.dataset.key]; refresh(); break;
    case 'clearChecked': S.checked = {}; toast('ok', 'Позначки списку очищено'); refresh(); break;
    case 'people': { const prev = shoppingItems(ration()); S.settings.peopleCount=+n; S.plan.overrides={}; S.plan.portions={...DEFAULT_PORTIONS}; syncChecked(prev); persist(); render(); renderSheet(); break; }
    case 'allergen': { const prev = shoppingItems(ration()); S.settings.avoidAllergens=S.settings.avoidAllergens.includes(id)?S.settings.avoidAllergens.filter(x=>x!==id):[...S.settings.avoidAllergens,id]; S.plan.overrides={}; syncChecked(prev); persist(); render(); renderSheet(); break; }
    case 'refreshPrices':refreshPrices();break;
    case 'export':exportBackup();break;
    case 'import':$('#import-state').click();break;
    case 'resetData':if(confirm('Стерти налаштування, список, обране та кеш цін на цьому пристрої?')){Object.values(KEYS).forEach(k=>localStorage.removeItem(k));FoodSOSPrices.reset();location.reload()}break;
    case 'completeShopping':toggleAllShopping();break;
  }
});
document.addEventListener('change',e=>{const t=e.target;if(t.matches('[data-a="choosePrice"]')){const ing=RECIPES.flatMap(r=>r.ingredients).find(i=>productKey(i.name)===t.dataset.key);if(ing){FoodSOSPrices.choose(ing,t.value);S.ui.priceMessage='Вибраний товар збережено; суми оновлено.';render();if(S.ui.sheet)renderSheet()}}if(t.id==='import-state'){importBackup(t.files?.[0]);t.value=''}});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { S.ui.q = e.target.value; $('#grid').innerHTML = gridHTML(); }
  if (e.target.id === 'budget') {
    const prev = shoppingItems(ration()), raw = e.target.value, v = Number(raw), err = $('#budgetErr');
    if (raw.trim() === '' || !Number.isFinite(v) || v <= 0) { setBudget(0); err.textContent = raw.trim() === '' ? 'Введи суму бюджету на день (від 1 грн)' : 'Бюджет має бути більшим за 0 грн'; }
    else { setBudget(Math.min(100000, Math.round(v))); err.textContent = v > 100000 ? 'Максимум 100 000 грн' : ''; }
    S.plan.overrides = {}; S.plan.portions = {...DEFAULT_PORTIONS}; syncChecked(prev); persist(); render();
    const ctaSpan = $('#sheet [data-a="sheetDone"] span'); if (ctaSpan) ctaSpan.textContent = `Показати раціон • ${rationCost(ration()).toFixed(2)} ₴`;
    document.querySelectorAll('#sheet .chip[data-a="budget"]').forEach(c => c.classList.toggle('on', +c.dataset.n === S.settings.budget));
  }
});
document.addEventListener('change',e=>{if(e.target.id==='budget'){const prev=shoppingItems(ration());S.plan.overrides={};S.plan.portions={...DEFAULT_PORTIONS};syncChecked(prev);persist();render();if(S.ui.sheet)renderSheet()}});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.ui.sheet) { S.ui.sheet = false; renderSheet(); } });
