import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";

function AdminProfile() {
  const [adminEmail, setAdminEmail] = useState("");
  const [adminName, setAdminName] = useState("Admin User");
  const [profilePhoto, setProfilePhoto] = useState(
    localStorage.getItem("adminProfilePhoto") || null
  );
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.email) {
          setAdminEmail(decoded.email);
        }
      } catch (err) {
        console.error("Error decoding token:", err);
        navigate("/login");
      }
    } else {
      navigate("/login");
    }
  }, [navigate]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const validTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      setError("Please select a valid image file (PNG, JPG, or JPEG)");
      return;
    }

    // Validate file size (5MB limit)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      setError("File size exceeds 5MB limit");
      return;
    }

    // Read file as base64
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result;
      setProfilePhoto(base64String);
      localStorage.setItem("adminProfilePhoto", base64String);
      setError("");
    };
    reader.onerror = () => {
      setError("Error reading the file");
    };
    reader.readAsDataURL(file);
  };

  // Get the first letter of the admin name for the fallback avatar
  const getInitial = () => {
    return adminName ? adminName.charAt(0).toUpperCase() : "A";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 p-4 sm:p-6">
      <Card className="w-full max-w-lg border border-gray-200 rounded-2xl shadow-lg backdrop-blur-sm bg-white/80 transition-all duration-300 hover:shadow-xl">
        <CardHeader className="text-center pt-8">
          <CardTitle className="text-3xl font-bold text-gray-800 flex items-center justify-center gap-3">
            <User className="h-6 w-6 text-indigo-500 animate-pulse" />
            Admin Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-8 px-6 pb-8">
          <div className="relative">
            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt="Profile Photo"
                className="w-28 h-28 rounded-full object-cover border-4 border-indigo-100 shadow-md"
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/112?text=User";
                }}
              />
            ) : (
              <div className="w-28 h-28 rounded-full bg-indigo-500 flex items-center justify-center text-white text-4xl font-bold border-4 border-indigo-100 shadow-md">
                {getInitial()}
              </div>
            )}
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center shadow-sm">
              <User className="h-5 w-5 text-white" />
            </div>
          </div>
          <div className="text-center space-y-1">
            <h3 className="text-2xl font-semibold text-gray-900">{adminName}</h3>
            <p className="text-gray-500 text-base">{adminEmail}</p>
          </div>
          <div className="flex flex-col items-center gap-6 w-full">
            <label
              htmlFor="profile-photo-upload"
              className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-transform duration-300 ease-in-out cursor-pointer hover:scale-105"
            >
              Choose Profile Photo
              <input
                id="profile-photo-upload"
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
            {error && (
              <p className="text-red-500 text-sm font-medium">{error}</p>
            )}
            <Button
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-transform duration-300 ease-in-out hover:scale-105"
              onClick={() => navigate("/dashboard")}
            >
              Back to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default AdminProfile;