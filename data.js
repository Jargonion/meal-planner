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
  'Fruit & veg': 'Onion:each, Red onion:each, Spring onion:bunch, Garlic:clove, Fresh ginger:g, Red capsicum:each, Green capsicum:each, Courgette:each, Eggplant:each, Carrot:each, Broccoli:each, Cauliflower:each, Red cabbage:g, Green cabbage:g, Bok choy:bunch, Spinach:g, Silverbeet:bunch, Kale:bunch, Lettuce:each, Cucumber:each, Tomato:each, Cherry tomatoes:g, Avocado:each, Kūmara:g, Potato:g, Pumpkin:g, Button mushrooms:g, Shiitake mushrooms:g, Mung bean sprouts:g, Green beans:g, Snow peas:g, Corn cob:each, Celery:bunch, Beetroot:each, Leek:each, Red chilli:each, Jalapeño:each, Lime:each, Lemon:each, Coriander:bunch, Mint:bunch, Thai basil:bunch, Parsley:bunch, Banana:each, Apple:each, Butternut squash:each, Kohlrabi:each, Salad greens:packet, Coleslaw mix:packet, Fresh basil:bunch, Rosemary:bunch',
  'Bakery': 'Corn tortillas:packet, Flour tortillas:packet, Bread:each, Baguette:each, Bread rolls:each',
  'Chilled': 'Firm tofu:g, Silken tofu:g, Vegan kimchi:g, Coconut yoghurt:g, Tempeh:g, Hummus:g, Oat milk:L, Soy milk:L',
  'Tins & jars': 'Black beans:tin, Kidney beans:tin, Pinto beans:tin, Chickpeas:tin, Chopped tomatoes:tin, Corn kernels:tin, Coconut milk:tin, Tomato paste:tbsp, Tomato salsa:jar, Chipotle chillies in adobo:tbsp, Pickled jalapeños:tbsp, Bamboo shoots:tin, Banana blossom:tin, Pineapple pieces:tin, Coconut cream:tin, Tinned brown lentils:tin, Tinned cherry tomatoes:tin, Dill pickles:jar, Pasta sauce:jar, Sundried tomatoes:g',
  'Rice, noodles & grains': 'Jasmine rice:g, Basmati rice:g, Brown rice:g, Sushi rice:g, Flat rice noodles:g, Rice vermicelli:g, Udon noodles:g, Egg-free ramen noodles:g, Quinoa:g, Red lentils:g, Brown lentils:g, Rolled oats:g, Pasta:g, Arborio rice:g, Couscous:g, Egg-free instant ramen:packet, Microwave brown rice and quinoa:packet',
  'Sauces & oils': 'Olive oil:tbsp, Neutral oil:tbsp, Sesame oil:tsp, Soy sauce:tbsp, Rice vinegar:tbsp, Tamarind paste:tbsp, White miso paste:tbsp, Vegan red curry paste:tbsp, Chilli bean paste:tbsp, Gochujang:tbsp, Sriracha:tbsp, Hoisin sauce:tbsp, Maple syrup:tbsp, Peanut butter:tbsp, Tahini:tbsp, Vegan aioli:tbsp, Vegan mayonnaise:tbsp, Sweet chilli sauce:tbsp, Dijon mustard:tsp, Vegan sundried tomato pesto:tbsp',
  'Herbs & spices': 'Ground cumin:tsp, Cumin seeds:tsp, Ground coriander:tsp, Smoked paprika:tsp, Chilli powder:tsp, Chilli flakes:tsp, Dried oregano:tsp, Ground turmeric:tsp, Garam masala:tsp, Curry powder:tsp, Mustard seeds:tsp, Ground cinnamon:tsp, Sichuan pepper:tsp, Black pepper:tsp, Salt:tsp, Vegetable stock powder:tsp, Nori sheets:packet, Dried dill:tsp, Garlic pepper:tsp, Onion powder:tsp, Everything bagel seasoning:tsp',
  'Baking & nuts': 'Cornflour:tbsp, Plain flour:g, Brown sugar:tbsp, Sugar:g, Roasted peanuts:g, Cashews:g, Sesame seeds:tbsp, Pumpkin seeds:g, Dark chocolate:block, Almonds:g, Pine nuts:g, Dried cranberries:g, Chickpea flour:g, Panko breadcrumbs:g, Baking powder:tsp',
  'Snacks': 'Corn chips:packet, Rice crackers:packet',
  'Frozen': 'Frozen peas:g, Frozen edamame beans:g, Frozen corn:g, Frozen berries:g, Frozen spinach:g',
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

// Extra meals. The app offers to add these, and only does so if you tap Add.
// To offer another set later, change EXTRA_MEALS_ID as well as the list.
export const EXTRA_MEALS_ID = 'extra-1';
const EXTRA_MEALS = [
  ['Onion toast with tomato and tofu soup', 'Comfort food', 50, 4,
    'Baguette|1|each; Onion|3|each; Plain flour|60|g; Soy milk|0.1|L; Smoked paprika|2|tsp; Ground cumin|1|tsp; Neutral oil|4|tbsp; Garlic|4|clove; Carrot|2|each; Celery|0.5|bunch; Potato|200|g; Tinned cherry tomatoes|1|tin; Tomato paste|2|tbsp; Silken tofu|300|g; Parsley|0.5|bunch; Fresh basil|0.5|bunch; Sugar|5|g; Vegetable stock powder|3|tsp',
    'Chop 1 onion, the carrots, celery and potato. Soften in 1 tbsp of the oil for 10 minutes, then add the garlic, tomato paste and half the paprika for 1 minute.\nAdd the tomatoes, stock powder, sugar and 900 ml water. Simmer for 20 minutes.\nAdd the tofu and herbs and blend until smooth. Season to taste.\nFinely dice the other 2 onions. Mix with the flour, soy milk, cumin, the rest of the paprika and a pinch of salt to make a thick paste.\nSlice the baguette and press the onion mix onto one side. Fry onion side down in the rest of the oil until golden, then turn briefly.\nServe the toast with the soup.'],
  ['Tempeh pasta bake with roast squash', 'Italian', 60, 4,
    'Tempeh|250|g; Pasta|350|g; Pasta sauce|1|jar; Cherry tomatoes|250|g; Silverbeet|1|bunch; Onion|1|each; Garlic|4|clove; Butternut squash|1|each; Olive oil|4|tbsp; Frozen peas|200|g; Cashews|40|g; Lemon|0.5|each',
    'Heat the oven to 200°C. Slice the squash, toss with 1 tbsp of the oil and roast for 35 to 40 minutes.\nCook the pasta until nearly done, then drain.\nCrumble the tempeh and fry in 1 tbsp of the oil with the chopped onion until browned. Add 3 of the garlic cloves for 1 minute.\nAdd the tomatoes, pasta sauce and shredded silverbeet and cook until wilted. Mix with the pasta and bake for 20 minutes.\nThaw the peas in hot water and drain. Blend with the cashews, lemon juice, the last garlic clove and the rest of the oil. If you have fresh carrot tops, add a handful.\nServe the bake with the squash and pea pesto.'],
  ['Banana blossom tacos', 'Mexican', 40, 4,
    'Banana blossom|2|tin; Plain flour|200|g; Baking powder|1|tsp; Nori sheets|1|packet; Dried dill|2|tsp; Dill pickles|1|jar; Flour tortillas|1|packet; Lettuce|1|each; Tomato|2|each; Red capsicum|1|each; Red onion|1|each; Corn kernels|1|tin; Vegan aioli|6|tbsp; Neutral oil|6|tbsp',
    'Drain the banana blossom, press out the water and pat dry.\nCrumble 2 nori sheets and mix with 50 g of the flour, the dill and a pinch of salt. Coat the banana blossom.\nWhisk the rest of the flour with the baking powder, 4 tbsp of juice from the pickle jar and about 160 ml cold water to make a smooth batter.\nDip the pieces in the batter and shallow-fry until deep golden on both sides. Drain on a paper towel.\nWarm the tortillas. Fill with shredded lettuce, chopped tomato, capsicum, red onion, corn, sliced pickles, the banana blossom and aioli.'],
  ['Pineapple tofu', 'Chinese', 25, 4,
    'Firm tofu|500|g; Pineapple pieces|1|tin; Red capsicum|2|each; Red onion|1|each; Cornflour|5|tbsp; Sesame oil|6|tsp; Soy sauce|3|tbsp; Sweet chilli sauce|4|tbsp; Spring onion|1|bunch; Salad greens|1|packet',
    'Cube the tofu and toss in 4 tbsp of the cornflour. Fry in 4 tsp of the sesame oil until crisp, then set aside.\nMix the pineapple juice from the tin with the soy sauce, sweet chilli sauce and the rest of the cornflour.\nStir-fry the capsicum and red onion in the rest of the sesame oil for 4 minutes.\nAdd the pineapple and sauce and bubble until thick. Toss the tofu through.\nTop with spring onion and serve with the salad greens.'],
  ['Broccoli and cauliflower salad', 'Salads & bowls', 20, 4,
    'Broccoli|1|each; Cauliflower|0.5|each; Cherry tomatoes|250|g; Red onion|0.5|each; Avocado|2|each; Almonds|60|g; Pumpkin seeds|40|g; Dried cranberries|50|g; Vegan aioli|5|tbsp; Lemon|1|each; Dijon mustard|1|tsp',
    'Cut the broccoli and cauliflower into small florets. Boil for 2 minutes, cool in cold water and drain well.\nMix the aioli, mustard and lemon juice to taste.\nToss the florets with the halved tomatoes, finely sliced onion, almonds, pumpkin seeds, cranberries and dressing.\nTop with the avocado.'],
  ['Curried lentils with cauliflower and squash', 'Indian', 40, 4,
    'Tinned brown lentils|2|tin; Cauliflower|0.5|each; Butternut squash|0.5|each; Onion|1|each; Garlic|4|clove; Frozen spinach|200|g; Coconut cream|1|tin; Curry powder|2|tbsp; Ground cumin|1|tsp; Vegetable stock powder|3|tsp; Neutral oil|2|tbsp',
    'Cook the chopped onion, cauliflower florets and cubed squash in the oil for 8 minutes.\nAdd the garlic, curry powder and cumin for 1 minute.\nAdd the stock powder and 700 ml water. Bring to the boil and simmer for 12 minutes, until the squash is soft.\nAdd the drained lentils and frozen spinach and cook for 5 minutes.\nStir in the coconut cream and season to taste.'],
  ['Quick vege ramen with tofu', 'Japanese', 20, 4,
    'Egg-free instant ramen|4|packet; Firm tofu|300|g; Carrot|2|each; Courgette|1|each; Broccoli|1|each; Corn kernels|1|tin; Green cabbage|200|g; Coleslaw mix|1|packet; Neutral oil|1|tbsp',
    'Slice the tofu and fry in the oil until golden.\nBring the water for the noodles to the boil with their flavour sachets. Add the thinly sliced carrot and broccoli for 3 minutes.\nAdd the courgette, cabbage, drained corn and noodles. Cook until the noodles are done.\nTop with the tofu and a handful of coleslaw for crunch.\nCheck the noodle flavour sachets are vegan.'],
  ['Roast vege quinoa with tofu scramble', 'Salads & bowls', 45, 4,
    'Quinoa|250|g; Red capsicum|2|each; Red cabbage|300|g; Red onion|1|each; Broccoli|1|each; Carrot|2|each; Firm tofu|400|g; Ground turmeric|1|tsp; Smoked paprika|1|tsp; Garlic|2|clove; Soy sauce|1|tbsp; Olive oil|4|tbsp',
    'Heat the oven to 200°C. Cut up the vegetables, toss with 3 tbsp of the oil and roast for 30 minutes.\nCook the quinoa as the packet says.\nCrumble the tofu into the rest of the oil and fry for 5 minutes. Add the garlic, turmeric, paprika and soy sauce and cook for 3 minutes.\nServe the quinoa topped with the vegetables and tofu scramble.'],
  ['Mashed chickpea salad with toasted tortilla', 'Salads & bowls', 15, 4,
    'Chickpeas|2|tin; Cucumber|1|each; Red capsicum|1|each; Corn kernels|1|tin; Dill pickles|0.5|jar; Nori sheets|1|packet; Vegan aioli|5|tbsp; Lemon|1|each; Garlic pepper|1|tsp; Dried dill|2|tsp; Avocado|2|each; Flour tortillas|1|packet; Everything bagel seasoning|2|tsp',
    'Drain the chickpeas and mash roughly.\nMix in the diced cucumber, capsicum and pickles, the drained corn and 2 crumbled nori sheets.\nStir through the aioli, lemon juice, garlic pepper and dill.\nLightly toast the tortillas.\nServe with sliced avocado and a sprinkle of bagel seasoning.'],
  ['One-pot vege couscous with smoky tofu', 'Mediterranean', 30, 4,
    'Couscous|250|g; Firm tofu|400|g; Onion|1|each; Garlic|3|clove; Cauliflower|0.5|each; Courgette|1|each; Red capsicum|1|each; Tomato|2|each; Green beans|150|g; Spinach|120|g; Vegetable stock powder|2|tsp; Ground cumin|2|tsp; Smoked paprika|2|tsp; Onion powder|1|tsp; Olive oil|3|tbsp; Vegan sundried tomato pesto|4|tbsp',
    'Fry the chopped onion, cauliflower, courgette and capsicum in 2 tbsp of the oil for 8 minutes. Add the garlic and cumin for 1 minute.\nAdd the tomato, beans, stock powder and 350 ml water and bring to the boil. Simmer for 3 minutes.\nTurn off the heat. Stir in the spinach and couscous, cover and leave for 5 minutes, then fluff with a fork.\nSlice the tofu, rub with the paprika and onion powder, and fry in the rest of the oil until browned.\nServe with the tofu and a spoonful of pesto.'],
  ['Creamy tomato chickpeas with kūmara mash', 'Comfort food', 45, 4,
    'Chickpeas|2|tin; Cherry tomatoes|250|g; Sundried tomatoes|80|g; Onion|1|each; Garlic|4|clove; Tomato paste|2|tbsp; Coconut milk|1|tin; Dried oregano|1|tsp; Chilli flakes|0.5|tsp; Vegetable stock powder|1|tsp; Fresh basil|1|bunch; Olive oil|3|tbsp; Potato|400|g; Kūmara|400|g; Carrot|2|each',
    'Peel and chop the potato, kūmara and carrot. Boil for 15 to 20 minutes until soft.\nSoften the chopped onion in 1 tbsp of the oil. Add the garlic, tomato paste, oregano and chilli flakes for 1 minute.\nAdd the cherry tomatoes, sliced sundried tomatoes, drained chickpeas, coconut milk and stock powder. Simmer for 12 minutes until thick.\nDrain the vegetables and mash with the rest of the oil and some salt.\nStir most of the basil through the chickpeas. Serve over the mash with the rest on top.'],
  ['Easy roast vege salad', 'Salads & bowls', 45, 4,
    'Broccoli|1|each; Beetroot|2|each; Carrot|3|each; Chickpeas|1|tin; Cucumber|1|each; Tomato|2|each; Red onion|0.5|each; Red capsicum|1|each; Microwave brown rice and quinoa|2|packet; Olive oil|2|tbsp; Sesame oil|3|tsp; Lime|2|each; Soy sauce|1|tbsp; Maple syrup|1|tbsp',
    'Heat the oven to 200°C. Cut the beetroot and carrot into small wedges, toss with half the olive oil and roast for 20 minutes.\nAdd the broccoli, drained chickpeas and the rest of the olive oil. Roast for another 15 to 20 minutes.\nWhisk the sesame oil, lime juice, soy sauce and maple syrup.\nHeat the rice and quinoa.\nToss everything with the chopped cucumber, tomato, red onion, capsicum and dressing.\nRoast kūmara, courgette or a packet of vegan gnocchi are good additions.'],
  ['Baked black bean tacos with corn and avocado salad', 'Mexican', 35, 4,
    'Black beans|2|tin; Flour tortillas|1|packet; Ground cumin|2|tsp; Smoked paprika|2|tsp; Garlic|2|clove; Tomato paste|2|tbsp; Olive oil|2|tbsp; Corn kernels|1|tin; Avocado|2|each; Red capsicum|1|each; Red onion|1|each; Tomato|2|each; Cucumber|0.5|each; Lime|2|each',
    'Heat the oven to 200°C.\nFry half the red onion in half the oil until soft. Add the garlic, spices and tomato paste for 1 minute, then the drained beans. Mash roughly.\nSpread the beans over half of each tortilla, fold and brush with the rest of the oil.\nBake for 15 minutes, turning once, until crisp.\nDice the avocado, capsicum, tomato, cucumber and the rest of the onion. Mix with the drained corn and lime juice, and serve with the tacos.'],
  ['Tofu katsu rice bowl', 'Japanese', 40, 4,
    'Firm tofu|500|g; Panko breadcrumbs|100|g; Chickpea flour|80|g; Sesame seeds|3|tbsp; Chilli powder|1|tsp; Sushi rice|300|g; Nori sheets|1|packet; Cucumber|1|each; Carrot|2|each; Red capsicum|1|each; Spring onion|1|bunch; Lettuce|0.5|each; Frozen edamame beans|200|g; Vegan mayonnaise|4|tbsp; Neutral oil|6|tbsp',
    'Put the rice on to cook.\nWhisk the chickpea flour with about 120 ml water to make a batter. Mix the panko, sesame seeds, chilli powder and a pinch of salt.\nSlice the tofu, dip in the batter and press into the crumbs.\nShallow-fry in the oil until golden on both sides.\nCook the edamame and cut up the vegetables.\nServe the rice topped with everything, plus strips of nori and the mayonnaise.\nCheck the panko label is vegan.'],
  ['Lentil ball subs', 'Italian', 50, 4,
    'Tinned brown lentils|2|tin; Rolled oats|80|g; Onion|1|each; Garlic|3|clove; Tomato paste|2|tbsp; Dried oregano|2|tsp; Smoked paprika|1|tsp; Soy sauce|1|tbsp; Pasta sauce|1|jar; Bread rolls|4|each; Dill pickles|0.5|jar; Lettuce|0.5|each; Vegan aioli|4|tbsp; Olive oil|3|tbsp',
    'Heat the oven to 200°C. Soften the finely chopped onion in 1 tbsp of the oil, then add the garlic for 1 minute.\nDrain the lentils well. Pulse with the onion, oats, tomato paste, oregano, paprika and soy sauce until the mix holds together. Rest for 10 minutes.\nRoll into about 20 balls, brush with the rest of the oil and bake for 25 minutes, turning once.\nWarm the pasta sauce and stir the balls through gently.\nFill the rolls with lettuce, lentil balls, sliced pickles and aioli.'],
  ['Roast kohlrabi with kūmara, slaw and pea pesto', 'Comfort food', 50, 4,
    'Kohlrabi|2|each; Kūmara|800|g; Coleslaw mix|1|packet; Cucumber|0.5|each; Vegan aioli|5|tbsp; Frozen peas|200|g; Cashews|40|g; Spinach|60|g; Mint|0.5|bunch; Garlic|1|clove; Lemon|0.5|each; Olive oil|6|tbsp',
    'Heat the oven to 200°C. Peel and slice the kohlrabi and slice the kūmara. Toss with 3 tbsp of the oil and some salt.\nRoast for 35 to 40 minutes, turning once, until browned.\nThaw the peas in hot water and drain. Blend with the cashews, spinach, mint, garlic, lemon juice and the rest of the oil.\nMix the coleslaw with the aioli and top with cucumber sticks.\nServe together, with the pesto on the kūmara.'],
  ['Leek, mushroom and broccoli risotto with pea pesto', 'Italian', 50, 4,
    'Arborio rice|320|g; Leek|1|each; Button mushrooms|300|g; Broccoli|1|each; Garlic|4|clove; Vegetable stock powder|4|tsp; White miso paste|1|tbsp; Rosemary|0.25|bunch; Lemon|1|each; Garlic pepper|1|tsp; Olive oil|6|tbsp; Frozen peas|200|g; Pine nuts|30|g; Cashews|30|g; Mint|0.5|bunch; Spinach|60|g',
    'Heat 1.3 litres of water with the stock powder, miso and a sprig of rosemary. Keep it hot.\nFry the sliced leek, mushrooms and 3 of the garlic cloves in 2 tbsp of the oil until they have some colour.\nStir in the rice and finely chopped broccoli. Add the broth a ladle at a time, stirring until each is absorbed, for about 20 minutes.\nThaw the peas in hot water and drain. Blend with the pine nuts, cashews, mint, spinach, the last garlic clove and the rest of the oil. Season.\nFinish the risotto with lemon juice, garlic pepper and salt. Top with the pesto.'],
];

const sections = new Map(CATALOGUE.map((c) => [c.name, c.section]));
const toMeals = (rows, prefix) =>
  rows.map(([name, cuisine, minutes, servings, ingredients, method], i) => ({
    id: `${prefix}-${i + 1}`,
    name, cuisine, minutes, servings, method,
    ingredients: ingredients.split('; ').map((line) => {
      const [ingredient, qty, unit] = line.split('|');
      return { qty: Number(qty), unit, name: ingredient, section: sections.get(ingredient) || 'Other' };
    }),
  }));

export const starterMeals = () => toMeals(STARTERS, 'starter');
export const extraMeals = () => toMeals(EXTRA_MEALS, EXTRA_MEALS_ID);
