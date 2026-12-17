// Mock data so every designed state can be reviewed without a backend.
// Replace field names/labels with the exact Figma copy during inspection.

export type BookingStatus = "upcoming" | "completed" | "cancelled" | "pending";

export interface Booking {
  id: string;
  title: string;
  client: string;
  date: string;
  time: string;
  status: BookingStatus;
  amount: number;
}

export const mockBookings: Booking[] = [
  { id: "b1", title: "Sample booking", client: "Sample client", date: "2026-12-20", time: "10:00", status: "upcoming", amount: 0 },
];

export const mockCreator = {
  name: "",
  email: "",
  category: "",
};
