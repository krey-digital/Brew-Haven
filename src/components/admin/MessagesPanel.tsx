import type { Message } from "@/lib/types";
import { when } from "./api";

export default function MessagesPanel({ messages }: { messages: Message[] | null }) {
  if (!messages) return <p className="muted">Loading messages…</p>;
  if (messages.length === 0) return <p className="empty-note">No messages yet. Feedback from the contact form lands here.</p>;
  return (
    <div className="order-list">
      {messages.map((m) => (
        <article key={m.id} className="order">
          <div className="order-head">
            <b>{m.name}</b>
            <a href={`mailto:${m.email}`}>{m.email}</a>
          </div>
          <p>{m.message}</p>
          <p className="order-meta">{when(m.createdAt)}</p>
        </article>
      ))}
    </div>
  );
}
