// Real dish photos from TheMealDB and TheCocktailDB (free public recipe APIs).
const MEAL = 'https://www.themealdb.com/images/media/meals/';
const DRINK = 'https://www.thecocktaildb.com/images/media/drink/';

function dish(id, name, category, price, base, file, extra) {
  const url = base + file + '.jpg';
  return {
    id,
    name,
    category,
    price,
    image: url, // full size, for the detail screen
    thumb: url + '/medium', // ~30 KB, for lists and cards
    rating: 4.5,
    time: 20,
    calories: 450,
    tags: [],
    featured: false,
    ...extra,
  };
}

export const CATEGORIES = ['All', 'Starters', 'Mains', 'Pizza & Pasta', 'Desserts', 'Drinks'];

export const MENU = [
  // Starters
  dish('s1', 'Creamy Tomato Soup', 'Starters', 7.5, MEAL, 'stpuws1511191310', {
    description: 'Slow-roasted vine tomatoes blended with basil, a swirl of cream and toasted sourdough on the side.',
    rating: 4.6, time: 10, calories: 240, tags: ['Veg'],
  }),
  dish('s2', 'Fried Calamari', 'Starters', 11, MEAL, 'yhi46r1763330279', {
    description: 'Tender squid rings in a light, crisp batter with lemon and smoked paprika aioli.',
    rating: 4.7, time: 12, calories: 380,
  }),
  dish('s3', 'Gambas al Ajillo', 'Starters', 13.5, MEAL, 'ze8uwg1763196123', {
    description: 'King prawns sizzled in olive oil with garlic, chilli and parsley. Bring bread for the oil.',
    rating: 4.8, time: 12, calories: 310, tags: ['Spicy'],
  }),
  dish('s4', 'Crispy Chicken Wings', 'Starters', 10.5, MEAL, 'feh9k21784665694', {
    description: 'Double-fried wings with a crackling skin, tossed in honey chilli glaze.',
    rating: 4.7, time: 15, calories: 520, tags: ['Spicy'],
  }),
  dish('s5', 'Falafel Plate', 'Starters', 8.5, MEAL, 'u5e9qq1763795441', {
    description: 'Herby chickpea falafel, golden outside and green inside, with tahini and pickles.',
    rating: 4.5, time: 12, calories: 420, tags: ['Veg'],
  }),
  dish('s6', 'Baba Ghanoush', 'Starters', 7, MEAL, 'dlmh401760524897', {
    description: 'Fire-charred aubergine whipped with tahini, lemon and pomegranate. Served with warm pita.',
    rating: 4.4, time: 8, calories: 260, tags: ['Veg'],
  }),

  // Mains
  dish('m1', 'Beef Wellington', 'Mains', 34, MEAL, 'vvpprx1487325699', {
    description: 'Prime fillet wrapped in mushroom duxelles and golden puff pastry, with red wine jus.',
    rating: 4.9, time: 35, calories: 890, tags: ["Chef's pick"], featured: true,
  }),
  dish('m2', 'Honey Teriyaki Salmon', 'Mains', 24, MEAL, 'xxyupu1468262513', {
    description: 'Glazed salmon fillet with sticky teriyaki, sesame and steamed jasmine rice.',
    rating: 4.8, time: 20, calories: 610, featured: true,
  }),
  dish('m3', 'Beef Rendang', 'Mains', 22, MEAL, 'bc8v651619789840', {
    description: 'Malaysian slow-cooked beef in coconut, lemongrass and chilli until meltingly tender.',
    rating: 4.8, time: 25, calories: 720, tags: ['Spicy'], featured: true,
  }),
  dish('m4', 'Chicken Handi', 'Mains', 18, MEAL, 'wyxwsp1486979827', {
    description: 'Creamy North Indian curry cooked in a clay pot with ginger, garlic and fresh coriander.',
    rating: 4.7, time: 25, calories: 650, tags: ['Spicy'],
  }),
  dish('m5', 'Chicken Karaage', 'Mains', 16, MEAL, 'tyywsw1505930373', {
    description: 'Japanese fried chicken marinated in soy, ginger and garlic, with kewpie mayo.',
    rating: 4.6, time: 18, calories: 580,
  }),
  dish('m6', 'Aussie Burger', 'Mains', 17, MEAL, '44bzep1761848278', {
    description: 'Chargrilled beef patty, beetroot, fried egg, pineapple and cheddar on a brioche bun.',
    rating: 4.6, time: 18, calories: 940,
  }),
  dish('m7', 'Chicken Shawarma', 'Mains', 15, MEAL, 'hcg6l91763596970', {
    description: 'Spiced chicken thighs with garlic-herb yoghurt, pickled onions and flatbread.',
    rating: 4.7, time: 20, calories: 610,
  }),

  // Pizza & Pasta
  dish('p1', 'Margherita Pizza', 'Pizza & Pasta', 15, MEAL, 'x0lk931587671540', {
    description: 'San Marzano tomato, fior di latte and fresh basil on a blistered, wood-fired crust.',
    rating: 4.7, time: 15, calories: 780, tags: ['Veg'], featured: true,
  }),
  dish('p2', 'Spaghetti Carbonara', 'Pizza & Pasta', 17, MEAL, 'llcbn01574260722', {
    description: 'The Roman classic: guanciale, egg yolk, pecorino and lots of black pepper.',
    rating: 4.9, time: 15, calories: 760, featured: true,
  }),
  dish('p3', 'Lasagne al Forno', 'Pizza & Pasta', 18, MEAL, 'wtsvxx1511296896', {
    description: 'Layers of fresh pasta, slow-simmered ragù and béchamel, baked until bubbling.',
    rating: 4.7, time: 20, calories: 820,
  }),
  dish('p4', 'Chilli Prawn Linguine', 'Pizza & Pasta', 21, MEAL, 'usywpp1511189717', {
    description: 'Linguine with king prawns, cherry tomatoes, chilli, garlic and rocket.',
    rating: 4.6, time: 18, calories: 640, tags: ['Spicy'],
  }),
  dish('p5', 'Fettuccine Alfredo', 'Pizza & Pasta', 16, MEAL, '0jv5gx1661040802', {
    description: 'Silky ribbons of fettuccine in butter and aged parmesan sauce.',
    rating: 4.5, time: 15, calories: 830, tags: ['Veg'],
  }),

  // Desserts
  dish('d1', 'Carrot Cake', 'Desserts', 8, MEAL, 'vrspxv1511722107', {
    description: 'Moist spiced sponge with walnuts and a thick layer of cream cheese frosting.',
    rating: 4.8, time: 5, calories: 480, featured: true,
  }),
  dish('d2', 'Apple & Blackberry Crumble', 'Desserts', 9, MEAL, 'xvsurr1511719182', {
    description: 'Bramley apples and blackberries under a buttery oat crumble, with vanilla custard.',
    rating: 4.7, time: 8, calories: 520,
  }),
  dish('d3', 'Banana Pancakes', 'Desserts', 9.5, MEAL, 'sywswr1511383814', {
    description: 'Fluffy stack with caramelised banana, maple syrup and toasted pecans.',
    rating: 4.6, time: 10, calories: 560,
  }),
  dish('d4', 'Brigadeiro Truffles', 'Desserts', 7, MEAL, 'dg7tad1782588053', {
    description: 'Brazilian chocolate truffles rolled in sprinkles. Five per plate.',
    rating: 4.8, time: 3, calories: 340,
  }),

  // Drinks
  dish('k1', 'Strawberry Lemonade', 'Drinks', 5.5, DRINK, 'spvvxp1468924425', {
    description: 'Fresh-squeezed lemons muddled with ripe strawberries and mint.',
    rating: 4.7, time: 3, calories: 140, tags: ['Veg'],
  }),
  dish('k2', 'Mango Lassi', 'Drinks', 5, DRINK, '1bw6sd1487603816', {
    description: 'Alphonso mango blended with yoghurt and a pinch of cardamom.',
    rating: 4.8, time: 3, calories: 210, tags: ['Veg'],
  }),
  dish('k3', 'Thai Iced Tea', 'Drinks', 5, DRINK, 'trvwpu1441245568', {
    description: 'Strong spiced black tea over ice, finished with sweet condensed milk.',
    rating: 4.6, time: 3, calories: 190, tags: ['Veg'],
  }),
  dish('k4', 'Iced Coffee', 'Drinks', 4.5, DRINK, 'ytprxy1454513855', {
    description: 'Cold-brewed for 18 hours, served over ice with your choice of milk.',
    rating: 4.5, time: 2, calories: 90, tags: ['Veg'],
  }),
  dish('k5', 'Masala Chai', 'Drinks', 4, DRINK, 'uyrpww1441246384', {
    description: 'Black tea simmered with milk, ginger, cardamom, cinnamon and clove.',
    rating: 4.7, time: 4, calories: 120, tags: ['Veg'],
  }),
];

// Simulates a network request so screens can load data inside useEffect.
export function fetchMenu() {
  return new Promise((resolve) => setTimeout(() => resolve(MENU), 600));
}

export function findItem(id) {
  return MENU.find((item) => item.id === id);
}

export const ORDER_STEPS = [
  { label: 'Order received', detail: 'The kitchen has your ticket', icon: 'receipt-outline' },
  { label: 'Cooking', detail: 'Chefs are firing up the grill', icon: 'flame-outline' },
  { label: 'Ready', detail: 'Plated and checked', icon: 'restaurant-outline' },
  { label: 'Served', detail: 'Enjoy your meal!', icon: 'happy-outline' },
];

export const SIZES = [
  { label: 'Regular', extra: 0 },
  { label: 'Large', extra: 3 },
];
