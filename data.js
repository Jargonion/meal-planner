// Fixed lists and starter meals.
//
// UNITS and SECTIONS: it is safe to add entries. Don't rename or remove one,
// because meals already saved on phones refer to them by name.

// [saved value, singular label, plural label, bought whole?]
const UNIT_ROWS = [
  ['each', '', '', true],
  ['g', 'g', 'g'],
  ['kg', 'kg', 'kg'],
  ['ml', 'ml', 'ml'],
  ['L', 'L', 'L'],
  ['tsp', 'tsp', 'tsp'],
  ['tbsp', 'tbsp', 'tbsp'],
  ['cup', 'cup', 'cups'],
  ['tin', 'tin', 'tins', true],
  ['jar', 'jar', 'jars', true],
  ['packet', 'packet', 'packets', true],
  ['block', 'block', 'blocks', true],
  ['bottle', 'bottle', 'bottles', true],
  ['bunch', 'bunch', 'bunches', true],
  ['clove', 'clove', 'cloves'],
  ['handful', 'handful', 'handfuls'],
  ['slice', 'slice', 'slices'],
  ['pinch', 'pinch', 'pinches'],
];
export const UNITS = new Map(
  UNIT_ROWS.map(([id, one, many, whole]) => [id, { id, one, many, whole: !!whole }])
);

// Shown in this order on the shopping list, roughly the way round a supermarket.
export const SECTIONS = [
  'Fruit & veg',
  'Bakery',
  'Chilled',
  'Tins & jars',
  'Rice, noodles & grains',
  'Sauces & oils',
  'Herbs & spices',
  'Baking & nuts',
  'Snacks',
  'Frozen',
  'Drinks',
  'Household',
  'Other',
];

// Common items: used for suggestions, and to fill in the usual unit and section.
const CATALOGUE_TEXT = {
  'Fruit & veg': 'Onion:each, Red onion:each, Spring onion:bunch, Garlic:clove, Fresh ginger:g, Red capsicum:each, Green capsicum:each, Courgette:each, Eggplant:each, Carrot:each, Broccoli:each, Cauliflower:each, Red cabbage:g, Green cabbage:g, Bok choy:bunch, Spinach:g, Silverbeet:bunch, Kale:bunch, Lettuce:each, Cucumber:each, Tomato:each, Cherry tomatoes:g, Avocado:each, Kūmara:g, Potato:g, Pumpkin:g, Button mushrooms:g, Shiitake mushrooms:g, Mung bean sprouts:g, Green beans:g, Snow peas:g, Corn cob:each, Celery:bunch, Beetroot:each, Leek:each, Red chilli:each, Jalapeño:each, Lime:each, Lemon:each, Coriander:bunch, Mint:bunch, Thai basil:bunch, Parsley:bunch, Banana:each, Apple:each',
  'Bakery': 'Corn tortillas:packet, Flour tortillas:packet, Bread:each',
  'Chilled': 'Firm tofu:g, Silken tofu:g, Vegan kimchi:g, Coconut yoghurt:g, Tempeh:g, Hummus:g, Oat milk:L, Soy milk:L',
  'Tins & jars': 'Black beans:tin, Kidney beans:tin, Pinto beans:tin, Chickpeas:tin, Chopped tomatoes:tin, Corn kernels:tin, Coconut milk:tin, Tomato paste:tbsp, Tomato salsa:jar, Chipotle chillies in adobo:tbsp, Pickled jalapeños:tbsp, Bamboo shoots:tin',
  'Rice, noodles & grains': 'Jasmine rice:g, Basmati rice:g, Brown rice:g, Sushi rice:g, Flat rice noodles:g, Rice vermicelli:g, Udon noodles:g, Egg-free ramen noodles:g, Quinoa:g, Red lentils:g, Brown lentils:g, Rolled oats:g, Pasta:g',
  'Sauces & oils': 'Olive oil:tbsp, Neutral oil:tbsp, Sesame oil:tsp, Soy sauce:tbsp, Rice vinegar:tbsp, Tamarind paste:tbsp, White miso paste:tbsp, Vegan red curry paste:tbsp, Chilli bean paste:tbsp, Gochujang:tbsp, Sriracha:tbsp, Hoisin sauce:tbsp, Maple syrup:tbsp, Peanut butter:tbsp, Tahini:tbsp',
  'Herbs & spices': 'Ground cumin:tsp, Cumin seeds:tsp, Ground coriander:tsp, Smoked paprika:tsp, Chilli powder:tsp, Chilli flakes:tsp, Dried oregano:tsp, Ground turmeric:tsp, Garam masala:tsp, Curry powder:tsp, Mustard seeds:tsp, Ground cinnamon:tsp, Sichuan pepper:tsp, Black pepper:tsp, Salt:tsp, Vegetable stock powder:tsp, Nori sheets:packet',
  'Baking & nuts': 'Cornflour:tbsp, Plain flour:g, Brown sugar:tbsp, Sugar:g, Roasted peanuts:g, Cashews:g, Sesame seeds:tbsp, Pumpkin seeds:g, Dark chocolate:block',
  'Snacks': 'Corn chips:packet, Rice crackers:packet',
  'Frozen': 'Frozen peas:g, Frozen edamame beans:g, Frozen corn:g, Frozen berries:g',
  'Drinks': 'Coffee:packet, Tea bags:packet, Orange juice:L',
  'Household': 'Toilet paper:packet, Paper towels:packet, Dishwashing liquid:bottle, Laundry powder:packet, Rubbish bags:packet, Baking paper:packet, Tinfoil:packet, Soap:packet, Shampoo:bottle, Toothpaste:each, Tissues:packet',
};
export const CATALOGUE = Object.entries(CATALOGUE_TEXT).flatMap(([section, text]) =>
  text.split(', ').map((entry) => {
    const [name, unit] = entry.split(':');
    return { name, unit, section };
  })
);

// Starter meals are saved to a phone once, the very first time the app opens.
// Changing them later only affects new installs, never meals already saved.
const STARTERS = [
  ['Black bean tacos with lime slaw', 'Mexican', 25, 4,
    'Black beans|2|tin; Corn tortillas|1|packet; Red cabbage|300|g; Carrot|1|each; Lime|2|each; Coriander|1|bunch; Avocado|2|each; Red onion|1|each; Garlic|2|clove; Ground cumin|2|tsp; Smoked paprika|1|tsp; Olive oil|2|tbsp',
    'Shred the cabbage and carrot. Toss with the juice of 1 lime, half the chopped coriander and a pinch of salt.\nSoften the sliced onion in the oil for 5 minutes. Add the crushed garlic, cumin and paprika and cook for 1 minute.\nAdd the drained beans and a splash of water. Simmer for 5 minutes, mashing a few to thicken.\nWarm the tortillas in a dry pan.\nFill with beans, slaw and avocado. Serve with the rest of the coriander and lime wedges.'],
  ['Smoky three-bean chilli', 'Mexican', 45, 6,
    'Black beans|1|tin; Kidney beans|1|tin; Pinto beans|1|tin; Chopped tomatoes|2|tin; Onion|1|each; Red capsicum|2|each; Garlic|4|clove; Tomato paste|2|tbsp; Chipotle chillies in adobo|1|tbsp; Ground cumin|3|tsp; Smoked paprika|2|tsp; Dried oregano|1|tsp; Olive oil|2|tbsp; Jasmine rice|400|g; Coriander|1|bunch',
    'Cook the diced onion and capsicum in the oil over medium heat for 8 minutes.\nStir in the garlic, spices, oregano, chipotle and tomato paste for 1 minute.\nAdd the tomatoes, drained beans and 250 ml water. Simmer for 25 minutes, stirring now and then.\nCook the rice while the chilli simmers.\nSeason to taste and serve over rice with chopped coriander.'],
  ['Kūmara and black bean burrito bowls', 'Mexican', 40, 4,
    'Kūmara|800|g; Black beans|1|tin; Brown rice|300|g; Corn kernels|1|tin; Cherry tomatoes|250|g; Avocado|1|each; Lime|2|each; Coriander|1|bunch; Red onion|0.5|each; Smoked paprika|2|tsp; Ground cumin|1|tsp; Olive oil|2|tbsp',
    'Heat the oven to 200°C and put the rice on to cook.\nCube the kūmara, toss with the oil, paprika and cumin, and roast for 25 to 30 minutes.\nMix the halved tomatoes, finely chopped onion, coriander and the juice of 1 lime to make a salsa.\nWarm the drained beans and corn together.\nServe the rice topped with everything, sliced avocado and lime wedges.'],
  ['Mushroom and courgette fajitas', 'Mexican', 30, 4,
    'Button mushrooms|400|g; Courgette|2|each; Red capsicum|1|each; Green capsicum|1|each; Red onion|1|each; Flour tortillas|1|packet; Avocado|2|each; Lime|2|each; Tomato salsa|1|jar; Ground cumin|2|tsp; Smoked paprika|2|tsp; Dried oregano|1|tsp; Olive oil|3|tbsp',
    'Slice all the vegetables into thick strips. Toss with the oil, spices, oregano and the juice of 1 lime.\nCook in batches in a very hot pan until browned at the edges, about 6 minutes a batch.\nMash the avocado with a squeeze of lime and a pinch of salt.\nWarm the tortillas and serve with the vegetables, avocado and salsa.'],
  ['Tortilla soup', 'Mexican', 35, 4,
    'Onion|1|each; Garlic|3|clove; Chopped tomatoes|1|tin; Black beans|1|tin; Corn kernels|1|tin; Chipotle chillies in adobo|1|tbsp; Ground cumin|2|tsp; Vegetable stock powder|4|tsp; Corn chips|1|packet; Avocado|1|each; Lime|1|each; Coriander|1|bunch; Olive oil|1|tbsp',
    'Soften the chopped onion in the oil for 6 minutes, then add the garlic, cumin and chipotle for 1 minute.\nAdd the tomatoes, stock powder and 1 litre of water. Simmer for 10 minutes, then blend until smooth.\nReturn to the heat with the drained beans and corn for 5 minutes.\nAdd lime juice to taste. Top with crushed corn chips, avocado and coriander.'],
  ['Tofu pad thai', 'Thai', 30, 4,
    'Flat rice noodles|300|g; Firm tofu|400|g; Mung bean sprouts|200|g; Spring onion|1|bunch; Carrot|2|each; Garlic|3|clove; Tamarind paste|3|tbsp; Soy sauce|3|tbsp; Brown sugar|3|tbsp; Roasted peanuts|80|g; Lime|2|each; Chilli flakes|1|tsp; Neutral oil|3|tbsp',
    'Soak the noodles in hot water until bendy but still firm, then drain.\nMix the tamarind, soy sauce and sugar.\nFry the cubed tofu in 2 tbsp of the oil until golden, then set aside.\nFry the garlic and matchstick carrot in the remaining oil for 2 minutes. Add the noodles and sauce and toss until glossy.\nFold in the tofu, spring onion and most of the sprouts. Serve with peanuts, chilli flakes and lime.'],
  ['Thai red curry with tofu and green beans', 'Thai', 30, 4,
    'Vegan red curry paste|4|tbsp; Coconut milk|2|tin; Firm tofu|400|g; Green beans|200|g; Red capsicum|1|each; Bamboo shoots|1|tin; Soy sauce|1|tbsp; Brown sugar|1|tbsp; Lime|1|each; Thai basil|1|bunch; Jasmine rice|300|g; Neutral oil|1|tbsp',
    'Put the rice on to cook.\nFry the curry paste in the oil for 1 minute. Add half a tin of the coconut milk and bubble until the oil starts to split out.\nAdd the rest of the coconut milk, soy sauce, sugar and cubed tofu. Simmer for 8 minutes.\nAdd the beans, sliced capsicum and drained bamboo shoots for 5 minutes.\nFinish with lime juice and basil, and serve over rice.\nCheck the curry paste label: many contain shrimp or fish.'],
  ['Red lentil dal', 'Indian', 35, 4,
    'Red lentils|300|g; Onion|1|each; Garlic|4|clove; Fresh ginger|20|g; Chopped tomatoes|1|tin; Coconut milk|1|tin; Spinach|120|g; Ground turmeric|1|tsp; Cumin seeds|2|tsp; Mustard seeds|1|tsp; Garam masala|2|tsp; Basmati rice|300|g; Neutral oil|2|tbsp; Lemon|1|each',
    'Rinse the lentils. Simmer with the turmeric and 900 ml water for 15 minutes, skimming off any foam.\nMeanwhile, cook the rice.\nFry the cumin and mustard seeds in the oil until they pop. Add the chopped onion and cook until golden, then add the garlic and ginger for 1 minute.\nStir the onion mix, tomatoes, coconut milk and garam masala into the lentils. Simmer for 10 minutes.\nFold in the spinach, season with salt and lemon juice, and serve with rice.'],
  ['Chickpea and pumpkin curry', 'Indian', 40, 4,
    'Chickpeas|2|tin; Pumpkin|600|g; Onion|1|each; Garlic|3|clove; Fresh ginger|20|g; Coconut milk|1|tin; Chopped tomatoes|1|tin; Curry powder|2|tbsp; Spinach|120|g; Basmati rice|300|g; Coriander|1|bunch; Neutral oil|2|tbsp',
    'Soften the chopped onion in the oil for 6 minutes. Add the garlic, ginger and curry powder for 1 minute.\nAdd the cubed pumpkin, tomatoes and coconut milk. Cover and simmer for 15 minutes.\nCook the rice.\nAdd the drained chickpeas and cook, uncovered, for 10 minutes until the pumpkin is soft.\nStir in the spinach and top with coriander.'],
  ['Sesame tofu and broccoli stir-fry', 'Chinese', 25, 4,
    'Firm tofu|400|g; Broccoli|1|each; Red capsicum|1|each; Spring onion|1|bunch; Garlic|3|clove; Fresh ginger|20|g; Soy sauce|4|tbsp; Rice vinegar|1|tbsp; Maple syrup|2|tbsp; Sesame oil|2|tsp; Cornflour|3|tbsp; Sesame seeds|2|tbsp; Jasmine rice|300|g; Neutral oil|3|tbsp',
    'Put the rice on to cook.\nMix the soy sauce, vinegar, maple syrup, sesame oil, 1 tbsp of the cornflour and 100 ml water.\nToss the cubed tofu in the rest of the cornflour. Fry in 2 tbsp of the oil until crisp, then set aside.\nStir-fry the broccoli and capsicum in the remaining oil for 4 minutes. Add the garlic and ginger for 1 minute.\nPour in the sauce and bubble until thick. Return the tofu and top with spring onion and sesame seeds.'],
  ['Mushroom mapo tofu', 'Chinese', 25, 4,
    'Silken tofu|600|g; Shiitake mushrooms|250|g; Garlic|4|clove; Fresh ginger|20|g; Spring onion|1|bunch; Chilli bean paste|2|tbsp; Soy sauce|1|tbsp; Sichuan pepper|1|tsp; Cornflour|1|tbsp; Vegetable stock powder|1|tsp; Jasmine rice|300|g; Neutral oil|3|tbsp',
    'Put the rice on to cook. Finely chop the mushrooms.\nFry the mushrooms in the oil until well browned. Add the garlic, ginger and chilli bean paste for 1 minute.\nAdd the soy sauce, stock powder and 350 ml water. Slide in the cubed tofu and simmer gently for 5 minutes.\nMix the cornflour with a little cold water and stir it in to thicken.\nTop with ground Sichuan pepper and spring onion.'],
  ['Miso ramen with mushrooms and corn', 'Japanese', 30, 4,
    'Egg-free ramen noodles|360|g; White miso paste|5|tbsp; Shiitake mushrooms|200|g; Corn kernels|1|tin; Bok choy|2|bunch; Firm tofu|300|g; Spring onion|1|bunch; Garlic|3|clove; Fresh ginger|20|g; Vegetable stock powder|4|tsp; Soy sauce|2|tbsp; Tahini|2|tbsp; Sesame oil|2|tsp; Neutral oil|1|tbsp',
    'Fry the sliced mushrooms and tofu in the neutral oil until golden, then set aside.\nCook the garlic and ginger in the sesame oil for 1 minute. Add the stock powder and 1.4 litres of water and simmer for 10 minutes.\nCook the noodles, adding the bok choy for the last minute, then drain.\nTake the broth off the heat and whisk in the miso, tahini and soy sauce.\nDivide the noodles between bowls, pour over the broth and add the toppings.'],
  ['Vegetable bibimbap', 'Korean', 40, 4,
    'Sushi rice|300|g; Firm tofu|300|g; Spinach|200|g; Carrot|2|each; Courgette|2|each; Mung bean sprouts|200|g; Button mushrooms|200|g; Vegan kimchi|200|g; Gochujang|4|tbsp; Rice vinegar|1|tbsp; Maple syrup|1|tbsp; Soy sauce|2|tbsp; Sesame oil|3|tsp; Sesame seeds|2|tbsp; Neutral oil|2|tbsp',
    'Cook the rice.\nMix the gochujang, vinegar, maple syrup, 1 tsp of the sesame oil and 1 tbsp water.\nFry the tofu until golden and splash with the soy sauce.\nQuickly fry the matchstick carrot, courgette and sliced mushrooms separately. Wilt the spinach and sprouts, then dress with the rest of the sesame oil.\nServe the rice with everything in sections, plus kimchi, sauce and sesame seeds.\nCheck the kimchi label: many contain fish sauce.'],
  ['Vietnamese noodle salad with tofu', 'Vietnamese', 30, 4,
    'Rice vermicelli|300|g; Firm tofu|400|g; Cucumber|1|each; Carrot|2|each; Lettuce|1|each; Mint|1|bunch; Coriander|1|bunch; Roasted peanuts|60|g; Lime|3|each; Soy sauce|4|tbsp; Brown sugar|2|tbsp; Garlic|3|clove; Red chilli|1|each; Neutral oil|2|tbsp',
    'Mix the juice of 2 limes, the soy sauce, sugar, crushed garlic, sliced chilli and 4 tbsp water. Spoon a third over the sliced tofu and leave for 10 minutes.\nSoak or cook the vermicelli as the packet says, then rinse in cold water.\nFry the tofu in the oil until browned.\nShred the lettuce and cut the cucumber and carrot into matchsticks.\nPile everything into bowls with the herbs, pour over the dressing and top with peanuts and lime.'],
];

export function starterMeals() {
  const sections = new Map(CATALOGUE.map((c) => [c.name, c.section]));
  return STARTERS.map(([name, cuisine, minutes, servings, ingredients, method], i) => ({
    id: `starter-${i + 1}`,
    name, cuisine, minutes, servings, method,
    ingredients: ingredients.split('; ').map((line) => {
      const [ingredient, qty, unit] = line.split('|');
      return { qty: Number(qty), unit, name: ingredient, section: sections.get(ingredient) || 'Other' };
    }),
  }));
}
