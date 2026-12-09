import { formatPrice, type Customer } from "@/lib/types";
import { when } from "./api";

export default function CustomersPanel({ customers }: { customers: Customer[] | null }) {
  if (!customers) return <p className="muted">Loading customers…</p>;
  if (customers.length === 0) return <p className="empty-note">Customers appear here after their first order.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Mobile</th>
            <th>Email</th>
            <th>Orders</th>
            <th>Spent</th>
            <th>First order</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.phone}</td>
              <td>{c.email ?? "—"}</td>
              <td>{c.orders}</td>
              <td>{formatPrice(c.spent)}</td>
              <td>{when(c.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
