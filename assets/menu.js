/* Carta de Morada Coffee.
   Fuentes: menú online oficial (menu.fu.do/morada) y la carta impresa del local.
   Fotos: las marcadas "Morada" son del local; el resto son referenciales con licencia libre (Wikimedia Commons / Openverse). */
(() => {
const W = (path) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/960px-${path.split('/').pop()}`;
const P = (img, credit) => ({ img, credit });

const IMG = {
  espresso: P(W('a/a9/Espresso_shot.jpg'), 'massage-techniques · CC BY-SA 2.0 · Wikimedia Commons'),
  macchiato: P('https://live.staticflickr.com/5724/23300205873_ee41ee2ebf_b.jpg', 'LD- · CC BY 2.0 · Openverse'),
  americano: P(W('5/5a/A_cup_of_Americano_in_Lano_Coffee_%28Palembang%2C_SS%29.jpg'), 'Firzafp · CC BY-SA 4.0 · Wikimedia Commons'),
  flatwhite: P(W('6/6b/Flat_white_coffee_with_pretty_feather_pattern.jpg'), 'GeorgeMichaelFarewell · CC BY-SA 4.0 · Wikimedia Commons'),
  capuccino: P('https://live.staticflickr.com/4009/4437445488_f25e6fb2ca_b.jpg', 'Bryan Pocius · CC BY 2.0 · Openverse'),
  latteMorada: P('img/4.webp', 'Morada Coffee'),
  latte: P(W('0/06/Latte_art.jpg'), 'Mortefot · CC BY-SA 2.0 · Wikimedia Commons'),
  mocaccino: P(W('2/2b/Mochaccino_by_Fresco%2C_Eastbourne.jpg'), 'Andy Li · CC0 · Wikimedia Commons'),
  matcha: P(W('1/1f/Matcha_tea_latte_with_rosetta_latte_art.jpg'), 'Irvan Ary Maulana · CC BY-SA 4.0 · Wikimedia Commons'),
  dirtymatcha: P(W('a/af/Dirty_Matcha.jpg'), 'Norchandyyy · CC BY-SA 4.0 · Wikimedia Commons'),
  chai: P(W('9/96/Chai_Latte_-_The_Flour_Pot_Bakery_2026-05-20.jpg'), 'Andy Li · CC0 · Wikimedia Commons'),
  dirtychai: P(W('9/93/Dirty_chai_latte.jpg'), 'Weetjesman · CC BY-SA 4.0 · Wikimedia Commons'),
  hotchoc: P(W('6/6d/Cup_of_Hot_Chocolate.jpg'), 'MochaMilk · CC BY-SA 4.0 · Wikimedia Commons'),
  filtrado: P('https://live.staticflickr.com/2814/9908518203_f2095c11df.jpg', 'SocialAlex · CC BY-SA 2.0 · Openverse'),
  blacktea: P(W('8/8a/Cup_of_black_tea.JPG'), 'AntanO · CC BY-SA 4.0 · Wikimedia Commons'),
  infusion: P(W('6/6f/Herbal_Tea_01.jpg'), 'PagesAndPathsPH · CC0 · Wikimedia Commons'),
  sol: P(W('e/e8/Espresso_Sunrise.jpg'), 'さえぼー · CC0 · Wikimedia Commons'),

  icedamericano: P('https://upload.wikimedia.org/wikipedia/commons/2/2c/Ice_coffee_image.jpg', 'CC BY-SA 3.0 · Wikimedia Commons'),
  icedlatte: P(W('e/e8/Iced_latte_-_Sugardough_2025-07-01.jpg'), 'Andy Li · CC0 · Wikimedia Commons'),
  icedcaramel: P(W('0/04/Iced_caramel_latte.jpg'), 'Yashfaahmad123 · CC0 · Wikimedia Commons'),
  icedmoca: P(W('0/01/Iced_Mocha_-_Ikigai_2025-07-11.jpg'), 'Andy Li · CC0 · Wikimedia Commons'),
  icedmatchaMorada: { ...P('img/2.webp', 'Morada Coffee'), pos: '28% 18%' },
  icedmatcha: P(W('5/51/Iced_Hojicha_Latte_and_Iced_Matcha_Latte_-_Rawlab_Juice_%26_Tea_2025-07-12.jpg'), 'Andy Li · CC0 · Wikimedia Commons'),
  icedblondie: P(W('5/5b/Iced_Blondie_Matcha_-_Blank_Street_Coffee%2C_Brighton_2026-07-24.jpg'), 'Andy Li · CC0 · Wikimedia Commons'),
  icedchai: P(W('5/5c/Iced_Cappuccino_-_Caff%C3%A8_Nero_2025-07-18.jpg'), 'Andy Li · CC0 · Wikimedia Commons'),
  tonic: P(W('b/b9/Espresso_and_tonic%2C_COFFEE_CITEN%2C_Akiha%2C_Niigata%2C_Niigata%2C_Japan%2C_May_2023.jpg'), 'Tail furry · CC BY-SA 4.0 · Wikimedia Commons'),
  float: P(W('6/6e/Coffee_float_and_ice_cream_soda_2017_Ginza_Renoir_1.jpg'), 'Morio · CC BY-SA 4.0 · Wikimedia Commons'),
  affogato: P(W('2/2d/Affogato_-_Spring_Cafe_2026-11-16.jpg'), 'Andy Li · CC0 · Wikimedia Commons'),
  juice: P(W('8/8c/Glass_of_Fresh_Orange_Juice.jpg'), 'Rebeloasisx · CC BY-SA 4.0 · Wikimedia Commons'),
  soda: P(W('6/64/Nimbu_Soda_Or_Lemon_Soda.jpg'), 'Manjeshwari poet mysore · CC BY-SA 4.0 · Wikimedia Commons'),
  water: P(W('8/86/Belu_Bottled_Mineral_Water.jpg'), 'Beluwater · CC BY-SA 4.0 · Wikimedia Commons'),
  pina: P('https://upload.wikimedia.org/wikipedia/commons/b/b2/Pi%C3%B1a_Colada.jpg', 'Barmix · Dominio público · Wikimedia Commons'),
  tropical: P('https://upload.wikimedia.org/wikipedia/commons/b/b2/Mango_and_passion_fruit_smoothie_%283085448838%29.jpg', 'Josefine Stenudd · CC BY 2.0 · Wikimedia Commons'),

  lunch: P(W('d/dc/Lunch_at_Neighbourhood%2C_Brighton_2023-06-12.jpg'), 'Andy Li · CC0 · Wikimedia Commons'),

  torta: P(W('e/ef/Chocolate_cake_and_Victoria_sponge.jpg'), 'Acabashi · CC BY-SA 4.0 · Wikimedia Commons'),
  london: P('img/5.webp', 'Morada Coffee'),
  carrot: P(W('7/7e/Vegan_carrot_%2B_orange_cake_-_Cafe_Coho_2025-11-21.jpg'), 'Andy Li · CC0 · Wikimedia Commons'),
  chococake: P(W('e/ef/Piece_of_chocolate_cake_on_a_white_plate_decorated_with_chocolate_sauce.jpg'), 'Daria Yakovleva · CC0 · Wikimedia Commons'),
  orange: P(W('b/b9/Orange_Cake_-_Olea_2025-08-17.jpg'), 'Andy Li · CC0 · Wikimedia Commons'),
  vascaMorada: { ...P('img/2.webp', 'Morada Coffee'), pos: '100% 46%' },
  vascaEntera: P(W('e/e0/Burnt_Bake_Cheesecake_Khas_Basque_Spanyol.jpg'), 'Aqilla Rahmi · CC BY 4.0 · Wikimedia Commons'),
  vascaChoc: P(W('e/ee/Chestnut_Basque_Cheesecake_-_MOGUMOGU_2024-11-02.jpg'), 'Andy Li · CC0 · Wikimedia Commons'),
  limon: P('https://live.staticflickr.com/7238/7339730520_9888f5c12c_b.jpg', 'Skakerman · CC BY 2.0 · Openverse'),
  limonFram: P(W('b/b3/Raspberry_Lemon_Tart_and_Mocha_-_Pausa_Cafe%2C_Dunelm_Rustington_2026-08-18.jpg'), 'Andy Li · CC0 · Wikimedia Commons'),
  banana: P(W('5/51/Banana_cream_pie_with_whipped_cream%2C_September_2009.jpg'), 'Michael Doss · CC BY-SA 2.0 · Wikimedia Commons'),

  shot: P(W('a/a9/Espresso_shot.jpg'), 'massage-techniques · CC BY-SA 2.0 · Wikimedia Commons'),
  syrup: P(W('9/92/Monin_Coffee_Syrup.jpg'), 'Michael Allen Smith · CC BY-SA 2.0 · Wikimedia Commons'),
  oat: P(W('7/75/Oat_milk_glass.jpg'), 'Shisma · CC BY 4.0 · Wikimedia Commons'),
};

/* [nombre, precio (null = consultar), descripción, imagen, etiqueta] */
const i = (name, price, desc, img, tag) => ({ name, price, desc: desc || '', ...IMG[img], tag: tag || '' });

window.MORADA_MENU = [
  { id: 'calientes', title: 'Para el corazón', en: 'To warm your heart', note: 'Bebidas calientes. Leche vegetal disponible como extra.', items: [
    i('Sol de Invierno', null, 'Café de autor con espuma de naranja y cardamomo. Cítrico, especiado y cálido.', 'sol', 'De autor'),
    i('Double espresso', 2700, '', 'espresso'),
    i('Macchiato', 2800, '', 'macchiato'),
    i('Americano', 2900, '', 'americano'),
    i('Flat white', 3000, '', 'flatwhite'),
    i('Capuccino', 3000, '', 'capuccino'),
    i('Flavour capuccino', 3600, '', 'capuccino'),
    i('Latte', 3200, '', 'latteMorada'),
    i('Flavour latte', 3800, '', 'latte'),
    i('Mocaccino', 3700, '', 'mocaccino'),
    i('Matcha latte', 3900, '', 'matcha'),
    i('Dirty matcha latte', 4100, '', 'dirtymatcha'),
    i('Chai latte', 3800, '', 'chai'),
    i('Dirty chai latte', 4100, '', 'dirtychai'),
    i('Hot chocolate', 3300, '', 'hotchoc'),
    i('Filtrado', 4000, '', 'filtrado'),
    i('Black tea', 2000, '', 'blacktea'),
    i('Infusions', 2500, '', 'infusion'),
  ]},
  { id: 'frios', title: '¿Algo frío?', en: 'Are you craving something cold?', note: 'Para las tardes de sol frente al cerro.', items: [
    i('Iced americano', 3000, '', 'icedamericano'),
    i('Iced latte', 3300, '', 'icedlatte'),
    i('Iced caramel', 3800, '', 'icedcaramel'),
    i('Iced moca', 3800, '', 'icedmoca'),
    i('Iced matcha', 3900, '', 'icedmatchaMorada', 'Favorito'),
    i('Iced dirty matcha', 4200, '', 'icedblondie'),
    i('Iced chai', 3800, '', 'icedchai'),
    i('Iced dirty chai', 4200, '', 'dirtychai'),
    i('Espresso tonic', 4000, '', 'tonic'),
    i('Ice cream coffee', 5000, '', 'float'),
    i('Affogato', 3900, '', 'affogato'),
    i('Fruit pulp juice', 3700, '', 'juice'),
    i('Soda', 2200, '', 'soda'),
    i('Bottled water', 1200, '', 'water'),
    i('Mocktail piña colada', 5000, '', 'pina'),
    i('Mocktail tropical', 5000, 'Mango syrup, passion fruit juice y tonic water.', 'tropical'),
  ]},
  { id: 'almuerzos', title: 'Almuerzos', en: 'Menú del día', note: 'Del menú online oficial.', items: [
    i('Menú con ensalada', 9000, '', 'lunch'),
    i('Menú con ensalada + agua', 10000, '', 'lunch'),
    i('Menú sin ensalada', 7000, '', 'lunch'),
  ]},
  { id: 'tortas', title: 'Tortas', en: 'Cakes', note: 'Del menú online oficial.', items: [
    i('Torta', 5500, '', 'torta'),
    i('London Cake', 3800, '', 'london'),
    i('Carrot Cake', 4900, '', 'carrot'),
    i('Torta de Chocolate', 5100, '', 'chococake'),
    i('Bizcocho gel naranja', 4500, '', 'orange'),
  ]},
  { id: 'tartas', title: 'Tartas', en: 'Tarts', note: 'Del menú online oficial.', items: [
    i('Tarta Vasca', 5100, 'Cheesecake sin base de galleta.', 'vascaMorada', 'Imperdible'),
    i('Tarta vasca entera', 37000, '', 'vascaEntera'),
    i('Pie de limón', 4100, '', 'limon'),
    i('Pie de limón frambuesa', 4500, '', 'limonFram'),
    i('Tarta manjar plátano coco', 4200, '', 'banana'),
    i('Tarta Vasca Chocolate', 5800, '', 'vascaChoc'),
  ]},
  { id: 'extras', title: 'Extras', en: 'Extras', note: 'Personaliza tu bebida. Precio en barra.', items: [
    i('Extra coffee shot', null, '', 'shot'),
    i('Essences', null, '', 'syrup'),
    i('Vegetable milk', null, '', 'oat', 'Vegetal'),
  ]},
];
})();
