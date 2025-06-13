import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes";
import { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

import axios from "axios";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showSessionWarning, setShowSessionWarning] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(60);
  let sessionTimer = null;
  let warningTimer = null;

  const checkTokenExpiry = () => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const currentTime = Math.floor(Date.now() / 1000);
        if (decoded.exp < currentTime) {
          handleLogout();
          return true;
        }
        return false;
      } catch (err) {
        console.error("Error decoding token:", err);
        handleLogout();
        return true;
      }
    }
    return false;
  };

  const startSessionTimer = () => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const currentTime = Math.floor(Date.now() / 1000);
        const timeUntilExpiry = (decoded.exp - currentTime) * 1000;
        const timeUntilWarning = timeUntilExpiry - 60000;

        if (timeUntilWarning > 0) {
          sessionTimer = setTimeout(() => {
            setShowSessionWarning(true);
            let remaining = 60;
            setTimeRemaining(remaining);
            warningTimer = setInterval(() => {
              remaining -= 1;
              setTimeRemaining(remaining);
              if (remaining <= 0) {
                handleLogout();
              }
            }, 1000);
          }, timeUntilWarning);
        } else if (timeUntilExpiry > 0) {
          sessionTimer = setTimeout(() => {
            handleLogout();
          }, timeUntilExpiry);
        }
      } catch (err) {
        console.error("Error starting session timer:", err);
        handleLogout();
      }
    }
  };

  const refreshSession = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      const response = await axios.post(
        "http://localhost:5000/api/admin/refresh-token",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const newToken = response.data.token;
      localStorage.setItem("adminToken", newToken);
      clearInterval(warningTimer);
      setShowSessionWarning(false);
      setTimeRemaining(60);
      startSessionTimer();
    } catch (err) {
      console.error("Error refreshing session:", err);
      handleLogout();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    setIsLoggedIn(false);
    setShowSessionWarning(false);
    setTimeRemaining(60);
    clearTimeout(sessionTimer);
    clearInterval(warningTimer);
    window.location.href = "/login";
  };

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (token && !checkTokenExpiry()) {
      setIsLoggedIn(true);
      startSessionTimer();
    }
  }, []);

  return (
    <BrowserRouter>
      <div className="App">
        <AppRoutes
          isLoggedIn={isLoggedIn}
          setIsLoggedIn={setIsLoggedIn}
          checkTokenExpiry={checkTokenExpiry}
          startSessionTimer={startSessionTimer}
          handleLogout={handleLogout}
        />

        {showSessionWarning && (
          <div style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            backgroundColor: "white",
            padding: "20px",
            border: "1px solid black",
            boxShadow: "0 0 10px rgba(0,0,0,0.3)",
            zIndex: 1000,
          }}>
            <p>Your session will expire in {timeRemaining} seconds. Do you want to continue?</p>
            <button onClick={refreshSession} style={{ marginRight: "10px" }}>
              Continue
            </button>
            <button onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </BrowserRouter>
  );
}

export default App;