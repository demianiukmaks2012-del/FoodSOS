'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {once} = require('node:events');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
delete process.env.FOODSOS_PARSE_API_KEY;
const {getMealScenario,startBrowserBridge,publishScenario} = require('../mcp/food_product/server');
const scenario = getMealScenario({budget:100,equipment:['kettle'],electricity:false});

test('browser planner accepts the MCP menu and preserves it on constraint failure',()=>{
  const ctx = vm.createContext({
    localStorage:{getItem:()=>null,setItem:()=>{}},render(){},toast(){},
    go(route){ assert.equal(route,'shopping'); }
  });
  ctx.window = ctx;
  for (const file of ['nutrition','catalog-prices','prices','recipes','store','planner','cart']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../assets',file+'.js'),'utf8'),ctx);
  }
  const run = code=>vm.runInContext(code,ctx);
  assert.ok(run('RECIPES.every(r=>r.priceUah===recipePrice(r))'));
  ctx.menu = scenario;
  run('applyMcpScenario(menu)');
  assert.equal(run('ration().totalCost'),89);
  assert.equal(run('S.metrics.plansGenerated'),1);
  assert.equal(run('rationCount(ration())'),4);
  run('S.settings.maxTimeMin=0; S.checked={apple:true}; applyMcpScenario(menu)');
  assert.equal(run('S.metrics.plansGenerated'),1);
  assert.equal(run('S.checked.apple'),true);
});

test('bridge delivers a queued menu once per cursor, restricts origins and handles missing price credentials',async t=>{
  const server = startBrowserBridge();
  t.after(()=>server.close());
  await once(server,'listening');
  const base = 'http://127.0.0.1:'+server.address().port;
  const headers = {Origin:'https://foodsos-2.vercel.app'};
  const get = (route,options={headers})=>fetch(base+route,options);
  assert.equal((await get('/events',{headers:{Origin:'https://example.org'}})).status,403);
  assert.equal((await get('/events',{headers,method:'OPTIONS'})).status,204);
  assert.equal((await get('/')).status,200);
  assert.equal((await get('/server.js')).status,404);
  assert.equal((await (await get('/api/status')).json()).configured,false);
  assert.equal((await get('/api/prices?query=milk')).status,503);
  assert.equal((await get('/api/prices')).status,400);
  publishScenario(scenario);
  const {events} = await (await get('/events?after=0')).json();
  assert.equal(events.length,1);
  assert.equal(events[0].scenario.estimatedTotalUah,89);
  assert.deepEqual(await (await get('/events?after='+events[0].id)).json(),{events:[]});
});
