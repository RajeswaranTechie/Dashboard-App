import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app/App";
import { BusyProvider } from "./shared/ui/busy/BusyContext";

import "./index.css";

// Fonts
import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BusyProvider>
      <App />
    </BusyProvider>
  </React.StrictMode>,
);
