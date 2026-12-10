import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { name, email, phone, guests, tableType, date, time, specialRequests } = body;

    // Validate inputs
    if (!name || !email || !phone || !date || !time) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Import data layer function
    const { createBookingRecord } = await import("@/lib/data");
    
    // Create booking in Convex
    const bookingId = await createBookingRecord({
      name,
      email,
      phone,
      guests: parseInt(guests),
      tableType,
      date,
      time,
      specialRequests: specialRequests || "",
    });

    return NextResponse.json({ 
      success: true,
      bookingId,
      message: "Booking confirmed! We'll contact you soon." 
    }, { status: 200 });
  } catch (err) {
    console.error("Booking error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create booking" },
      { status: 500 }
    );
  }
}
