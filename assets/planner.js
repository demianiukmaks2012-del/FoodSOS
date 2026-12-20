/* ---------- 3. PLANNER (pure) ---------- */
function isCompatible(r, s) {
  if (!s.hasElectricity && r.requiresElectricity) return false;
  if (!s.hasFridge && r.requiresFridge) return false;
  if (s.maxTimeMin !== null && r.prepTimeMin > s.maxTimeMin) return false;
  const eqList = Array.isArray(s.equipment) ? s.equipment : [];
  const eq = eqList.length ? eqList : ['none'];
  if (!r.equipment.some(e => e === 'none' || eq.includes(e))) return false;
  if (!s.hasElectricity && !r.equipment.some(e => e === 'none' || (e === 'stove' && eq.includes('stove')))) return false;
  const allergens=FoodSOSNutrition.allergens(r).map(x=>x.id);
  if ((s.avoidAllergens||[]).some(a=>allergens.includes(a))) return false;
  return true;
}
const reserveFor = budget => budget > 0 ? Math.max(1,Math.ceil(budget*.06)) : 0;
function ingredientPrice(i) { const p=FoodSOSPrices.portionCost(i); return p===null?(Number(i.priceUah)||0):p; }
function recipePrice(r) { return r.ingredients.reduce((sum,i)=>sum+ingredientPrice(i),0); }
function recipePriceState(r) { const matched=r.ingredients.filter(i=>FoodSOSPrices.portionCost(i)!==null).length; return {matched,total:r.ingredients.length,all:matched===r.ingredients.length}; }
function macroText(n) { return n ? `<span class="nutrition-line">≈ ${Math.round(n.kcal)} ккал · Б ${Math.round(n.protein)} г · Ж ${Math.round(n.fat)} г · В ${Math.round(n.carbs)} г</span>` : ''; }
function buildRation(recipes, s, overrides, portions=DEFAULT_PORTIONS) {
  const empty = () => ({breakfast:null,lunch:null,dinner:null,snack:null});
  const b=Number(s.budget)||0;
  if(!Number.isFinite(b)||b<=0)return {status:'impossible',slots:empty(),totalCost:0,remaining:0,reason:'Вкажи денний бюджет від 1 грн.',alternatives:[{title:'Перевір запаси в кімнаті',description:'Якщо базові продукти вже є, познач їх у списку покупок.',cost:0}]};
  const ok=recipes.filter(r=>isCompatible(r,s));
  if(!ok.length)return {status:'impossible',slots:empty(),totalCost:0,remaining:b,reason:'За цими умовами сумісних страв не знайдено.',alternatives:[{title:'Перевір умови',description:'Дозволь інший прилад, додай світло або збільш ліміт часу.',cost:0}]};
  const cost=(r,m=r.mealType)=>recipePrice(r)*(Number(portions[m])||1)*(Number(s.peopleCount)||1);
  const attempt=limit=>{
    const slots=empty();let left=limit;
    for(const [m] of MEALS){const id=overrides&&overrides[m];if(!id)continue;const r=ok.find(x=>x.id===id&&x.mealType===m);if(r&&cost(r,m)<=left){slots[m]=r;left-=cost(r,m)}}
    const matchesGear=r=>(Array.isArray(s.equipment)?s.equipment:[]).some(e=>e!=='none'&&r.equipment.includes(e));
    const sorted=m=>ok.filter(r=>r.mealType===m).sort((a,c)=>cost(a,m)-cost(c,m));
    MEALS.forEach(([m],i)=>{if(slots[m])return;const candidates=sorted(m);if(!candidates.length)return;
      const future=MEALS.slice(i+1).reduce((sum,[next])=>slots[next]?sum:sum+(sorted(next)[0]?cost(sorted(next)[0],next):0),0);
      const fit=candidates.filter(r=>cost(r,m)<=left-future);if(!fit.length)return;
      const preferred=fit.filter(matchesGear),pool=preferred.length?preferred:fit;slots[m]=pool[pool.length-1];left-=cost(slots[m],m);
    });return slots;
  };
  const reserve=reserveFor(b),spendLimit=Math.max(0,b-reserve),slots=attempt(spendLimit);
  const count=Object.values(slots).filter(Boolean).length;
  const total=MEALS.reduce((sum,[m])=>sum+(slots[m]?cost(slots[m],m):0),0);
  if(!count)return {status:'impossible',slots,totalCost:0,remaining:b,reason:`Після резерву ${reserve} грн не вистачає на сумісну страву.`,alternatives:[{title:'Перевір запаси',description:'Познач продукти, які вже маєш, або збільш бюджет.',cost:0}]};
  if(count<4)return {status:'partial',slots,totalCost:total,remaining:b-total,reason:`Після резерву ${reserve} грн бюджету вистачило лише на ${count} з 4 прийомів їжі.`,alternatives:[{title:'Перевір запаси в кімнаті',description:'Познач продукти, які вже є, або збільш бюджет.',cost:0}]};
  return {status:'ok',slots,totalCost:total,remaining:b-total,reserve,alternatives:[]};
}
const ration = () => buildRation(RECIPES, S.settings, S.plan.overrides, S.plan.portions);
const compatible = () => RECIPES.filter(r => isCompatible(r, S.settings));
const rationCost = r => r.totalCost;
const rationCount = r => Object.values(r.slots).filter(Boolean).length;
function dayMacros(r) {const total={kcal:0,protein:0,fat:0,carbs:0};MEALS.forEach(([m])=>{const rec=r.slots[m];if(!rec)return;const n=FoodSOSNutrition.recipe(rec,(S.plan.portions[m]||1)*S.settings.peopleCount);if(n)for(const k of Object.keys(total))total[k]+=n[k]});return Object.fromEntries(Object.entries(total).map(([k,v])=>[k,Math.round(v*10)/10]))}
