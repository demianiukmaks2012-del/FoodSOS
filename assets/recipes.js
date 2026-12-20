const RECIPES = [
  {
    "id": "oatmeal-kettle-banana",
    "title": "Вівсянка в чашці з бананом",
    "description": "Швидкий теплий сніданок за 7 хвилин — лише залити окропом у мисці.",
    "mealType": "breakfast",
    "priceUah": 22,
    "prepTimeMin": 7,
    "difficulty": "Легко",
    "equipment": [
      "kettle"
    ],
    "requiresElectricity": true,
    "requiresFridge": false,
    "image": "https://images.unsplash.com/photo-1517673400267-0251440c45dc?auto=format&fit=crop&w=640&q=80",
    "safetyNote": "Заливайте вівсянку окропом у чашці чи тарілці, ніколи не засипайте пластівці всередину електрочайника.",
    "ingredients": [
      {
        "name": "Вівсяні пластівці швидкого приготування",
        "amount": "70 г",
        "priceUah": 8
      },
      {
        "name": "Банан",
        "amount": "1 шт",
        "priceUah": 11
      },
      {
        "name": "Цукор або мед",
        "amount": "1 ч. л.",
        "priceUah": 3
      }
    ],
    "steps": [
      "Насипте 70 г вівсянки у глибоку тарілку або велику чашку.",
      "Закип'ятіть воду в чайнику та залийте пластівці так, щоб вода ледь їх покривала.",
      "Накрийте блюдцем і зачекайте 5 хвилин, поки вівсянка набухне.",
      "Наріжте банан кружальцями, додайте цукор і перемішайте."
    ]
  },
  {
    "id": "sandwich-cheese-no-cook",
    "title": "Бутерброди з плавленим сирком та огірком",
    "description": "Ситний сніданок без світла, чайника та плити за 4 хвилини.",
    "mealType": "breakfast",
    "priceUah": 24,
    "prepTimeMin": 4,
    "difficulty": "Легко",
    "equipment": [
      "none"
    ],
    "requiresElectricity": false,
    "requiresFridge": true,
    "image": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=640&q=80",
    "ingredients": [
      {
        "name": "Хліб тостовий або батон",
        "amount": "3 скибки",
        "priceUah": 8
      },
      {
        "name": "Плавлений сирок",
        "amount": "1 шт (70 г)",
        "priceUah": 11
      },
      {
        "name": "Свіжий огірок",
        "amount": "0.5 шт",
        "priceUah": 5
      }
    ],
    "steps": [
      "Візьміть 3 скибки хліба та рівномірно намажте їх плавленим сирком.",
      "Помийте огірок і наріжте тонкими кружальцями.",
      "Викладіть огірок зверху на сирок — сніданок готовий."
    ]
  },
  {
    "id": "scrambled-eggs-pan",
    "title": "Яєчня з помідором на пательні",
    "description": "Класичний білковий сніданок за 10 хвилин.",
    "mealType": "breakfast",
    "priceUah": 29,
    "prepTimeMin": 10,
    "difficulty": "Легко",
    "equipment": [
      "stove"
    ],
    "requiresElectricity": false,
    "requiresFridge": true,
    "image": "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=640&q=80",
    "ingredients": [
      {
        "name": "Курячі яйця",
        "amount": "2 шт",
        "priceUah": 14
      },
      {
        "name": "Помідор",
        "amount": "1 шт",
        "priceUah": 10
      },
      {
        "name": "Олія та сіль",
        "amount": "1 ст. л.",
        "priceUah": 2
      },
      {
        "name": "Хліб",
        "amount": "1 скибка",
        "priceUah": 3
      }
    ],
    "steps": [
      "Розігрійте пательню з 1 столовою ложкою олії на середньому вогні.",
      "Наріжте помідор кубиками та обсмажте 2 хвилини.",
      "Розбийте яйця на пательню, посоліть і смажте 4–5 хвилин до готовності білка."
    ]
  },
  {
    "id": "mug-omelette-microwave",
    "title": "Омлет у чашці в мікрохвильовці",
    "description": "Без миття пательні: збив виделкою і поставив на 2 хвилини.",
    "mealType": "breakfast",
    "priceUah": 25,
    "prepTimeMin": 5,
    "difficulty": "Легко",
    "equipment": [
      "microwave"
    ],
    "requiresElectricity": true,
    "requiresFridge": true,
    "image": "https://images.unsplash.com/photo-1510693206972-df098062cb71?auto=format&fit=crop&w=640&q=80",
    "ingredients": [
      {
        "name": "Курячі яйця",
        "amount": "2 шт",
        "priceUah": 14
      },
      {
        "name": "Молоко або вода",
        "amount": "2 ст. л.",
        "priceUah": 3
      },
      {
        "name": "Твердий сир",
        "amount": "20 г",
        "priceUah": 8
      }
    ],
    "steps": [
      "Розбийте 2 яйця у велику керамічну чашку, додайте молоко та дрібку солі.",
      "Добре збийте виделкою і додайте натертий або дрібно нарізаний сир.",
      "Поставте в мікрохвильовку на 1 хвилину, перемішайте і готуйте ще 1 хвилину."
    ]
  },
  {
    "id": "couscous-kettle-peas",
    "title": "Кускус з зеленим горошком та олією",
    "description": "Ідеальний студентський обід: 5 хвилин під кришкою і готово.",
    "mealType": "lunch",
    "priceUah": 29,
    "prepTimeMin": 8,
    "difficulty": "Легко",
    "equipment": [
      "kettle"
    ],
    "requiresElectricity": true,
    "requiresFridge": false,
    "image": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=640&q=80",
    "safetyNote": "Запарюйте кускус у тарілці, заливаючи окропом з чайника.",
    "ingredients": [
      {
        "name": "Кускус",
        "amount": "80 г",
        "priceUah": 12
      },
      {
        "name": "Консервований зелений горошок",
        "amount": "100 г",
        "priceUah": 12
      },
      {
        "name": "Соняшникова олія та спеції",
        "amount": "1 ст. л.",
        "priceUah": 5
      }
    ],
    "steps": [
      "Висипте 80 г кускусу в глибоку тарілку та додайте дрібку солі.",
      "Залийте окропом з чайника (приблизно 120 мл, на 1 см вище крупи).",
      "Накрийте тарілкою на 5 хвилин.",
      "Розпушіть виделкою, додайте олію та зелений горошок."
    ]
  },
  {
    "id": "noodles-kettle-egg-safe",
    "title": "Локшина швидкого приготування з сиром у мисці",
    "description": "Покращений студентський обід із заливанням окропом у тарілці.",
    "mealType": "lunch",
    "priceUah": 27,
    "prepTimeMin": 7,
    "difficulty": "Легко",
    "equipment": [
      "kettle"
    ],
    "requiresElectricity": true,
    "requiresFridge": true,
    "image": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=640&q=80",
    "safetyNote": "Усі інгредієнти кладіть у глибоку миску та заливайте окропом з чайника. У колбі чайника грійте лише чисту воду!",
    "ingredients": [
      {
        "name": "Локшина швидкого приготування",
        "amount": "1 пачка",
        "priceUah": 15
      },
      {
        "name": "Плавлений сирок",
        "amount": "0.5 шт",
        "priceUah": 6
      },
      {
        "name": "Кукурудза консервована",
        "amount": "2 ст. л.",
        "priceUah": 6
      }
    ],
    "steps": [
      "Покладіть локшину та спеції з пачки у глибоку миску.",
      "Закип'ятіть чисту воду в чайнику та залийте локшину окропом.",
      "Накрийте кришкою на 4 хвилини.",
      "Додайте шматочки плавленого сирку та кукурудзу, перемішайте до розчинення сиру."
    ]
  },
  {
    "id": "pita-bean-wrap-no-cook",
    "title": "Лаваш із квасолею та кукурудзою",
    "description": "Повноцінний ситний обід без світла, плити й холодильника.",
    "mealType": "lunch",
    "priceUah": 34,
    "prepTimeMin": 6,
    "difficulty": "Легко",
    "equipment": [
      "none"
    ],
    "requiresElectricity": false,
    "requiresFridge": false,
    "image": "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=640&q=80",
    "ingredients": [
      {
        "name": "Тонкий лаваш",
        "amount": "1 лист",
        "priceUah": 10
      },
      {
        "name": "Консервована квасоля",
        "amount": "120 г",
        "priceUah": 15
      },
      {
        "name": "Свіжа морква або огірок",
        "amount": "60 г",
        "priceUah": 5
      },
      {
        "name": "Кетчуп або гірчиця",
        "amount": "1 ст. л.",
        "priceUah": 4
      }
    ],
    "steps": [
      "Розкладіть лист лаваша на столі та змастіть соусом.",
      "Викладіть консервовану квасолю (попередньо злийте рідину).",
      "Додайте дрібно нарізаний огірок або натерту моркву.",
      "Щільно загорніть лаваш рулетом."
    ]
  },
  {
    "id": "pasta-cheese-pan",
    "title": "Макарони з твердим сиром та маслом",
    "description": "Швидкий гарячий обід, який виходить у кожного з першого разу.",
    "mealType": "lunch",
    "priceUah": 31,
    "prepTimeMin": 15,
    "difficulty": "Легко",
    "equipment": [
      "stove"
    ],
    "requiresElectricity": false,
    "requiresFridge": true,
    "image": "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=640&q=80",
    "ingredients": [
      {
        "name": "Макарони",
        "amount": "120 г",
        "priceUah": 10
      },
      {
        "name": "Твердий сир",
        "amount": "40 г",
        "priceUah": 15
      },
      {
        "name": "Вершкове масло",
        "amount": "15 г",
        "priceUah": 6
      }
    ],
    "steps": [
      "Закип'ятіть 1 літр води в каструлі, додайте дрібку солі.",
      "Всипте макарони та варіть 8–10 хвилин, періодично помішуючи.",
      "Злийте воду, додайте шматочок масла і тертий сир, перемішайте."
    ]
  },
  {
    "id": "buckwheat-kettle-mushrooms",
    "title": "Гречка з грибами",
    "description": "Ситна вечеря за 25 хвилин — можна запарити окропом з чайника.",
    "mealType": "dinner",
    "priceUah": 32,
    "prepTimeMin": 25,
    "difficulty": "Легко",
    "equipment": [
      "kettle",
      "stove"
    ],
    "requiresElectricity": true,
    "requiresFridge": false,
    "image": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=640&q=80",
    "safetyNote": "Запарюйте гречку в глибокій тарілці або термосі, заливаючи окропом з чайника.",
    "ingredients": [
      {
        "name": "Гречана крупа",
        "amount": "100 г",
        "priceUah": 10
      },
      {
        "name": "Мариновані печериці",
        "amount": "60 г",
        "priceUah": 14
      },
      {
        "name": "Олія та сушений кріп",
        "amount": "1 ст. л.",
        "priceUah": 8
      }
    ],
    "steps": [
      "Промийте 100 г гречки у мисці та злийте воду.",
      "Залийте окропом з чайника так, щоб вода покривала крупу на 1.5 см.",
      "Накрийте тарілкою та залиште на 15–20 хвилин.",
      "Додайте нарізані мариновані гриби, олію та спеції."
    ]
  },
  {
    "id": "mashed-potatoes-kettle-crackers",
    "title": "Картопляне пюре зі сметаною та сухариками",
    "description": "Тепла вечеря за 5 хвилин, коли є лише чайник.",
    "mealType": "dinner",
    "priceUah": 26,
    "prepTimeMin": 5,
    "difficulty": "Легко",
    "equipment": [
      "kettle"
    ],
    "requiresElectricity": true,
    "requiresFridge": false,
    "image": "https://images.unsplash.com/photo-1600335895229-6e75511892c8?auto=format&fit=crop&w=640&q=80",
    "safetyNote": "Заливайте пластівці пюре окропом у чашці чи мисці, не в чайнику.",
    "ingredients": [
      {
        "name": "Картопляні пластівці швидкого приготування",
        "amount": "60 г",
        "priceUah": 14
      },
      {
        "name": "Вершкове масло або олія",
        "amount": "10 г",
        "priceUah": 5
      },
      {
        "name": "Сухарики житні",
        "amount": "30 г",
        "priceUah": 7
      }
    ],
    "steps": [
      "Висипте картопляні пластівці у глибоку тарілку.",
      "Додайте масло або олію, залийте гарячою водою з чайника згідно з інструкцією.",
      "Ретельно перемішайте виделкою та посипте сухариками."
    ]
  },
  {
    "id": "tuna-bread-salad-no-cook",
    "title": "Салат з консервованою сардиною та хлібом",
    "description": "Поживна вечеря без світла й без нагрівання.",
    "mealType": "dinner",
    "priceUah": 33,
    "prepTimeMin": 7,
    "difficulty": "Легко",
    "equipment": [
      "none"
    ],
    "requiresElectricity": false,
    "requiresFridge": false,
    "image": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=640&q=80",
    "ingredients": [
      {
        "name": "Рибна консерва (сардина/скумбрія)",
        "amount": "0.5 банки (100 г)",
        "priceUah": 20
      },
      {
        "name": "Цибуля або зелень",
        "amount": "20 г",
        "priceUah": 4
      },
      {
        "name": "Хліб чорний",
        "amount": "3 скибки",
        "priceUah": 9
      }
    ],
    "steps": [
      "Відкрийте консерву, викладіть рибу в тарілку та розімніть виделкою.",
      "Дрібно наріжте цибулю або зелень і перемішайте з рибою.",
      "Подавайте з чорним хлібом."
    ]
  },
  {
    "id": "baked-potato-microwave",
    "title": "Запечена картопля в мікрохвильовці з часником",
    "description": "Повноцінна гаряча вечеря без каструль за 10 хвилин.",
    "mealType": "dinner",
    "priceUah": 21,
    "prepTimeMin": 10,
    "difficulty": "Легко",
    "equipment": [
      "microwave"
    ],
    "requiresElectricity": true,
    "requiresFridge": false,
    "image": "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=640&q=80",
    "ingredients": [
      {
        "name": "Картопля середня",
        "amount": "2 шт (300 г)",
        "priceUah": 10
      },
      {
        "name": "Олія та часник",
        "amount": "1 ст. л.",
        "priceUah": 5
      },
      {
        "name": "Свіжий огірок",
        "amount": "1 шт",
        "priceUah": 6
      }
    ],
    "steps": [
      "Добре помийте картоплю і проколіть її виделкою у 4–5 місцях.",
      "Покладіть на тарілку та готуйте в мікрохвильовці 7–8 хвилин на повній потужності.",
      "Розріжте гарячу картоплю навпіл, полийте олією з сіллю та подавайте з огірком."
    ]
  },
  {
    "id": "apple-peanut-bread-snack",
    "title": "Яблуко з арахісовою пастою на хлібцях",
    "description": "Солодкий перекус без світла, що дає енергію на пари.",
    "mealType": "snack",
    "priceUah": 16,
    "prepTimeMin": 3,
    "difficulty": "Легко",
    "equipment": [
      "none"
    ],
    "requiresElectricity": false,
    "requiresFridge": false,
    "image": "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?auto=format&fit=crop&w=640&q=80",
    "ingredients": [
      {
        "name": "Яблуко",
        "amount": "1 шт",
        "priceUah": 8
      },
      {
        "name": "Хлібці кукурудзяні",
        "amount": "2 шт",
        "priceUah": 4
      },
      {
        "name": "Арахісова паста або мед",
        "amount": "1 ст. л.",
        "priceUah": 4
      }
    ],
    "steps": [
      "Намажте хлібці арахісовою пастою.",
      "Помийте яблуко та наріжте тонкими скибками.",
      "Викладіть скибки яблука зверху."
    ]
  },
  {
    "id": "tea-cookies-kettle",
    "title": "Гарячий чай з печивом та лимоном",
    "description": "Класичний перекус для гуртожитку за 5 хвилин.",
    "mealType": "snack",
    "priceUah": 12,
    "prepTimeMin": 5,
    "difficulty": "Легко",
    "equipment": [
      "kettle"
    ],
    "requiresElectricity": true,
    "requiresFridge": false,
    "image": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=640&q=80",
    "safetyNote": "Заварюйте чай у чашці, не кидайте пакетик у чайник.",
    "ingredients": [
      {
        "name": "Чай у пакетику",
        "amount": "1 шт",
        "priceUah": 3
      },
      {
        "name": "Печиво до чаю",
        "amount": "60 г",
        "priceUah": 7
      },
      {
        "name": "Скибка лимона або цукор",
        "amount": "1 шт",
        "priceUah": 2
      }
    ],
    "steps": [
      "Покладіть пакетик чаю в чашку та залийте окропом з чайника.",
      "Зачекайте 3 хвилини, додайте лимон або цукор.",
      "Подавайте разом із печивом."
    ]
  },
  {
    "id": "yogurt-granola-snack",
    "title": "Йогурт з вівсяними пластівцями та насінням",
    "description": "Швидкий перекус без нагрівання, якщо працює холодильник.",
    "mealType": "snack",
    "priceUah": 20,
    "prepTimeMin": 3,
    "difficulty": "Легко",
    "equipment": [
      "none"
    ],
    "requiresElectricity": false,
    "requiresFridge": true,
    "image": "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=640&q=80",
    "ingredients": [
      {
        "name": "Питний йогурт або кефір",
        "amount": "200 мл",
        "priceUah": 14
      },
      {
        "name": "Вівсяні пластівці",
        "amount": "30 г",
        "priceUah": 3
      },
      {
        "name": "Насіння соняшнику",
        "amount": "15 г",
        "priceUah": 3
      }
    ],
    "steps": [
      "Вилийте йогурт у миску або глибоку чашку.",
      "Додайте вівсяні пластівці та насіння, перемішайте."
    ]
  },
  {
    "id": "banana-oat-cookies-no-cook",
    "title": "Банан і жменя арахісу",
    "description": "Мінімалістичний перекус за 1 хвилину без техніки та посуду.",
    "mealType": "snack",
    "priceUah": 15,
    "prepTimeMin": 2,
    "difficulty": "Легко",
    "equipment": [
      "none"
    ],
    "requiresElectricity": false,
    "requiresFridge": false,
    "image": "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=640&q=80",
    "ingredients": [
      {
        "name": "Банан",
        "amount": "1 шт",
        "priceUah": 10
      },
      {
        "name": "Арахіс смажений",
        "amount": "30 г",
        "priceUah": 5
      }
    ],
    "steps": [
      "Очистіть банан.",
      "Їжте разом із жменею арахісу — швидко, ситно і без миття посуду."
    ]
  },
  {
    "id": "rice-kettle-corn-soy",
    "title": "Рисові пластівці з кукурудзою та соєвим соусом",
    "description": "Легка азійська вечеря за 8 хвилин у мисці з-під чайника.",
    "mealType": "dinner",
    "priceUah": 28,
    "prepTimeMin": 8,
    "difficulty": "Легко",
    "equipment": [
      "kettle"
    ],
    "requiresElectricity": true,
    "requiresFridge": false,
    "image": "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=640&q=80",
    "safetyNote": "Рисові пластівці запарюйте окропом у мисці.",
    "ingredients": [
      {
        "name": "Рисові пластівці",
        "amount": "80 г",
        "priceUah": 14
      },
      {
        "name": "Консервована кукурудза",
        "amount": "70 г",
        "priceUah": 9
      },
      {
        "name": "Соєвий соус",
        "amount": "1 ст. л.",
        "priceUah": 5
      }
    ],
    "steps": [
      "Висипте рисові пластівці у миску та залийте окропом з чайника.",
      "Накрийте тарілкою на 5 хвилин.",
      "Додайте кукурудзу та соєвий соус, перемішайте."
    ]
  },
  {
    "id": "buckwheat-cold-soak-no-light",
    "title": "Холодно-запарена гречка з огірком та олією",
    "description": "Резервний варіант без світла: гречка настоюється у воді кімнатної температури.",
    "mealType": "dinner",
    "priceUah": 19,
    "prepTimeMin": 15,
    "difficulty": "Базово",
    "equipment": [
      "none"
    ],
    "requiresElectricity": false,
    "requiresFridge": false,
    "image": "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&w=640&q=80",
    "ingredients": [
      {
        "name": "Гречка",
        "amount": "100 г",
        "priceUah": 10
      },
      {
        "name": "Огірок свіжий",
        "amount": "1 шт",
        "priceUah": 6
      },
      {
        "name": "Олія та сіль",
        "amount": "1 ст. л.",
        "priceUah": 3
      }
    ],
    "steps": [
      "Промийте гречку у мисці та залийте чистою питною водою (1:2).",
      "Залиште набухати заздалегідь (за 2–3 години вона стає м'якою без варіння).",
      "Додайте нарізаний огірок, сіль та олію."
    ]
  },
  {
    "id": "toast-peanut-banana-no-cook",
    "title": "Хлібці з арахісовою пастою та бананом",
    "description": "Поживний сніданок без світла, плити та холодильника з продуктів тривалого зберігання.",
    "mealType": "breakfast",
    "priceUah": 21,
    "prepTimeMin": 3,
    "difficulty": "Легко",
    "equipment": [
      "none"
    ],
    "requiresElectricity": false,
    "requiresFridge": false,
    "image": "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=640&q=80",
    "ingredients": [
      {
        "name": "Хлібці або тостовий хліб",
        "amount": "4 шт",
        "priceUah": 7
      },
      {
        "name": "Арахісова паста",
        "amount": "1.5 ст. л.",
        "priceUah": 8
      },
      {
        "name": "Банан",
        "amount": "1 шт",
        "priceUah": 6
      }
    ],
    "steps": [
      "Намажте хлібці рівномірним шаром арахісової пасти.",
      "Наріжте банан кружальцями та викладіть зверху — сніданок готовий."
    ]
  }
];
if (typeof module !== "undefined") module.exports = RECIPES;
