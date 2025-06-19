
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { User, Upload, LogOut } from "lucide-react";

function AdminProfile({ setIsLoggedIn }) {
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
        } else {
          console.log("No email in token");
          setAdminEmail("Not available");
        }
      } catch (err) {
        console.error("Error decoding token:", err);
        setAdminEmail("Not available");
      }
    } else {
      console.log("No adminToken found, staying on profile page");
      setAdminEmail("Not available");
    }
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      setError("Please select a valid image file (PNG, JPG, or JPEG)");
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setError("File size exceeds 5MB limit");
      return;
    }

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

  const getInitial = () => {
    return adminName ? adminName.charAt(0).toUpperCase() : "A";
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminProfilePhoto");
    setIsLoggedIn(false);
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <User className="h-7 w-7 text-blue-600" />
            <h1 className="text-xl font-semibold text-gray-900">Admin Profile</h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors duration-200 text-sm font-medium"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
              <div className="flex flex-col items-center text-center">
                <div className="relative mb-4">
                  {profilePhoto ? (
                    <img
                      src={profilePhoto}
                      alt="Profile"
                      className="w-24 h-24 rounded-full object-cover border-2 border-blue-100"
                      onError={(e) => {
                        e.target.src = "https://via.placeholder.com/96?text=User";
                      }}
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 text-3xl font-semibold border-2 border-blue-100">
                      {getInitial()}
                    </div>
                  )}
                  <label
                    htmlFor="profile-photo-upload"
                    className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white cursor-pointer hover:bg-blue-700 transition-colors duration-200"
                  >
                    <Upload className="h-4 w-4" />
                    <input
                      id="profile-photo-upload"
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
                <h2 className="text-lg font-semibold text-gray-900">{adminName}</h2>
                <p className="text-gray-500 text-sm mt-1">{adminEmail}</p>
                {error && (
                  <p className="text-red-500 text-sm mt-2 font-medium">{error}</p>
                )}
                <div className="mt-6 w-full flex justify-center">
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="w-full max-w-xs bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors duration-200"
                  >
                    Back to Dashboard
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Account Info Card */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h3>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Full Name</label>
                  <p className="mt-1 text-gray-900 text-sm">{adminName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Email Address</label>
                  <p className="mt-1 text-gray-900 text-sm">{adminEmail}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Role</label>
                  <p className="mt-1 text-gray-900 text-sm">Administrator</p>
                </div>
              </div>
            </div>

            {/* Settings Card */}
            {/* <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Settings</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button className="w-full text-center bg-blue-50 text-blue-600 px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-100 transition-colors duration-200">
                  Change Password
                </button>
                <button className="w-full text-center bg-blue-50 text-blue-600 px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-100 transition-colors duration-200">
                  Update Notification Preferences
                </button>
                <button className="w-full text-center bg-blue-50 text-blue-600 px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-100 transition-colors duration-200">
                  Manage Two-Factor Authentication
                </button>
              </div>
            </div> */}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white shadow-sm py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-500 text-sm">
          © {new Date().getFullYear()} Admin Dashboard. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default AdminProfile;
