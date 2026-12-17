import { mockBookings } from "../data/mock";

// Bookings — 19 Figma frames: step flow plus modal/variant states.
export default function BookingsFlow() {
  return (
    <main>
      <h1>Bookings</h1>
      <p>Placeholder — screens are built from the Figma frames after sign-in.</p>
      <ul>
        {mockBookings.map((b) => (
          <li key={b.id}>
            {b.title} — {b.status}
          </li>
        ))}
      </ul>
    </main>
  );
}
