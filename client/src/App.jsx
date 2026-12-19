import React, { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Home from "./pages/Home";
import RoomSetup from "./pages/RoomSetup";
import ProtectedRoute from "./components/ProtectedRoute";

const About = lazy(() => import("./pages/About"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const Contact = lazy(() => import("./pages/Contact"));
const StreamRoom = lazy(() => import("./pages/StreamRoom"));
const ScreenShareRoom = lazy(() => import("./pages/ScreenShareRoom"));

function App() {
  return (
    <HelmetProvider>
      <Suspense fallback={<div role="status" style={{ display: "grid", placeItems: "center", minHeight: "100dvh" }}>Loading…</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/room" element={<RoomSetup />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/stream/:roomId" element={<StreamRoom />} />
            <Route path="/screen/:roomId" element={<ScreenShareRoom />} />
          </Route>
        </Routes>
      </Suspense>
    </HelmetProvider>
  );
}

export default App;
