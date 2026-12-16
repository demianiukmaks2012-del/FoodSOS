'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const readline = require('node:readline');
const path = require('node:path');
const { getBudgetRules, getMealScenario, handleTool } = require('./server.js');

test('get_budget_rules returns FoodSOS reserve and meal constraints', () => {
  const rules = getBudgetRules();
  assert.equal(rules.reserve.rate, 0.06);
  assert.equal(rules.reserve.minimumUah, 1);
  assert.deepEqual(rules.meals.map(x => x.id), ['breakfast', 'lunch', 'dinner', 'snack']);
  assert.equal(rules.catalogCount, 19);
});

test('get_budget_rules rejects unsupported arguments', () => {
  const result = handleTool('get_budget_rules', { budget: 100 });
  assert.match(result.error, /не приймає аргументів/);
});

test('100 UAH, kettle, no electricity never requires an electric kettle', () => {
  const result = getMealScenario({ budget: 100, equipment: ['kettle'], electricity: false });
  assert.ok(result.compatibleRecipes.length > 0);
  assert.ok(result.compatibleRecipes.every(r => !r.requiresElectricity && !r.equipment.includes('kettle') && !r.equipment.includes('microwave')));
  assert.ok(result.estimatedTotalUah <= result.spendLimitUah);
  assert.ok(result.reserveUah >= 6);
  assert.ok(result.constraints.some(x => x.includes('Чайник не працює')));
});

test('zero-budget scenario is an explicit edge case and selects no meals', () => {
  const result = getMealScenario({ budget: 0, equipment: ['none'], electricity: false });
  assert.equal(result.status, 'unavailable');
  assert.equal(result.mealsSelected, 0);
  assert.equal(result.estimatedTotalUah, 0);
});

test('get_meal_scenario rejects negative budgets and unknown equipment', () => {
  assert.throws(() => getMealScenario({ budget: -1, equipment: ['kettle'], electricity: true }), /від 0/);
  assert.throws(() => getMealScenario({ budget: 100, equipment: ['oven'], electricity: true }), /equipment/);
});

test('MCP tool errors are returned as tool errors for invalid input', () => {
  const result = handleTool('get_meal_scenario', { budget: '100', equipment: ['kettle'], electricity: false });
  assert.match(result.error, /budget має бути/);
});

test('stdio MCP server initializes, lists two tools, and serves a real scenario', async () => {
  const child = spawn(process.execPath, [path.join(__dirname, 'server.js')], { stdio: ['pipe', 'pipe', 'pipe'] });
  const lines = readline.createInterface({ input: child.stdout });
  const waiting = [];
  lines.on('line', line => waiting.shift()?.(JSON.parse(line)));
  const request = message => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('MCP server response timed out')), 3000);
    waiting.push(value => { clearTimeout(timer); resolve(value); });
    child.stdin.write(`${JSON.stringify(message)}\n`);
  });
  try {
    const init = await request({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'test', version: '1' } } });
    assert.equal(init.result.serverInfo.name, 'food_product');
    child.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
    const list = await request({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
    assert.deepEqual(list.result.tools.map(tool => tool.name), ['get_budget_rules', 'get_meal_scenario']);
    const rules = await request({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'get_budget_rules', arguments: {} } });
    assert.equal(rules.result.structuredContent.reserve.rate, 0.06);
    const scenario = await request({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'get_meal_scenario', arguments: { budget: 100, equipment: ['kettle'], electricity: false } } });
    assert.equal(scenario.result.structuredContent.budgetUah, 100);
    assert.ok(scenario.result.structuredContent.compatibleRecipes.every(r => !r.requiresElectricity && !r.equipment.includes('kettle')));
  } finally {
    child.kill(); lines.close();
  }
});
