"use client";

import { useState, useRef, useEffect } from "react";
import { gsap } from "@/lib/gsap";

const TABLE_TYPES = [
  "Normal Table - 2 People",
  "Normal Table - 4 People",
  "Party - 6-10 People",
  "Gathering / Birthday - 15+ People",
  "Work Meeting - 4 People",
];

export default function BookTable() {
  const root = useRef<HTMLElement>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    guests: 2,
    tableType: TABLE_TYPES[0],
    date: "",
    time: "",
    specialRequests: "",
  });

  const [state, setState] = useState<"idle" | "booking" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  // Scroll animations
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (!root.current) return;

    // Animate section heading
    const heading = root.current.querySelector(".section-head h2") as HTMLElement;
    if (heading) {
      gsap.set(heading, { autoAlpha: 0, y: 30 });
      gsap.to(heading, {
        autoAlpha: 1,
        y: 0,
        duration: 0.8,
        scrollTrigger: {
          trigger: heading,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    }

    // Animate form card
    const card = root.current.querySelector(".card") as HTMLElement;
    if (card) {
      gsap.set(card, { autoAlpha: 0, y: 40 });
      gsap.to(card, {
        autoAlpha: 1,
        y: 0,
        duration: 0.8,
        delay: 0.2,
        scrollTrigger: {
          trigger: card,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "guests" ? parseInt(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("booking");
    setErrorMsg("");

    try {
      // Validate form
      if (!formData.name || !formData.email || !formData.phone || !formData.date || !formData.time) {
        throw new Error("Please fill in all required fields");
      }

      // Basic email validation
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        throw new Error("Please enter a valid email address");
      }

      // Send to API
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to book table");

      setState("success");
      setFormData({
        name: "",
        email: "",
        phone: "",
        guests: 2,
        tableType: TABLE_TYPES[0],
        date: "",
        time: "",
        specialRequests: "",
      });

      // Reset to idle after 3 seconds
      setTimeout(() => setState("idle"), 3000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong");
      setState("idle");
    }
  };

  return (
    <section ref={root} id="booking" className="page-pad" style={{ background: "var(--cream)" }}>
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">📅 Reserve Your Table</span>
          <h2>Book Your Table</h2>
          <p className="muted">
            Reserve your favorite spot at Brew Haven. Whether you're coming solo or with friends, we'll make sure
            you're comfortable.
          </p>
        </div>

        <div style={{ display: state === "success" ? "block" : "none" }}>
          <div className="card" style={{ textAlign: "center", maxWidth: "500px", margin: "0 auto" }}>
            <div className="form-done" role="status">
              <span aria-hidden="true">✅</span>
              <h3>Booking Confirmed!</h3>
              <p className="muted">
                Thank you for your reservation. We'll see you soon! Check your email for confirmation details.
              </p>
              <button
                type="button"
                className="btn btn-dark"
                onClick={() => setState("idle")}
              >
                Make Another Booking
              </button>
            </div>
          </div>
        </div>

        <div style={{ display: state === "success" ? "none" : "block" }}>
          {/* Bento Grid Layout */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "16px",
            maxWidth: "1000px",
            margin: "0 auto",
          }}>
            {/* Table Type - Full Width on Mobile */}
            <div className="card" style={{ gridColumn: "span 1" }}>
              <label>
                Table Type <span style={{ color: "var(--orange)" }}>*</span>
                <select
                  name="tableType"
                  value={formData.tableType}
                  onChange={handleChange}
                  required
                >
                  {TABLE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Number of Guests */}
            <div className="card">
              <label>
                Number of Guests <span style={{ color: "var(--orange)" }}>*</span>
                <input
                  type="number"
                  name="guests"
                  min="1"
                  max="100"
                  value={formData.guests}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            {/* Name */}
            <div className="card">
              <label>
                Name <span style={{ color: "var(--orange)" }}>*</span>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  required
                />
              </label>
            </div>

            {/* Email */}
            <div className="card">
              <label>
                Email <span style={{ color: "var(--orange)" }}>*</span>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  required
                />
              </label>
            </div>

            {/* Phone */}
            <div className="card">
              <label>
                Phone <span style={{ color: "var(--orange)" }}>*</span>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 XXXXX XXXXX"
                  required
                />
              </label>
            </div>

            {/* Date */}
            <div className="card">
              <label>
                Date <span style={{ color: "var(--orange)" }}>*</span>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            {/* Time */}
            <div className="card">
              <label>
                Time <span style={{ color: "var(--orange)" }}>*</span>
                <input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            {/* Special Requests - Full Width */}
            <div className="card" style={{ gridColumn: "span 1" }}>
              <label>
                Special Requests
                <textarea
                  name="specialRequests"
                  value={formData.specialRequests}
                  onChange={handleChange}
                  placeholder="Any special requests or dietary preferences? (Optional)"
                  rows={3}
                />
              </label>
            </div>

            {/* Error Message - Full Width */}
            {errorMsg && (
              <div style={{ gridColumn: "1 / -1" }}>
                <p className="form-error" role="alert">
                  {errorMsg}
                </p>
              </div>
            )}

            {/* Submit Button - Full Width */}
            <div style={{ gridColumn: "1 / -1" }}>
              <button
                type="submit"
                onClick={handleSubmit}
                className="btn btn-dark"
                disabled={state === "booking"}
                style={{ width: "100%", padding: "15px", fontSize: "16px", fontWeight: "700" }}
              >
                {state === "booking" ? "Confirming Booking..." : "Confirm Booking"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
