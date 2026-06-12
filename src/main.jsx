import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import TBAManager from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <TBAManager />
  </StrictMode>
);
