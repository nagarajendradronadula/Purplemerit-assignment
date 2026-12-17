// Mock data so every designed state can be reviewed without a backend.
// Persona and copy follow the Figma inventory (Aanya Kapoor, Oct 2026).

export interface BookingRequest {
  id: string;
  name: string;
  handle: string;
  fanSince: string;
  type: "Video Call" | "Voice Call";
  duration: string;
  dateLabel: string;
  timeLabel: string;
  price: number;
  respondIn: string;
  message: string;
  firstTime: boolean;
}

export interface UpcomingCall {
  id: string;
  name: string;
  dateLabel: string;
  dayNum: string;
  timeLabel: string;
  type: "Video Call" | "Voice Call";
  duration: string;
  price: number;
  handle: string;
  fanSince: string;
  message: string;
}

export const initialRequests: BookingRequest[] = [
  {
    id: "priya",
    name: "Priya Sharma",
    handle: "@priya.wellness",
    fanSince: "Fan since Aug 2026",
    type: "Video Call",
    duration: "30 min",
    dateLabel: "Thu, 8 Oct",
    timeLabel: "4:00–4:30 PM IST",
    price: 1500,
    respondIn: "Respond in 22h",
    message:
      "Hi Aanya! I have been following your wellness journey for months and would love to ask how you built a consistent morning routine. Looking forward to it!",
    firstTime: true,
  },
  {
    id: "rohan",
    name: "Rohan Mehta",
    handle: "@rohan.creates",
    fanSince: "Fan since Jun 2026",
    type: "Video Call",
    duration: "30 min",
    dateLabel: "Fri, 9 Oct",
    timeLabel: "6:00–6:30 PM IST",
    price: 1500,
    respondIn: "Respond in 1d 4h",
    message:
      "Hey Aanya, I am starting my own channel and would love your advice on growing an audience without burning out.",
    firstTime: true,
  },
];

export const initialUpcoming: UpcomingCall[] = [
  {
    id: "kabir",
    name: "Kabir Singh",
    dateLabel: "TODAY · 5 Oct",
    dayNum: "5",
    timeLabel: "4:00 PM",
    type: "Video Call",
    duration: "30 min",
    price: 1500,
    handle: "@kabir.singh",
    fanSince: "Fan since Jan 2026",
    message: "Excited for our call today — I have a few questions about brand collaborations.",
  },
  {
    id: "ananya",
    name: "Ananya Rao",
    dateLabel: "Wed · 7 Oct",
    dayNum: "7",
    timeLabel: "6:00 PM",
    type: "Voice Call",
    duration: "30 min",
    price: 999,
    handle: "@ananya.rao",
    fanSince: "Fan since Mar 2026",
    message: "Would love to talk about starting a podcast as a creator.",
  },
  {
    id: "meera",
    name: "Meera Iyer",
    dateLabel: "Sat · 10 Oct",
    dayNum: "10",
    timeLabel: "11:00 AM",
    type: "Video Call",
    duration: "30 min",
    price: 1500,
    handle: "@meera.iyer",
    fanSince: "Fan since Nov 2025",
    message: "Hi! Hoping to get feedback on my content calendar for the festive season.",
  },
];

export const demoRules = {
  existingEmail: "aanya@example.com",
  otp: "482916",
  wrongPassword: "wrongpass",
  takenUsernames: ["creator", "admin", "aanya.kapoor2"],
};
