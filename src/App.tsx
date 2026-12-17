import { useEffect, useState } from "react";
import AuthFlow from "./pages/AuthFlow";
import BookingsFlow from "./pages/BookingsFlow";

// Hash routing keeps the deployed demo link simple (no server rewrites needed).
function useHashRoute() {
  const [route, setRoute] = useState(() => window.location.hash || "#/auth");
  useEffect(() => {
    const onChange = () => setRoute(window.location.hash || "#/auth");
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

export default function App() {
  const route = useHashRoute();
  return route.startsWith("#/bookings") ? <BookingsFlow /> : <AuthFlow />;
}
