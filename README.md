# Saffron & Smoke

A restaurant ordering app built with **Expo** and **React Native**. You can browse a menu of real dishes, add items to a cart, check out, and follow each order live as the kitchen prepares it. The animations use Reanimated and run on the UI thread.

<p align="center">
  <img src="docs/screenshots/01-splash.jpg" width="200" alt="Animated splash screen with dishes orbiting the logo" />
  <img src="docs/screenshots/02-menu.jpg" width="200" alt="Menu with parallax hero and chef's specials carousel" />
  <img src="docs/screenshots/03-menu-list.jpg" width="200" alt="Menu list with quantity steppers" />
  <img src="docs/screenshots/04-dish.jpg" width="200" alt="Dish detail page" />
</p>
<p align="center">
  <img src="docs/screenshots/05-cart.jpg" width="200" alt="Cart with free-dessert reward meter" />
  <img src="docs/screenshots/06-checkout.jpg" width="200" alt="Checkout with slide-to-order button" />
  <img src="docs/screenshots/07-tracking.jpg" width="200" alt="Live order tracker" />
  <img src="docs/screenshots/08-orders.jpg" width="200" alt="Order history" />
</p>

## Features

- **Animated splash.** Dish photos orbit a glowing logo, the name rises in letter by letter, and the screen zooms into the menu.
- **Menu**
  - The top photo moves at a different speed from the page as you scroll, slowly zooms, and switches to another featured dish every 5 seconds.
  - Chef's specials sit in a 3D-tilting carousel.
  - You can filter by category and search.
  - A frosted header appears once you scroll past the top photo.
- **Fly-to-cart.** When you add a dish, its photo flies along an arc into the Cart tab and the badge bumps.
- **Dish detail.** A photo that stretches when you pull down, a heart button that bursts into sparks, Regular/Large portions, and "Pairs well with" suggestions.
- **Cart.** Swipe a row left to delete it. A meter fills towards a free dessert at $60.
- **Checkout.**
  - Dine-in, takeaway or delivery.
  - Card or cash, both paid on arrival. The app never asks for payment details.
  - A tip selector.
  - A slide-to-order button that shakes when a field is missing.
- **Order tracking.** Confetti when you order, then a step-by-step tracker. A simulated kitchen moves each order to its next step every 6 seconds.
- **Saved state.** The cart, orders and favourites are stored with AsyncStorage, so they survive app restarts.

## Tech stack

| Area | Library |
| --- | --- |
| Framework | Expo SDK 58, React Native 0.88, React 19 |
| Navigation | Expo Router (file-based routes in `src/app/`) |
| Animation | react-native-reanimated 4, react-native-worklets |
| Gestures | react-native-gesture-handler 3 |
| Images | expo-image (memory and disk caching, prefetching) |
| Look and feel | expo-linear-gradient, expo-blur, expo-haptics, Playfair Display and Inter fonts |
| Storage | @react-native-async-storage/async-storage |

State is handled only with React's `useState`, `useEffect` and context. The code does not use `useMemo` or `useCallback`.

## Getting started

```bash
npm install
npx expo start
```

Then:

- Press **w** to open it in a web browser.
- Scan the QR code with **Expo Go** to run it on a phone.
- Press **a** or **i** to open an Android emulator or the iOS simulator.

Every library the app uses is available in Expo Go, so you don't need a custom development build.

## Project structure

```
src/
├── app/                  # Screens (Expo Router)
│   ├── _layout.js        # Fonts, splash, providers, stack
│   ├── (tabs)/           # Menu, Cart, Orders + custom tab bar
│   ├── item/[id].js      # Dish detail
│   ├── checkout.js
│   └── order/[id].js     # Live order tracker
├── components/           # Animated UI pieces (splash, tab bar, swipe row, slider, confetti…)
├── context/              # Cart + orders state (persisted), fly-to-cart overlay
├── data/menu.js          # Menu items, categories, order steps
└── theme.js              # Colours, fonts, helpers
```

## Credits

The dish and drink photos are loaded from [TheMealDB](https://www.themealdb.com) and [TheCocktailDB](https://www.thecocktaildb.com). They are not stored in this repository. "Saffron & Smoke" is a made-up restaurant.
