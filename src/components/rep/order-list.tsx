"use client";

import { useState } from "react";
import { OrderCard } from "@/components/rep/rows";
import { chipClass, chipState } from "@/components/rep/ui";
import type { Order } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

const filters = [
  { id: "active", label: "In flight", test: (order: Order) => order.status !== "Delivered" },
  {
    id: "blocked",
    label: "Held up",
    test: (order: Order) => order.status === "Backorder" || order.status === "Credit hold",
  },
  { id: "shipped", label: "On the truck", test: (order: Order) => order.status === "Shipped" },
  { id: "delivered", label: "Delivered", test: (order: Order) => order.status === "Delivered" },
] as const;

const urgency: Record<Order["status"], number> = {
  "Credit hold": 0,
  Backorder: 1,
  Shipped: 2,
  Picking: 3,
  Processing: 4,
  Delivered: 5,
};

export function OrderList({ orders }: { orders: Order[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("active");
  const test = filters.find((item) => item.id === filter)!.test;
  const visible = orders
    .filter(test)
    .sort((a, b) => urgency[a.status] - urgency[b.status] || a.eta.localeCompare(b.eta));

  return (
    <div>
      <div className="rep-scroll-x -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
            className={cn(chipClass, chipState(filter === item.id))}
          >
            {item.label}
            <span className="text-[11px] opacity-60">{orders.filter(item.test).length}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
        {visible.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
      {visible.length === 0 ? (
        <p className="mt-10 text-center text-sm text-navy/55">No orders in this view.</p>
      ) : null}
    </div>
  );
}
