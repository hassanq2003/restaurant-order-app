import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';
import { findItem, ORDER_STEPS } from '../data/menu';

const CartContext = createContext(null);

export const TAX_RATE = 0.08;
export const FREE_DESSERT_AT = 60;

const STORAGE_KEY = 'saffron-smoke/state/v1';

// Swap a saved dish for the current menu entry so prices and photos stay up to date.
function freshItem(saved) {
  return findItem(saved.id) || saved;
}

function restoreLines(lines) {
  return Array.isArray(lines)
    ? lines
        .filter((line) => line && line.item && line.key && typeof line.unitPrice === 'number' && line.quantity > 0)
        .map((line) => ({ ...line, item: freshItem(line.item) }))
    : [];
}

// Drop anything malformed (e.g. from an older app version) instead of crashing on it.
function restoreOrders(orders) {
  return Array.isArray(orders)
    ? orders
        .filter((order) => order && order.id && typeof order.grandTotal === 'number')
        .map((order) => ({ ...order, step: Number(order.step) || 0, lines: restoreLines(order.lines) }))
        .filter((order) => order.lines.length > 0)
    : [];
}

export function CartProvider({ children }) {
  // Each line: { key, item, size, unitPrice, quantity }
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [favorites, setFavorites] = useState([]);
  // Nothing is saved until the stored state has been read, so an empty first render can't wipe it.
  const [hydrated, setHydrated] = useState(false);

  // Load the saved cart, orders and favourites once on start-up.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled || !raw) return;
        const saved = JSON.parse(raw);
        setCart(restoreLines(saved.cart));
        setOrders(restoreOrders(saved.orders));
        setFavorites(Array.isArray(saved.favorites) ? saved.favorites : []);
      })
      .catch((error) => console.warn('Could not restore saved cart', error))
      .finally(() => {
        if (!cancelled) setHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Save whenever something changes.
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ cart, orders, favorites })).catch((error) =>
      console.warn('Could not save cart', error)
    );
  }, [hydrated, cart, orders, favorites]);

  // Simulated kitchen: every active order moves one step forward every 6 seconds.
  useEffect(() => {
    const timer = setInterval(() => {
      setOrders((current) =>
        current.some((o) => o.step < ORDER_STEPS.length - 1)
          ? current.map((o) => (o.step < ORDER_STEPS.length - 1 ? { ...o, step: o.step + 1 } : o))
          : current
      );
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  function addToCart(item, quantity = 1, size = { label: 'Regular', extra: 0 }) {
    const key = `${item.id}-${size.label}`;
    setCart((current) => {
      if (current.some((line) => line.key === key)) {
        return current.map((line) => (line.key === key ? { ...line, quantity: line.quantity + quantity } : line));
      }
      return [...current, { key, item, size: size.label, unitPrice: item.price + size.extra, quantity }];
    });
  }

  function updateQuantity(key, quantity) {
    setCart((current) =>
      quantity <= 0
        ? current.filter((line) => line.key !== key)
        : current.map((line) => (line.key === key ? { ...line, quantity } : line))
    );
  }

  function removeLine(key) {
    setCart((current) => current.filter((line) => line.key !== key));
  }

  function clearCart() {
    setCart([]);
  }

  // Quantity of the regular size of a dish, used by the menu steppers.
  function regularQuantity(itemId) {
    const line = cart.find((l) => l.key === `${itemId}-Regular`);
    return line ? line.quantity : 0;
  }

  function toggleFavorite(itemId) {
    setFavorites((current) =>
      current.includes(itemId) ? current.filter((id) => id !== itemId) : [...current, itemId]
    );
  }

  function placeOrder(details) {
    const order = {
      id: String(Date.now()),
      lines: cart,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      step: 0,
      ...details,
    };
    setOrders((current) => [order, ...current]);
    clearCart();
    return order.id;
  }

  const subtotal = cart.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);

  const value = {
    cart,
    orders,
    favorites,
    hydrated,
    subtotal,
    cartCount: cart.reduce((sum, line) => sum + line.quantity, 0),
    addToCart,
    updateQuantity,
    removeLine,
    clearCart,
    regularQuantity,
    toggleFavorite,
    placeOrder,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
