function applyMcpScenario(scenario) {
  if (!scenario || !Array.isArray(scenario.selectedMeals) || !scenario.selectedMeals.length) return;
  const selected = scenario.selectedMeals.filter(meal => BY_ID[meal.id] && BY_ID[meal.id].mealType === meal.mealType);
  if (!selected.length || selected.length !== scenario.selectedMeals.length) return;
  const prior = { settings: {...S.settings, equipment:[...S.settings.equipment], avoidAllergens:[...S.settings.avoidAllergens]}, plan:S.plan, checked:S.checked };
  const budget = Math.max(1, Math.min(1000000, Number(scenario.budgetUah) || 1));
  S.settings.budget = budget;
  S.settings.hasElectricity = Boolean(scenario.electricity);
  S.settings.equipment = Array.isArray(scenario.equipment) ? scenario.equipment.filter(x => ['kettle','stove','microwave','none'].includes(x)) : ['none'];
  S.plan = {overrides:Object.fromEntries(selected.map(meal => [meal.mealType,meal.id])),portions:{...DEFAULT_PORTIONS}};
  S.checked = {};
  const current = ration();
  const allApplied = selected.every(meal => current.slots[meal.mealType]?.id === meal.id);
  if (!allApplied) {
    S.settings = prior.settings; S.plan = prior.plan; S.checked = prior.checked;
    toast('warn', 'Не вдалося застосувати меню: перевір ціни, порції та обмеження.');
    return;
  }
  S.metrics.plansGenerated++;
  persist(); render(); go('shopping');
  toast('ok', `Меню з MCP додано до кошика · ${selected.length} страв`);
}
