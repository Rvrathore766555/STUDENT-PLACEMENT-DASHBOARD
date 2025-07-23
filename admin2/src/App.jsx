// App.jsx
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes";
import { useState, useEffect } from "react";
import axios from "axios";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      const refreshToken = localStorage.getItem("refreshToken");

      if (token) {
        try {
          const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/roles/me`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (response.status === 200) {
            setIsLoggedIn(true);
          }
        } catch (error) {
          if (error.response?.status === 401 && refreshToken) {
            try {
              const refreshResponse = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/roles/refresh-token`, {
                refreshToken,
              }, {
                headers: { Authorization: `Bearer ${token}` },
              });
              const newToken = refreshResponse.data.token;
              localStorage.setItem("token", newToken);
              setIsLoggedIn(true);
            } catch (refreshError) {
              console.error("Refresh token failed:", refreshError.message);
              localStorage.removeItem("token");
              localStorage.removeItem("refreshToken");
              localStorage.removeItem("user");
              setIsLoggedIn(false);
            }
          } else {
            console.error("Token validation failed:", error.message);
            localStorage.removeItem("token");
            localStorage.removeItem("refreshToken");
            localStorage.removeItem("user");
            setIsLoggedIn(false);
          }
        }
      } else {
        setIsLoggedIn(false);
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <BrowserRouter>
      <div className="App">
        <AppRoutes isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />
      </div>
    </BrowserRouter>
  );
}

export default App;