import { useEffect, useState } from "react";
import AuthFlow from "./pages/AuthFlow";
import BookingsFlow from "./pages/BookingsFlow";

// Hash routing keeps the deployed demo link simple (no server rewrites needed).
// Routes: #/ landing · #/auth sign-in flow · #/bookings app shell
//         #/bookings/intro first-time intro · #/bookings/availability
function useHashRoute() {
  const [route, setRoute] = useState(() => window.location.hash || "#/");
  useEffect(() => {
    const onChange = () => {
      setRoute(window.location.hash || "#/");
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

export default function App() {
  const route = useHashRoute();
  if (route.startsWith("#/bookings")) return <BookingsFlow route={route} />;
  return <AuthFlow route={route} />;
}
