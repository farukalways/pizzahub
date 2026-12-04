"use client";

import { useCallback, useMemo, useState } from "react";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from "@/data/home-mock";
import type { CartLine, FoodItem } from "@/types/home";

/** Local, in-memory cart. Works identically for guests and signed-in users. */
export function useCart() {
  const [lines, setLines] = useState<CartLine[]>([]);

  const addItem = useCallback((item: FoodItem) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.item.id === item.id);
      if (!existing) return [...prev, { item, quantity: 1 }];
      return prev.map((l) =>
        l.item.id === item.id ? { ...l, quantity: l.quantity + 1 } : l,
      );
    });
  }, []);

  const setQuantity = useCallback((itemId: string, quantity: number) => {
    setLines((prev) =>
      quantity <= 0
        ? prev.filter((l) => l.item.id !== itemId)
        : prev.map((l) => (l.item.id === itemId ? { ...l, quantity } : l)),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const totals = useMemo(() => {
    const itemCount = lines.reduce((n, l) => n + l.quantity, 0);
    const subtotal = lines.reduce((n, l) => n + l.item.price * l.quantity, 0);
    const freeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
    const deliveryFee = lines.length === 0 || freeDelivery ? 0 : DELIVERY_FEE;
    return {
      itemCount,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      freeDelivery,
      amountToFreeDelivery: Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal),
    };
  }, [lines]);

  return { lines, addItem, setQuantity, clear, ...totals };
}

export type CartState = ReturnType<typeof useCart>;
