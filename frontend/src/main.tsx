import { StrictMode } from "react";
import "./i18n";
import { createRoot } from "react-dom/client";
import * as Sentry from "@sentry/react";
import "./index.css";
import App from "./App";
import { ToastProvider } from "@context/ToastContext";
import { LiveRegionProvider } from "@context/LiveRegionContext";
import { WalletProvider } from "@context/WalletContext";
import { ThemeProvider } from "@hooks/useTheme";

if (import.meta.env.PROD && import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.VITE_APP_ENV || "production",
    release: import.meta.env.VITE_APP_VERSION || undefined,
    integrations: [
      Sentry.browserTracingIntegration(),
    ],
    tracesSampleRate: 0.1,
  });
}

const storedTheme = localStorage.getItem('navin-theme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
if (storedTheme === 'dark' || (!storedTheme && prefersDark)) {
  document.documentElement.classList.add('dark');
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LiveRegionProvider>
      <ToastProvider>
        <WalletProvider>
          <ThemeProvider>
            <App />
          </ThemeProvider>
        </WalletProvider>
      </ToastProvider>
    </LiveRegionProvider>
  </StrictMode>,
);
