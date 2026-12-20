'use strict';
const localBridge = location.hostname === '127.0.0.1' && location.port !== '4173';
const endpoint = localBridge ? '/events' : 'http://127.0.0.1:43177/events';
const cursorKey = 'foodsos_mcp_event';
let enabled = load('foodsos_sync',localBridge);
let active = false, failures = 0, timer;
let cursor = Number(load(cursorKey,0)) || 0;
let connected = false;

function updateBridgeStatus() {
  const status = document.getElementById('bridge-status');
  if (!status) return;
  status.textContent = !enabled ? 'Меню з Codex' : connected ? 'Codex підключено'
    : failures ? 'MCP недоступний. Перевір, чи відкрито Codex.' : 'Підключення до Codex…';
  status.classList.toggle('online',connected);
  if (enabled && failures && !localBridge) {
    const link = document.createElement('a');
    link.href = 'http://127.0.0.1:43177/';
    link.textContent = 'Відкрити локально';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    status.append(' ',link);
  }
  document.getElementById('bridge-retry').textContent = !enabled ? 'Підключити MCP'
    : failures ? 'Повторити' : 'Від’єднати';
}

async function poll() {
  clearTimeout(timer);
  if (!enabled || active || document.hidden) return;
  active = true;
  try {
    const response = await fetch(endpoint+'?after='+cursor, {
      cache:'no-store', signal:AbortSignal.timeout(4500)
    });
    if (!response.ok) throw Error('Bridge unavailable');
    const {events} = await response.json();
    if (!Array.isArray(events)) throw Error('Invalid response');
    if (!enabled) return;
    connected = true;
    failures = 0;
    const event = events.filter(e=>Number.isSafeInteger(e.id) && e.id > cursor).at(-1);
    if (event) {
      if (event.id > Number(load(cursorKey,0))) {
        applyMcpScenario(event.scenario);
        save(cursorKey,event.id);
      }
      cursor = event.id;
    }
  } catch {
    connected = false;
    failures++;
  } finally {
    active = false;
    updateBridgeStatus();
    if (enabled && !document.hidden) timer = setTimeout(poll, Math.min(30000,1500*2**Math.min(failures,5)));
  }
}

document.addEventListener('click',e=>{
  if (e.target.id !== 'bridge-retry') return;
  enabled = !enabled || failures > 0;
  save('foodsos_sync',enabled);
  connected = false;
  failures = 0;
  updateBridgeStatus();
  poll();
});
document.addEventListener('visibilitychange',poll);
render();
poll();
