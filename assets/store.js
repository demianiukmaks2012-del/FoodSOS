const BY_ID = Object.fromEntries(RECIPES.map(r => [r.id, r]));
const MEALS = [['breakfast','Сніданок'],['lunch','Обід'],['dinner','Вечеря'],['snack','Перекус']];
const MEAL_LABEL = Object.fromEntries(MEALS);
const EQUIP = [['kettle','Чайник'],['stove','Плита'],['microwave','Мікрохвильовка'],['none','Без техніки']];
const EQ_SHORT = {kettle:'Чайник',stove:'Плита',microwave:'Мікрохв.',none:'Без світла'};

/* ---------- 2. STORE ---------- */
const KEYS = {settings:'foodsos_settings_v1', fav:'foodsos_favorites_v1', checked:'foodsos_shopping_checked_v1', plan:'foodsos_plan_v2', metrics:'foodsos_metrics_v1'};
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const DEFAULT_PORTIONS = {breakfast:1, lunch:1, dinner:1, snack:1};
const S = {
  settings: {budget:100, peopleCount:1, equipment:['kettle'], hasElectricity:true, hasFridge:true, maxTimeMin:null, avoidAllergens:[], ...load(KEYS.settings, {})},
  fav: load(KEYS.fav, []),
  checked: load(KEYS.checked, {}),
  plan: {overrides:{}, portions:{...DEFAULT_PORTIONS}, ...load(KEYS.plan, {})},
  metrics: {plansGenerated:0, shoppingCompleted:0, ...load(KEYS.metrics,{})},
  ui: {q:'', cat:'all', swapOpen:null, qty:1, sheet:false, priceMessage:'', priceConfigured:null}
};
S.settings.peopleCount = Math.max(1,Math.min(8,Number(S.settings.peopleCount)||1));
S.settings.equipment = Array.isArray(S.settings.equipment) && S.settings.equipment.length ? S.settings.equipment : ['none'];
S.settings.avoidAllergens = Array.isArray(S.settings.avoidAllergens) ? S.settings.avoidAllergens : [];
const productKey = name => FoodSOSNutrition.key(name);
for (const recipe of RECIPES) recipe.ingredients.forEach((ing,i)=>{if(S.checked[`${recipe.id}:${i}`])S.checked[productKey(ing.name)]=true;});
const persist = () => { save(KEYS.settings, S.settings); save(KEYS.fav, S.fav); save(KEYS.checked, S.checked); save(KEYS.plan, S.plan); save(KEYS.metrics,S.metrics); };
