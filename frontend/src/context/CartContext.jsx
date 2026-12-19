import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING, TAX_RATE } from '../utils/format';

const CART_STORAGE_KEY = 'folio_cart_v1';
const CartContext = createContext(null);

const readInitialCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(readInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addItem = (book, quantity = 1) => {
    if (!book?._id || book.stock === 0) return false;

    setItems((prev) => {
      const existing = prev.find((i) => i.bookId === book._id);
      if (existing) {
        const nextQty = Math.min(book.stock ?? 50, existing.quantity + quantity);
        return prev.map((i) =>
          i.bookId === book._id ? { ...i, quantity: nextQty, stock: book.stock } : i
        );
      }
      return [
        ...prev,
        {
          bookId: book._id,
          title: book.title,
          author: book.author,
          price: book.price,
          stock: book.stock,
          coverImage: book.coverImage || '',
          accentColor: book.accentColor || '#1e3a2f',
          genre: book.genre || 'Fiction',
          quantity: Math.min(book.stock ?? 50, quantity),
        },
      ];
    });
    return true;
  };

  const updateQuantity = (bookId, quantity) => {
    if (quantity <= 0) {
      removeItem(bookId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.bookId === bookId
          ? { ...i, quantity: Math.min(i.stock ?? 50, quantity) }
          : i
      )
    );
  };

  const removeItem = (bookId) => {
    setItems((prev) => prev.filter((i) => i.bookId !== bookId));
  };

  const clearCart = () => setItems([]);

  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = Number(items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2));
    const shipping =
      subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
    const tax = Number((subtotal * TAX_RATE).toFixed(2));
    const total = Number((subtotal + shipping + tax).toFixed(2));
    const remainingForFreeShipping = Math.max(
      0,
      Number((FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2))
    );

    return { itemCount, subtotal, shipping, tax, total, remainingForFreeShipping };
  }, [items]);

  return (
    <CartContext.Provider
      value={{ items, summary, addItem, updateQuantity, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
