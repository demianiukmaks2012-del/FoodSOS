# food_product

Сервер MCP працює через stdio. Інструкції з підключення до Codex є в [README](../../README.md). Порт за замовчуванням 43177. FOODSOS_BRIDGE_PORT дозволяє вибрати інший порт для локального сайту. Діагностика пишеться в stderr.

- get_budget_rules повертає валюту, резерв, список прийомів їжі та правила використання приладів.
- get_meal_scenario приймає budget у гривнях, equipment з переліку none, kettle, stove, microwave і логічне electricity. Результат використовує оцінки з assets/recipes.js. Кошик застосовує додаткові обмеження користувача.

```json
{"name":"get_meal_scenario","arguments":{"budget":100,"equipment":["kettle"],"electricity":false}}
```

pageCart.status має значення waiting до підключення сайту, queued після нещодавнього опитування, offline у разі помилки запуску або not-sent для порожнього меню. Підтвердженням застосування є перехід на екран покупок. Черга зберігає до 12 подій у пам’яті до 10 хвилин. Клієнт бере останню подію.
