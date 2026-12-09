import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import OrderCheck from "@/components/OrderCheck";
import { getOrderByToken } from "@/lib/data";
import { formatPrice, ORDER_STATUSES } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order confirmed" };

export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const order = await getOrderByToken(token);
  if (!order) notFound();

  const step = ORDER_STATUSES.indexOf(order.status);

  return (
    <div className="container page-pad confirm">
      <OrderCheck />
      <h1>Thank you, {order.customer.name.split(" ")[0]}!</h1>
      <p className="muted">
        Your order <strong>{order.code}</strong> is in. We&apos;ll start brewing right away.
      </p>

      <ol className="tracker" aria-label="Order status">
        {ORDER_STATUSES.map((s, i) => (
          <li key={s} className={i <= step ? "done" : undefined} aria-current={i === step ? "step" : undefined}>
            {s}
          </li>
        ))}
      </ol>

      <div className="card receipt">
        <ul>
          {order.items.map((i) => (
            <li key={i.name}>
              <span>
                {i.name} × {i.qty}
              </span>
              <span>{formatPrice(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="total-row">
          <span>Total</span>
          <strong>{formatPrice(order.amount)}</strong>
        </div>
        <p className="fine-print muted">Payment reference {order.paymentId}. Refresh this page to see the latest status.</p>
      </div>

      <Link href="/#menu" className="btn btn-dark">
        Order something else
      </Link>
    </div>
  );
}
