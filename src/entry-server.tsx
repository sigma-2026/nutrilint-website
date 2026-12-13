import React from "react";
import { renderToString } from "react-dom/server";
import { HomePage } from "./App.tsx";

export function render(): string {
  return renderToString(
    <React.StrictMode>
      <HomePage />
    </React.StrictMode>
  );
}
