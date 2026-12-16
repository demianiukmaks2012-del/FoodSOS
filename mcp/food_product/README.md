# Role 01 — FoodSOS Product Manager & UX Researcher

`food_product` is a local MCP stdio server. It reads recipe names, meal types, required equipment, electricity flags, and portion prices from the root `index.html` at startup, so it uses the site's catalog rather than a parallel demo catalog. It also starts a loopback-only browser bridge on port `43177`; when `get_meal_scenario` is called, the open FoodSOS site receives the menu, rebuilds the shopping cart, and shows a toast.

## Run

From the repository root:

```powershell
node mcp/food_product/server.js
```

Configure the MCP client to launch `node` with the absolute path to `mcp/food_product/server.js`. The server writes MCP JSON-RPC messages to stdout; do not redirect normal logs into stdout. Bridge status messages go to stderr. It has no third-party npm dependencies.

To register it with Codex CLI on this computer, run:

```powershell
codex mcp add food_product -- node "C:\Users\PC\Documents\ChatGPT\FoodSOS\mcp\food_product\server.js"
codex mcp list
```

Restart Codex after registering the server so the agent can discover its tools. Alternatively, add this entry to `C:\Users\PC\.codex\config.toml`:

```toml
[mcp_servers.food_product]
command = "node"
args = ["C:\\Users\\PC\\Documents\\ChatGPT\\FoodSOS\\mcp\\food_product\\server.js"]
startup_timeout_sec = 10
```

## Tools

- `get_budget_rules()` returns the project's UAH price basis, 6% reserve (minimum ₴1), spending limit rule, equipment list, electricity constraints, and meal categories.
- `get_meal_scenario(budget, equipment, electricity)` checks the shared catalog, chooses compatible meals that fit the budget after reserve, and returns compatible candidates, estimated total, remaining amount, and allowed actions. It also queues selected meals for the open site; the response's `pageCart` field says whether a page was connected or the menu is waiting.

Equipment values: `none`, `kettle`, `stove`, `microwave`. With `electricity=false`, the kettle and microwave are treated as unavailable. A zero budget returns an explicit `unavailable` scenario. Invalid, negative, non-finite, excessively large, or malformed inputs return tool errors rather than invented results.

## Examples

```json
{"name":"get_budget_rules","arguments":{}}
```

```json
{"name":"get_meal_scenario","arguments":{"budget":100,"equipment":["kettle"],"electricity":false}}
```

The second example never selects a recipe that requires a working kettle or other electric appliance. If the MCP server is running and `https://foodsos-2.vercel.app/` is open in a browser on the same computer, the page applies the menu and opens the shopping list automatically. The browser may ask to allow local network access. Prices are the app's existing per-portion estimates, not live store prices.

## Tests

```powershell
node --test mcp/food_product/server.test.js
```

Tests cover successful calls and boundary/error cases for both tools, including the ₴100 no-power kettle scenario, zero budget, negative budget, unknown equipment, MCP discovery, and stdio calls.
