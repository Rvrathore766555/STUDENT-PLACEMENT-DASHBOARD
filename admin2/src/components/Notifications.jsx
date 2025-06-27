
"use client";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, CheckCircle, FileText, UserPlus, BarChartIcon, Clock, Zap } from "lucide-react";
import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

const notificationTypes = {
  internship_ending: {
    icon: <Clock className="h-5 w-5 text-[#2dd4bf]" />,
    category: "Internship",
    color: "bg-teal-100 text-teal-800",
  },
  student_onboarded: {
    icon: <UserPlus className="h-5 w-5 text-[#38bdf8]" />,
    category: "Internship",
    color: "bg-blue-100 text-blue-800",
  },
  performance_submitted: {
    icon: <BarChartIcon className="h-5 w-5 text-[#4ade80]" />,
    category: "Internship",
    color: "bg-green-100 text-green-800",
  },
  internship_completed: {
    icon: <CheckCircle className="h-5 w-5 text-[#10b981]" />,
    category: "Internship",
    color: "bg-emerald-100 text-emerald-800",
  },
  final_record_updated: {
    icon: <FileText className="h-5 w-5 text-[#f59e0b]" />,
    category: "Placement",
    color: "bg-amber-100 text-amber-800",
  },
  deadline_missed: {
    icon: <Clock className="h-5 w-5 text-[#ef4444]" />,
    category: "Internship",
    color: "bg-red-100 text-red-800",
  },
};

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Fetch notifications from API
  const fetchNotifications = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_BASE_URL}/notifications`, {
        headers: { "Content-Type": "application/json" },
      });
      if (response.status !== 200) {
        throw new Error(
          `Error: ${response.status} - ${
            response.data.message || "Failed to fetch notifications"
          }`
        );
      }
      setNotifications(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Fetch notifications error:", err.message);
      setError(err.message);
      setNotifications([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Placeholder for notification click handler (e.g., navigate to relevant page)
  const handleNotificationClick = (notification) => {
    switch (notification.type) {
      case "internship_ending":
      case "student_onboarded":
      case "performance_submitted":
      case "internship_completed":
        navigate("/student-details");
        break;
      case "final_record_updated":
        navigate("/final-record");
        break;
      case "deadline_missed":
        navigate("/performance");
        break;
      default:
        break;
    }
  };

  return (
    <div className="p-8 bg-transparent max-w-7.5xl mx-auto">
      <Card className="border-0 shadow-xl bg-white/90 backdrop-blur-md relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-blue-100 opacity-30 animate-in fade-in duration-1000" />
        <CardHeader className="relative pb-4">
          <div className="flex items-center gap-4 mb-3">
            <div className="p-3 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-xl shadow-md">
              <Bell className="h-6 w-6 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-slate-900">
              Notifications
            </CardTitle>
          </div>
          <p className="text-slate-600 text-sm font-medium">
            Stay updated with the latest activities and alerts
          </p>
        </CardHeader>
        <CardContent className="relative">
          {isLoading ? (
            <div className="text-center text-slate-600 font-medium animate-pulse">
              Loading notifications...
            </div>
          ) : error ? (
            <div className="text-center text-red-600 font-medium">
              Error: {error}
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center text-slate-600 font-medium">
              No notifications available
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notification, index) => {
                const { icon, category, color } =
                  notificationTypes[notification.type] || {
                    icon: <Zap className="h-5 w-5 text-gray-500" />,
                    category: "General",
                    color: "bg-gray-100 text-gray-800",
                  };
                return (
                  <div
                    key={index}
                    className="group relative flex items-start gap-4 p-4 bg-white/80 border border-indigo-100/50 rounded-xl hover:bg-indigo-50/50 hover:shadow-md transition-all duration-300 ease-out cursor-pointer"
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className="p-2 rounded-lg bg-gradient-to-r from-indigo-100 to-blue-100">
                      {icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-base font-semibold text-slate-800">
                          {notification.title}
                        </h4>
                        <Badge className={`text-xs ${color}`}>
                          {category}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">
                        {notification.description}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {notification.timestamp}
                      </p>
                    </div>
                    <div className="absolute -top-10 left-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-white rounded-lg p-2 text-xs text-slate-700 shadow-xl border border-gray-100">
                      Click to view details
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default Notifications;
