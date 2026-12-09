// The first six items and their prices come from the Brew Haven menu screenshot.
// The rest are placeholders so every filter has something in it. Edit them in the admin panel.
export const SEED_MENU = [
  { name: "Espresso", description: "Short, strong and beautifully balanced.", price: 120, category: "Hot", emoji: "☕", tag: "Classic" },
  { name: "Cappuccino", description: "Double espresso, steamed milk and creamy foam.", price: 180, category: "Hot", emoji: "☕", tag: "Popular", bestseller: true },
  { name: "Vanilla Latte", description: "Velvety milk coffee with a soft vanilla finish.", price: 190, category: "Hot", emoji: "🥛", bestseller: true },
  { name: "Cold Brew", description: "Steeped for 18 hours, smooth and never bitter.", price: 210, category: "Cold", emoji: "🧊", tag: "Chilled", bestseller: true },
  { name: "Chocolate Mocha", description: "Espresso, dark chocolate and steamed milk.", price: 220, category: "Hot", emoji: "🍫" },
  { name: "Green Tea", description: "Light, fresh and gently grassy.", price: 140, category: "Hot", emoji: "🍵" },
  { name: "Masala Chai", description: "Strong tea simmered with ginger and cardamom.", price: 90, category: "Hot", emoji: "🫖" },
  { name: "Iced Caramel Latte", description: "Espresso over ice with milk and salted caramel.", price: 230, category: "Cold", emoji: "🥤" },
  { name: "Mango Iced Tea", description: "Black tea shaken with ripe mango and lemon.", price: 160, category: "Cold", emoji: "🍹" },
  { name: "Peri Peri Fries", description: "Crisp fries tossed in peri peri spice.", price: 150, category: "Spicy Food", emoji: "🌶️", tag: "Spicy" },
  { name: "Spicy Paneer Wrap", description: "Grilled paneer, green chutney and crunchy slaw.", price: 210, category: "Spicy Food", emoji: "🌯" },
  { name: "Chilli Cheese Toast", description: "Thick toast, melted cheese and green chilli.", price: 160, category: "Spicy Food", emoji: "🧀" },
  { name: "Veg Grilled Sandwich", description: "Garden vegetables and cheese, grilled golden.", price: 170, category: "Snacks", emoji: "🥪" },
  { name: "Garlic Bread", description: "Toasted with garlic butter and herbs.", price: 130, category: "Snacks", emoji: "🥖" },
  { name: "Butter Croissant", description: "Flaky, buttery and baked every morning.", price: 110, category: "Sweet Treats", emoji: "🥐", bestseller: true },
  { name: "Chocolate Brownie", description: "Fudgy centre with a crackly top.", price: 140, category: "Sweet Treats", emoji: "🍪", bestseller: true },
  { name: "Blueberry Muffin", description: "Soft crumb studded with blueberries.", price: 120, category: "Sweet Treats", emoji: "🧁" },
  { name: "Hot Chocolate", description: "Thick, sweet and topped with whipped cream.", price: 150, category: "Kids' Favourites", emoji: "🍫" },
  { name: "Mini Pancakes", description: "A stack of small pancakes with maple syrup.", price: 160, category: "Kids' Favourites", emoji: "🥞" },
  { name: "Strawberry Milkshake", description: "Cold, pink and made with real strawberries.", price: 170, category: "Kids' Favourites", emoji: "🍓" },
] as const;
