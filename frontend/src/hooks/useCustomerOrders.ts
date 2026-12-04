"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getOrders,
  cancelOrder as cancelOrderRequest,
} from "@/services/customer";
import type { Order } from "@/types/order";

export function useCustomerOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getOrders()
      .then((list) => active && setOrders(list))
      .catch((e: Error) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const cancelOrder = useCallback(async (id: string) => {
    await cancelOrderRequest(id);
    setOrders((prev) =>
      prev.map((o) => (o._id === id ? { ...o, status: "cancelled" } : o)),
    );
  }, []);

  return { orders, loading, error, cancelOrder };
}
