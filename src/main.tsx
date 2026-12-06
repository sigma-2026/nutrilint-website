import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { HomePage } from "./App.tsx";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <React.StrictMode>
      <HomePage />
    </React.StrictMode>
  );
}
