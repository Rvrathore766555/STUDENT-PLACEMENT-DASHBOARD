import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { User, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";

function AdminProfile() {
  const [adminEmail, setAdminEmail] = useState("");
  const [adminName, setAdminName] = useState("Admin User");
  const [profilePhoto, setProfilePhoto] = useState(
    localStorage.getItem("adminProfilePhoto") || "/placeholder-avatar.jpg"
  );
  const [error, setError] = useState("");
  const [isHovering, setIsHovering] = useState(false);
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

  const hasUploadedPhoto = profilePhoto && profilePhoto !== "/placeholder-avatar.jpg";
  const initial = adminName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-primary-50/30 to-secondary/30 p-4 sm:p-8">
      <Card className="card-hover w-full max-w-2xl border border-primary-200/50 rounded-xl shadow-2xl backdrop-blur-md animate-in fade-in duration-700">
        <CardHeader className="relative bg-gradient-to-r from-primary-800/30 to-accent-600/30 rounded-t-xl py-10">
          <CardTitle className="text-6xl font-bold text-primary-800 flex items-center justify-center gap-4 tracking-tight">
            <User className="h-12 w-12 text-accent-600 animate-pulse" />
            Admin Profile
          </CardTitle>
          <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-accent-500 to-primary-700" />
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-12 p-8 sm:p-10">
          <div
            className="relative group"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            {hasUploadedPhoto ? (
              <img
                src={profilePhoto}
                alt="Profile Photo"
                className="w-40 h-40 sm:w-36 sm:h-36 rounded-full object-cover border-4 border-primary-200 ring-2 ring-accent-500 ring-offset-2 ring-offset-secondary-200 shadow-xl transition-all duration-500 group-hover:scale-110 group-hover:shadow-2xl group-hover:ring-accent-600 animate-in zoom-in"
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/160?text=User";
                }}
              />
            ) : (
              <div
                className="w-40 h-40 sm:w-36 sm:h-36 rounded-full flex items-center justify-center bg-gradient-to-br from-primary-600 to-accent-500 border-4 border-primary-200 ring-2 ring-accent-500 ring-offset-2 ring-offset-secondary-200 shadow-xl transition-all duration-500 group-hover:scale-110 group-hover:shadow-2xl group-hover:ring-accent-600 animate-in zoom-in"
              >
                <span className="text-3xl font-bold text-primary-foreground">{initial}</span>
              </div>
            )}
            <label
              htmlFor="profile-photo-upload"
              className={`absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-black/80 to-primary-800/50 rounded-full transition-opacity duration-500 cursor-pointer ${
                isHovering ? "opacity-100" : "opacity-0"
              }`}
              aria-label="Upload profile photo"
            >
              <Upload className="h-12 w-12 text-primary-foreground" />
              <span className="text-base font-medium text-primary-foreground mt-3">
                {hasUploadedPhoto ? "Update Photo" : "Add Photo"}
              </span>
            </label>
            <input
              id="profile-photo-upload"
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              className="hidden"
              onChange={handleFileChange}
            />
            <div className="absolute -bottom-5 -right-5 w-12 h-12 bg-accent-600 rounded-full flex items-center justify-center shadow-lg ring-1 ring-accent-400">
              <User className="h-7 w-7 text-accent-foreground" />
            </div>
          </div>
          <div className="w-full space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <label className="text-base font-medium text-muted-foreground tracking-wide">Full Name</label>
                <p className="text-3xl font-semibold text-primary-600">{adminName}</p>
              </div>
              <div>
                <label className="text-base font-medium text-muted-foreground tracking-wide">Email Address</label>
                <p className="text-lg text-muted-foreground">{adminEmail}</p>
              </div>
              <div>
                <label className="text-base font-medium text-muted-foreground tracking-wide">Role</label>
                <p className="text-lg text-muted-foreground">Administrator</p>
              </div>
            </div>
            {error && (
              <div className="bg-destructive/20 border-l-4 border-destructive rounded-lg px-5 py-3 flex items-center justify-between transition-all duration-300 animate-in fade-in shadow-sm">
                <p className="text-destructive text-sm font-medium">{error}</p>
                <button
                  className="text-destructive hover:text-destructive-800 focus:ring-2 focus:ring-destructive"
                  onClick={() => setError("")}
                  aria-label="Dismiss error"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-6 border-t border-primary-200/30 p-6 bg-secondary-100/30 rounded-b-xl backdrop-blur-sm">
          <label
            htmlFor="profile-photo-upload"
            className="btn-primary flex-1 text-center rounded-full px-10 py-4 text-base font-semibold hover:scale-110 hover:shadow-xl transition-all duration-300 ease-in-out focus:ring-2 focus:ring-primary-500 backdrop-blur-sm"
            aria-label="Choose profile photo"
          >
            Choose Profile Photo
          </label>
          <Button
            className="btn-primary flex-1 rounded-full px-10 py-4 text-base font-semibold hover:scale-110 hover:shadow-xl transition-all duration-300 ease-in-out focus:ring-2 focus:ring-primary-500 backdrop-blur-sm"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export default AdminProfile;