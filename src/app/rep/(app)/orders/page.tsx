import type { Metadata } from "next";
import { OrderList } from "@/components/rep/order-list";
import { PageHeader } from "@/components/rep/ui";
import { getViewer, listOrders } from "@/lib/rep/data";
import { money } from "@/lib/rep/format";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage() {
  const [orders, viewer] = await Promise.all([listOrders(), getViewer()]);
  const active = orders.filter((order) => order.status !== "Delivered");
  const value = active.reduce((sum, order) => sum + order.value, 0);

  return (
    <>
      <PageHeader
        eyebrow={viewer.territory}
        title="Orders"
        description={`${active.length} orders in flight worth ${money(value)}. Anything held up floats to the top.`}
      />
      <OrderList orders={orders} />
    </>
  );
}
