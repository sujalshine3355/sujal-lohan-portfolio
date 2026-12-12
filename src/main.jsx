import {StrictMode} from "react";
import {createRoot, hydrateRoot} from "react-dom/client";
import {BrowserRouter} from "react-router-dom";
import "@fontsource-variable/fraunces/standard.css";
import "@fontsource-variable/fraunces/standard-italic.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./styles/main.scss";
import App from "./App.jsx";

const container = document.getElementById("root");
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Pages are rendered at build time in the default state (dark theme,
// animation on, no query string). Hydrate when the visitor's state matches;
// otherwise render fresh, which swaps the same content in place.
const stored = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const matchesBuild =
  container.hasChildNodes() &&
  container.dataset.route === location.pathname.replace(/\/+$/, "") + (location.pathname === "/" ? "/" : "") &&
  !location.search &&
  document.documentElement.dataset.theme !== "light" &&
  (stored("sl-paused") ?? String(matchMedia("(prefers-reduced-motion: reduce)").matches)) === "false";

if (matchesBuild) hydrateRoot(container, app);
else createRoot(container).render(app);
