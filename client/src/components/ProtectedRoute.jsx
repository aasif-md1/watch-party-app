import React from "react";
import { Navigate, Outlet, useParams } from "react-router-dom";
import { readRoomSession } from "../roomSession";
import { useAuth } from "../hooks/useAuth";

const ProtectedRoute = () => {
  const { roomId } = useParams();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          height: "100vh",
          width: "100vw",
          background: "#0a0a14",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: "16px",
        }}
      >
        <div
          style={{
            width: "36px",
            height: "36px",
            border: "3px solid rgba(255, 16, 40, 0.15)",
            borderTop: "3px solid #FF1028",
            borderRadius: "50%",
            animation: "protectedSpin 0.8s linear infinite",
          }}
        />
        <span
          style={{
            color: "rgba(255,255,255,0.4)",
            fontSize: "0.85rem",
            letterSpacing: "1px",
          }}
        >
          Checking room session…
        </span>
        <style>{`
          @keyframes protectedSpin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  const session = readRoomSession(roomId, user?.uid);
  if (!session) {
    return <Navigate to={roomId ? '/room?action=join&id=' + encodeURIComponent(roomId) : "/"} replace />;
  }

  return <Outlet key={roomId} context={session} />;
};

export default ProtectedRoute;
