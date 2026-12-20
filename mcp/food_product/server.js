'use strict';

// Role 01 FoodSOS MCP server. It reads the same recipe catalog as the website.
const recipes = require('../../assets/recipes.js');
const readline = require('node:readline');
const http = require('node:http');
const site = require('../../lib/site.js');
const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'];
const MEAL_LABELS = { breakfast: 'Сніданок', lunch: 'Обід', dinner: 'Вечеря', snack: 'Перекус' };
const EQUIPMENT = new Set(['none', 'kettle', 'stove', 'microwave']);
const RESERVE_RATE = 0.06;
let BRIDGE_PORT = Number(process.env.FOODSOS_BRIDGE_PORT) || 43177;
let bridgeFailure = false;
const bridgeEvents = [];
let bridgeSequence = Date.now() * 1000;
let lastBrowserPollAt = 0;
const TOOLS = [
  {
    name: 'get_budget_rules',
    description: 'Повертає правила бюджету FoodSOS, резерв, одиниці цін та критерії доступності обладнання.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  },
  {
    name: 'get_meal_scenario',
    description: 'Підбирає меню зі спільного каталогу FoodSOS та, коли сайт відкритий у браузері на цьому комп’ютері, в реальному часі додає його страви до раціону й кошика та показує сповіщення.',
    inputSchema: {
      type: 'object',
      properties: {
        budget: { type: 'number', minimum: 0, description: 'Денний бюджет у гривнях.' },
        equipment: { type: 'array', items: { type: 'string', enum: [...EQUIPMENT] }, description: 'Наявні пристрої: none, kettle, stove, microwave.' },
        electricity: { type: 'boolean', description: 'Чи доступна зараз електрика.' }
      },
      required: ['budget', 'equipment', 'electricity'], additionalProperties: false
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
  }
];

function getBudgetRules() {
  return {
    currency: 'UAH', priceBasis: 'ціна однієї порції зі спільного каталогу рецептів FoodSOS',
    reserve: { rate: RESERVE_RATE, minimumUah: 1, formula: 'max(1, ceil(budget * 0.06))', spendLimit: 'budget - reserve' },
    equipment: { allowed: [...EQUIPMENT], compatibility: 'Страва має вимагати none або один із переданих пристроїв; без електрики пристрої kettle та microwave недоступні.' },
    electricity: 'Страви з requiresElectricity=true недоступні, коли electricity=false.',
    meals: MEALS.map(id => ({ id, label: MEAL_LABELS[id] })),
    catalogCount: recipes.length
  };
}

function validateScenario(args) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw new Error('Аргументи мають бути JSON-об’єктом.');
  const keys = Object.keys(args);
  const extra = keys.filter(k => !['budget', 'equipment', 'electricity'].includes(k));
  if (extra.length) throw new Error(`Невідомі аргументи: ${extra.join(', ')}.`);
  if (typeof args.budget !== 'number' || !Number.isFinite(args.budget) || args.budget < 0 || args.budget > 1000000) throw new Error('budget має бути скінченним числом від 0 до 1 000 000 грн.');
  if (!Array.isArray(args.equipment) || args.equipment.some(x => typeof x !== 'string' || !EQUIPMENT.has(x))) throw new Error(`equipment має бути масивом із: ${[...EQUIPMENT].join(', ')}.`);
  if (new Set(args.equipment).size !== args.equipment.length) throw new Error('equipment не має містити повторів.');
  if (typeof args.electricity !== 'boolean') throw new Error('electricity має бути true або false.');
}

function getMealScenario(args) {
  validateScenario(args);
  const { budget, electricity } = args;
  const equipmentList = args.equipment;
  const equipment = new Set(equipmentList);
  const reserve = budget > 0 ? Math.max(1, Math.ceil(budget * RESERVE_RATE)) : 0;
  const spendLimit = Math.max(0, budget - reserve);
  const compatible = recipes.filter(recipe => {
    if (!electricity && recipe.requiresElectricity) return false;
    const available = electricity ? equipment : new Set([...equipment].filter(item => item !== 'kettle' && item !== 'microwave'));
    return (recipe.equipment || []).some(item => item === 'none' || available.has(item));
  });
  const byMeal = Object.fromEntries(MEALS.map(meal => [meal, compatible.filter(r => r.mealType === meal).sort((a, b) => a.priceUah - b.priceUah || a.id.localeCompare(b.id))]));
  const selected = [];
  let remaining = spendLimit;
  for (const meal of MEALS) {
    const mealRecipe = byMeal[meal].find(r => r.priceUah <= remaining);
    if (!mealRecipe) continue;
    selected.push({ id: mealRecipe.id, title: mealRecipe.title, mealType: meal, mealLabel: MEAL_LABELS[meal], priceUah: mealRecipe.priceUah, equipment: mealRecipe.equipment, requiresElectricity: mealRecipe.requiresElectricity });
    remaining = Math.round((remaining - mealRecipe.priceUah) * 100) / 100;
  }
  const total = Math.round(selected.reduce((sum, item) => sum + item.priceUah, 0) * 100) / 100;
  const allowedActions = [...new Set(selected.flatMap(item => item.equipment.includes('none') ? ['приготувати без кухонних приладів'] : item.equipment.map(device => `використати ${device}`)))];
  if (!electricity && equipmentList.some(item => item === 'kettle' || item === 'microwave')) allowedActions.push('не використовувати чайник і мікрохвильовку, доки немає електрики');
  return {
    status: selected.length === MEALS.length ? 'complete' : selected.length ? 'partial' : 'unavailable',
    budgetUah: budget, equipment: equipmentList, electricity, reserveUah: reserve, spendLimitUah: spendLimit, estimatedTotalUah: total,
    remainingUah: Math.round((budget - total) * 100) / 100, mealsSelected: selected.length,
    selectedMeals: selected, compatibleRecipes: compatible.map(r => ({ id: r.id, title: r.title, mealType: r.mealType, mealLabel: MEAL_LABELS[r.mealType], priceUah: r.priceUah, equipment: r.equipment, requiresElectricity: r.requiresElectricity })),
    allowedActions, constraints: electricity ? [] : ['Електричні пристрої не використовуються.', 'Чайник не працює без електрики; обрано лише сумісні рецепти.'],
    reason: budget === 0 ? 'Бюджет дорівнює нулю: меню не формується.' : selected.length === MEALS.length ? 'Усі чотири прийоми їжі вкладаються в бюджет після резерву.' : selected.length ? 'Бюджету після резерву вистачило лише на частину прийомів їжі.' : 'Немає сумісної страви, яка вкладається у доступну суму.'
  };
}

function publishScenario(scenario) {
  if (!scenario.selectedMeals.length) return { status: 'not-sent', message: 'Меню не сформовано, кошик не змінено.' };
  if (bridgeFailure) return {status:'offline', message:'Локальний сервер недоступний. Кошик не змінено.'};
  const now = Date.now();
  while (bridgeEvents.length && now - bridgeEvents[0].createdAt > 10 * 60 * 1000) bridgeEvents.shift();
  const event = { id: ++bridgeSequence, createdAt: now, scenario };
  bridgeEvents.push(event);
  while (bridgeEvents.length > 12) bridgeEvents.shift();
  return lastBrowserPollAt > now - 15000
    ? { status: 'queued', message: 'Сайт підключений. Меню очікує отримання браузером.' }
    : { status: 'waiting', message: 'Меню збережено на 10 хв. Відкрий http://127.0.0.1:' + BRIDGE_PORT + ' у браузері, поки MCP працює, щоб воно потрапило в кошик.' };
}

function startBrowserBridge() {
  const allowedOrigin = origin => ['https://foodsos-2.vercel.app', 'http://localhost:4173', 'http://127.0.0.1:4173', 'http://127.0.0.1:'+BRIDGE_PORT].includes(origin);
  const server = http.createServer((req, res) => {
    if (req.headers.host !== '127.0.0.1:'+BRIDGE_PORT) { res.writeHead(403); return res.end(); }
    if (!/^\/(events|health)(\?|$)/.test(req.url)) return site(req,res);
    const origin = req.headers.origin || (req.headers['sec-fetch-site'] === 'same-origin' ? 'http://'+req.headers.host : '');
    if (!allowedOrigin(origin)) { res.writeHead(403); return res.end(); }
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'content-type');
      res.setHeader('Access-Control-Allow-Private-Network', 'true');
      res.writeHead(204); return res.end();
    }
    const url = new URL(req.url, 'http://127.0.0.1');
    if (req.method !== 'GET' || !['/health', '/events'].includes(url.pathname)) { res.writeHead(404); return res.end(); }
    if (url.pathname === '/events') lastBrowserPollAt = Date.now();
    const payload = url.pathname === '/health'
      ? { ok: true, service: 'food_product' }
      : { events: bridgeEvents.filter(event => event.createdAt > Date.now()-600000 && event.id > (Number(url.searchParams.get('after')) || 0)) };
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(payload));
  });
  let retried = false;
  server.on('error', error => {
    if (!retried && error.code === 'EADDRINUSE') {
      // A second Codex session needs its own isolated cart.
      retried = true;
      return server.listen(0,'127.0.0.1');
    }
    bridgeFailure = true;
    process.stderr.write(`FoodSOS bridge unavailable: ${error.message}\n`);
  });
  server.on('listening', () => {
    BRIDGE_PORT = server.address().port;
    process.stderr.write(`FoodSOS listening on http://127.0.0.1:${BRIDGE_PORT}\n`);
  });
  server.listen(BRIDGE_PORT,'127.0.0.1');
  return server;
}

function toolError(message) { return { content: [{ type: 'text', text: message }], isError: true }; }
function handleTool(name, args = {}) {
  try {
    if (name === 'get_budget_rules') {
      if (Object.keys(args).length) throw new Error('get_budget_rules не приймає аргументів.');
      return getBudgetRules();
    }
    if (name === 'get_meal_scenario') {
      const scenario = getMealScenario(args);
      return { ...scenario, pageCart: publishScenario(scenario) };
    }
    throw new Error(`Невідомий інструмент: ${name}.`);
  } catch (error) { return { error: error.message }; }
}

function send(message) { process.stdout.write(`${JSON.stringify(message)}\n`); }
function handleMessage(message) {
  const { id, method, params = {} } = message;
  if (method === 'notifications/initialized' || method === 'notifications/cancelled') return;
  if (method === 'initialize') return send({ jsonrpc: '2.0', id, result: { protocolVersion: ['2024-11-05','2025-03-26','2025-06-18','2025-11-25'].includes(params.protocolVersion) ? params.protocolVersion : '2025-11-25', capabilities: { tools: { listChanged: false } }, serverInfo: { name: 'food_product', version: '1.0.0' } } });
  if (method === 'ping') return send({ jsonrpc: '2.0', id, result: {} });
  if (method === 'tools/list') return send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  if (method === 'tools/call') {
    const result = handleTool(params.name, params.arguments || {});
    const isError = Boolean(result && result.error);
    const content = [{ type: 'text', text: JSON.stringify(result) }];
    return send({ jsonrpc: '2.0', id, result: { content, structuredContent: result, ...(isError ? { isError: true } : {}) } });
  }
  if (id !== undefined) send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
}

function main() {
  const bridge = startBrowserBridge();
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.once('close', () => bridge.close());
  rl.on('line', line => {
    try { handleMessage(JSON.parse(line)); }
    catch (error) { send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: `Parse error: ${error.message}` } }); }
  });
}

if (require.main === module) main();
module.exports = { TOOLS, getBudgetRules, getMealScenario, handleTool, publishScenario, startBrowserBridge, validateScenario };
