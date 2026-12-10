"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type { Booking, BookingStatus } from "@/lib/types";
import { BOOKING_STATUSES } from "@/lib/types";
import { api, when } from "./api";

type Props = {
  bookings: Booking[] | null;
  setBookings: React.Dispatch<React.SetStateAction<Booking[] | null>>;
  onError: (e: unknown) => void;
};

export default function BookingsAdmin({ bookings, setBookings, onError }: Props) {
  const [filterStatus, setFilterStatus] = useState<BookingStatus | "all">("all");
  const [filterDate, setFilterDate] = useState<string>("");
  const [filterGuests, setFilterGuests] = useState<number | "">(""); // Empty for "all"
  const [sortBy, setSortBy] = useState<"date" | "status">("date");

  const filteredBookings = useMemo(() => {
    if (!bookings) return [];

    return bookings
      .filter((b) => {
        // Status filter
        if (filterStatus !== "all" && b.status !== filterStatus) return false;

        // Date filter
        if (filterDate && b.date !== filterDate) return false;

        // Guests filter
        if (filterGuests !== "" && b.guests !== filterGuests) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "date") {
          const aDate = new Date(`${a.date}T${a.time}`);
          const bDate = new Date(`${b.date}T${b.time}`);
          return bDate.getTime() - aDate.getTime();
        }
        return a.status.localeCompare(b.status);
      });
  }, [bookings, filterStatus, filterDate, filterGuests, sortBy]);

  async function changeStatus(id: string, status: BookingStatus) {
    const previous = bookings;
    setBookings((list) =>
      list?.map((b) => (b._id === id ? { ...b, status } : b)) ?? null
    );
    try {
      await api(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
    } catch (e) {
      setBookings(previous);
      onError(e);
    }
  }

  async function deleteBooking(id: string) {
    if (!confirm("Are you sure you want to delete this booking?")) return;

    const previous = bookings;
    setBookings((list) => list?.filter((b) => b._id !== id) ?? null);
    try {
      await api(`/api/admin/bookings/${id}`, { method: "DELETE" });
    } catch (e) {
      setBookings(previous);
      onError(e);
    }
  }

  if (!bookings) return <p className="muted">Loading bookings…</p>;
  if (bookings.length === 0)
    return <p className="empty-note">No bookings yet. New bookings appear here on their own.</p>;

  return (
    <div className="bookings-admin">
      {/* Filters */}
      <div className="filters">
        <div className="filter-group">
          <label>
            Status
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as BookingStatus | "all")}>
              <option value="all">All Statuses</option>
              {BOOKING_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </label>

          <label>
            Date
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </label>

          <label>
            Guests
            <select
              value={filterGuests}
              onChange={(e) => setFilterGuests(e.target.value === "" ? "" : Number(e.target.value))}
            >
              <option value="">All Guest Counts</option>
              {[2, 4, 6, 10, 15].map((n) => (
                <option key={n} value={n}>
                  {n} people
                </option>
              ))}
            </select>
          </label>

          <label>
            Sort By
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as "date" | "status")}>
              <option value="date">Date (Newest)</option>
              <option value="status">Status</option>
            </select>
          </label>

          {(filterStatus !== "all" || filterDate || filterGuests !== "") && (
            <button
              className="btn btn-sm"
              onClick={() => {
                setFilterStatus("all");
                setFilterDate("");
                setFilterGuests("");
              }}
            >
              Clear Filters
            </button>
          )}
        </div>

        <p className="muted">
          Showing {filteredBookings.length} of {bookings.length} booking{bookings.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <p className="empty-note">No bookings match your filters.</p>
      ) : (
        <div className="bookings-list">
          {filteredBookings.map((b) => (
            <article key={b._id} className="booking-card">
              <div className="booking-head">
                <div>
                  <b>{b.name}</b>
                  <span className="booking-meta">
                    {b.email} · <a href={`tel:${b.phone}`}>{b.phone}</a>
                  </span>
                </div>
                <span className={`status-badge status-${b.status}`}>
                  {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                </span>
              </div>

              <div className="booking-details">
                <div className="detail-row">
                  <span className="label">Date & Time</span>
                  <span className="value">{b.date} at {b.time}</span>
                </div>

                <div className="detail-row">
                  <span className="label">Guests</span>
                  <span className="value">{b.guests} people</span>
                </div>

                <div className="detail-row">
                  <span className="label">Table Type</span>
                  <span className="value">{b.tableType}</span>
                </div>

                {b.specialRequests && (
                  <div className="detail-row">
                    <span className="label">Special Requests</span>
                    <span className="value">{b.specialRequests}</span>
                  </div>
                )}

                <div className="detail-row">
                  <span className="label">Submitted</span>
                  <span className="value muted">{when(new Date(b._creationTime).toISOString())}</span>
                </div>
              </div>

              <div className="booking-actions">
                <label className="status-label">
                  Status
                  <select
                    value={b.status}
                    onChange={(e) => changeStatus(b._id, e.target.value as BookingStatus)}
                  >
                    {BOOKING_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => deleteBooking(b._id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
