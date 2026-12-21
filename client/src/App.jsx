import React, { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Home from "./pages/Home";
import PageHead from "./components/PageHead";
import ProtectedRoute from "./components/ProtectedRoute";

const RoomSetup = lazy(() => import("./pages/RoomSetup"));
const Guide = lazy(() => import("./pages/Guide"));
const Planner = lazy(() => import("./pages/Planner"));
const About = lazy(() => import("./pages/About"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const Contact = lazy(() => import("./pages/Contact"));
const StreamRoom = lazy(() => import("./pages/StreamRoom"));
const ScreenShareRoom = lazy(() => import("./pages/ScreenShareRoom"));

function App({ helmetContext }) {
  return (
    <HelmetProvider context={helmetContext}>
      <PageHead />
      <Suspense fallback={<div role="status" style={{ display: "grid", placeItems: "center", minHeight: "100dvh" }}>Loading…</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/watch-party-planner" element={<Planner />} />
          <Route path="/youtube-watch-party" element={<Guide />} />
          <Route path="/screen-share-with-audio" element={<Guide />} />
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
