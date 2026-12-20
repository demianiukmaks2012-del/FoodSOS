(() => {
  // Typical food-composition averages per 100 g. Values are estimates; packaged labels take precedence.
  const FOODS = [
    [/арахісова паста/, {kcal:588,p:25,f:50,c:20}], [/арахіс/, {kcal:567,p:25.8,f:49.2,c:16.1}],
    [/вівсян/, {kcal:389,p:13.2,f:6.5,c:67.7}], [/банан/, {kcal:89,p:1.1,f:.3,c:22.8}],
    [/цукор/, {kcal:400,p:0,f:0,c:100}], [/мед/, {kcal:304,p:.3,f:0,c:82.4}],
    [/хлібці кукурудз|хлібці/, {kcal:390,p:8,f:3.5,c:84}], [/хліб|лаваш/, {kcal:265,p:8.9,f:3.2,c:49.4}],
    [/плавлений сир/, {kcal:260,p:15.5,f:20,c:3}], [/твердий сир/, {kcal:402,p:25,f:33,c:1.3}],
    [/яйц/, {kcal:143,p:12.6,f:10.6,c:1.1}], [/огір/, {kcal:15,p:.65,f:.11,c:3.63}],
    [/помідор/, {kcal:18,p:.9,f:.2,c:3.9}], [/моркв/, {kcal:41,p:.9,f:.2,c:9.6}],
    [/картопл.*пластівц/, {kcal:354,p:8,f:1,c:78}], [/картопл/, {kcal:77,p:2,f:.1,c:17}],
    [/кускус/, {kcal:376,p:12.8,f:.6,c:77.4}], [/горошок/, {kcal:60,p:4.5,f:.5,c:10}],
    [/локшин/, {kcal:450,p:10,f:17,c:65}], [/макарон/, {kcal:370,p:12,f:2,c:73}],
    [/кукурудз/, {kcal:86,p:3.4,f:1.5,c:18.6}], [/квасол/, {kcal:95,p:7.5,f:.5,c:15}],
    [/кетчуп/, {kcal:112,p:1.3,f:.1,c:27}], [/гірчиц/, {kcal:66,p:5,f:5,c:6}],
    [/греч/, {kcal:343,p:13.3,f:3.4,c:71.5}], [/печериц|гриб/, {kcal:27,p:2.5,f:.3,c:4}],
    [/олія/, {kcal:884,p:0,f:100,c:0}], [/часник/, {kcal:149,p:6.4,f:.5,c:33}],
    [/масло/, {kcal:717,p:.9,f:81,c:.1}], [/сухар|сухарик/, {kcal:375,p:11,f:5,c:70}],
    [/сардин|скумбр|рибн.*консер/, {kcal:208,p:24,f:11,c:0}], [/печив/, {kcal:455,p:7,f:16,c:72}], [/цибул|зелень|кріп/, {kcal:40,p:1.5,f:.1,c:9.3}],
    [/яблук/, {kcal:52,p:.3,f:.2,c:14}], [/йогурт|кефір/, {kcal:61,p:3.5,f:3.3,c:4.7}],
    [/молоко/, {kcal:53,p:3.2,f:2.5,c:4.7}], [/насінн/, {kcal:584,p:21,f:51,c:20}],
    [/рисов.*пластівц/, {kcal:360,p:7,f:1,c:80}], [/соєвий соус/, {kcal:53,p:8,f:0,c:.6}],
    [/чай/, {kcal:1,p:0,f:0,c:0}], [/лимон/, {kcal:29,p:1.1,f:.3,c:9.3}],
    [/питна вода|вода/, {kcal:0,p:0,f:0,c:0}]
  ];
  const pieces = name => /банан/.test(name) ? 120 : /яблук/.test(name) ? 180 : /огір/.test(name) ? 150 : /помідор/.test(name) ? 120 : /яйц/.test(name) ? 50 : /картопл/.test(name) ? 150 : /лимон/.test(name) ? 10 : /хлібці/.test(name) ? 8 : /хліб|скиб/.test(name) ? 30 : /лаваш/.test(name) ? 60 : /сирок/.test(name) ? 70 : /чай/.test(name) ? 2 : /печив/.test(name) ? 15 : 30;
  function profile(name) {
    const key = String(name || '').toLocaleLowerCase('uk-UA');
    const row = FOODS.find(([pattern]) => pattern.test(key));
    return row ? row[1] : null;
  }
  function measure(item) {
    const name = String(item?.name || '').toLocaleLowerCase('uk-UA');
    const amount = String(item?.amount || '').toLocaleLowerCase('uk-UA').replace(',', '.');
    const explicit = amount.match(/\((\d+(?:\.\d+)?)\s*(г|мл)\)/);
    if (explicit) return Number(explicit[1]);
    const raw = (amount.match(/\d+(?:\.\d+)?/) || ['0'])[0];
    const n = Number(raw);
    if (/кг/.test(amount)) return n * 1000;
    if (/\bг\b|грам|мл/.test(amount)) return n;
    if (/ст\.?\s*л/.test(amount)) return n * (/олія|соус/.test(name) ? 13.5 : /арахісова паста/.test(name) ? 16 : 15);
    if (/ч\.?\s*л/.test(amount)) return n * (/мед/.test(name) ? 7 : 4);
    if (/скиб/.test(amount)) return n * 30;
    if (/лист/.test(amount)) return n * pieces(name);
    if (/пачк/.test(amount)) return n * (/локшин/.test(name) ? 70 : 100);
    if (/шт|штук|пакет/.test(amount)) return n * pieces(name);
    return n;
  }
  function ingredient(item, multiplier = 1) {
    const p = profile(item?.name);
    if (!p) return null;
    const grams = measure(item) * multiplier;
    const scale = grams / 100;
    return {grams, kcal:p.kcal*scale, protein:p.p*scale, fat:p.f*scale, carbs:p.c*scale,
      per100:{kcal:p.kcal, protein:p.p, fat:p.f, carbs:p.c}, uncertain:/або|варіант/i.test(String(item?.name||''))};
  }
  function recipe(recipe, multiplier = 1) {
    if (!recipe?.ingredients?.length) return null;
    const total = {kcal:0, protein:0, fat:0, carbs:0};
    for (const item of recipe.ingredients) {
      const n = ingredient(item, multiplier); if (!n) return null;
      for (const k of Object.keys(total)) total[k] += n[k];
    }
    return Object.fromEntries(Object.entries(total).map(([k,v]) => [k,Math.round(v*10)/10]));
  }
  const key = name => {
    let s=String(name||'').toLocaleLowerCase('uk-UA').replace(/швидкого приготування|свіж(ий|а)|консервован(а|ий|е)|смажен(ий|а)/g,' ').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
    if (/вівсяні пластівці/.test(s)) return 'вівсяні пластівці';
    if (/кукурудза/.test(s)) return 'кукурудза';
    if (/зелений горошок/.test(s)) return 'зелений горошок';
    if (/банан/.test(s)) return 'банан';
    if (/арахісова паста/.test(s)) return 'арахісова паста';
    return s;
  };
  const ALLERGENS = [
    ['peanuts','Арахіс',/арахіс/],['milk','Молоко',/молоко|йогурт|кефір|сир|вершкове масло/],
    ['eggs','Яйця',/яйц/],['gluten','Глютен',/хліб|лаваш|макарон|локшин|кускус|вівсян/],
    ['soy','Соя',/соєв/],['fish','Риба',/сардин|скумбр|рибн/]
  ];
  function allergens(recipe) {
    const names=(recipe?.ingredients||[]).map(i=>i.name).join(' ').toLocaleLowerCase('uk-UA');
    return ALLERGENS.filter(([, ,re])=>re.test(names)).map(([id,label])=>({id,label}));
  }
  window.FoodSOSNutrition = {profile,measure,ingredient,recipe,key,allergens,allergenOptions:ALLERGENS.map(([id,label])=>({id,label}))};
})();
