import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { ClerkProvider } from "@clerk/clerk-react";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Import your Publishable Key
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const queryClient = new QueryClient();

function MissingClerkKeyScreen() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        textAlign: "center",
      }}
    >
      <h1 style={{ fontSize: 18, marginBottom: 12 }}>
        Clerk Publishable Key missing. Add VITE_CLERK_PUBLISHABLE_KEY in
        frontend/.env
      </h1>
      <p style={{ maxWidth: 640, opacity: 0.8, lineHeight: 1.5 }}>
        The app won’t initialize Clerk until you provide a valid publishable
        key.
      </p>
      <pre
        style={{
          marginTop: 16,
          padding: 12,
          background: "rgba(0,0,0,0.04)",
          borderRadius: 8,
          overflowX: "auto",
        }}
      >
        {String(PUBLISHABLE_KEY ?? "")}
      </pre>
    </div>
  );
}

const keyIsDummy =
  !PUBLISHABLE_KEY ||
  String(PUBLISHABLE_KEY).trim() === "" ||
  String(PUBLISHABLE_KEY).toLowerCase().startsWith("dummy");

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        {keyIsDummy ? (
          <MissingClerkKeyScreen />
        ) : (
          <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
            <App />
          </ClerkProvider>
        )}
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>
);

