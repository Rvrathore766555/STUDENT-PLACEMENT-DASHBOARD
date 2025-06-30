import { useState, useMemo, useCallback } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Bell,
  CheckCircle,
  Info,
  AlertCircle,
  X,
  Trash2,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import PropTypes from "prop-types";

const API_BASE_URL = "http://localhost:5000/api";
const MAX_RETRIES = 2;
const RETRY_DELAY = 1000; // ms

const NotificationPopover = ({ notifications, setNotifications, hasUpcomingCompletion }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("all");
  const [error, setError] = useState(null);

  // Memoized computed values
  const unreadCount = useMemo(
    () => notifications.filter((notif) => !notif.isRead).length,
    [notifications]
  );

  const filteredNotifications = useMemo(
    () =>
      activeTab === "all"
        ? notifications
        : notifications.filter((notif) => notif.category === activeTab),
    [notifications, activeTab]
  );

  // Retryable API call wrapper
  const withRetry = useCallback(async (operation, retries = MAX_RETRIES) => {
    try {
      return await operation();
    } catch (err) {
      if (retries > 0 && (err.code === "ERR_NETWORK" || err.response?.status >= 500)) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
        return withRetry(operation, retries - 1);
      }
      throw err;
    }
  }, []);

  const handleMarkAsRead = useCallback(
    async (id) => {
      try {
        await withRetry(() =>
          axios.patch(
            `${API_BASE_URL}/notifications/${id}`,
            { isRead: true },
            { headers: { "Content-Type": "application/json" } }
          )
        );
        setNotifications((prev) =>
          prev.map((notif) =>
            notif.id === id ? { ...notif, isRead: true } : notif
          )
        );
        setError(null);
      } catch (err) {
        console.error("Mark as read error:", err.message);
        setError(
          err.response?.data?.message ||
            "Failed to mark notification as read. Please try again."
        );
      }
    },
    [setNotifications, withRetry]
  );

  const handleMarkAllAsRead = useCallback(async () => {
    if (!notifications || notifications.length === 0) {
      setError("No notifications to mark as read.");
      return;
    }

    try {
      await withRetry(() =>
        axios.patch(
          `${API_BASE_URL}/notifications/mark-all-read`,
          {},
          { headers: { "Content-Type": "application/json" } }
        )
      );
      setNotifications((prev) =>
        prev.map((notif) => ({ ...notif, isRead: true }))
      );
      setError(null);
    } catch (err) {
      console.error("Mark all as read error:", err.message);
      setError(
        err.response?.data?.message ||
          "Failed to mark all notifications as read. Updating locally."
      );
      // Fallback: Update local state to mark all as read
      setNotifications((prev) =>
        prev.map((notif) => ({ ...notif, isRead: true }))
      );
    }
  }, [notifications, setNotifications, withRetry]);

  const handleClearAll = useCallback(async () => {
    if (!notifications || notifications.length === 0) {
      setError("No notifications to clear.");
      return;
    }

    try {
      await withRetry(() =>
        axios.delete(`${API_BASE_URL}/notifications`, {
          headers: { "Content-Type": "application/json" },
        })
      );
      setNotifications([]);
      setError(null);
    } catch (err) {
      console.error("Clear all notifications error:", err.message);
      setError(
        err.response?.data?.message ||
          "Failed to clear notifications. Clearing locally."
      );
      // Fallback: Clear notifications locally
      setNotifications([]);
    }
  }, [notifications, setNotifications, withRetry]);

  const handleNotificationClick = useCallback(
    (path) => {
      if (path) {
        navigate(path);
      }
    },
    [navigate]
  );

  const getIconByType = useCallback((type) => {
    const icons = {
      success: <CheckCircle className="h-5 w-5 text-green-500" />,
      info: <Info className="h-5 w-5 text-blue-500" />,
      warning: <AlertCircle className="h-5 w-5 text-yellow-500" />,
    };
    return icons[type] || <Info className="h-5 w-5 text-blue-500" />;
  }, []);

  const getPriorityBadge = useCallback((priority) => {
    const badges = {
      high: <Badge className="bg-red-100 text-red-600 text-xs">High</Badge>,
      medium: (
        <Badge className="bg-yellow-100 text-yellow-600 text-xs">Medium</Badge>
      ),
      low: <Badge className="bg-blue-100 text-blue-600 text-xs">Low</Badge>,
    };
    return badges[priority] || null;
  }, []);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative hover:bg-indigo-100 hover:scale-110 transition-all duration-300 ease-out rounded-full group"
          aria-label={`Notifications (${unreadCount} unread)`}
        >
          <Bell className="h-6 w-6 text-[#38bdf8] animate-pulse" />
          {(unreadCount > 0 || hasUpcomingCompletion) && (
            <Badge
              className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-semibold rounded-full px-1.5 py-0.5"
              aria-hidden="true"
            >
              {unreadCount > 0 ? unreadCount : ""}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[28rem] bg-white/95 backdrop-blur-lg border border-indigo-200/50 shadow-2xl rounded-xl p-4 mr-4 max-h-[80vh] overflow-hidden"
        align="end"
        sideOffset={8}
      >
        <style jsx>{`
          .notification-popover-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          .notification-popover-scrollbar::-webkit-scrollbar-track {
            background: #f1f5f9;
            border-radius: 3px;
          }
          .notification-popover-scrollbar::-webkit-scrollbar-thumb {
            background: #a5b4fc;
            border-radius: 3px;
          }
          .notification-popover-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #818cf8;
          }
        `}</style>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-[#38bdf8]" />
              <h4 className="text-lg font-semibold text-slate-800">
                Notifications
              </h4>
            </div>
            {notifications.length > 0 && (
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-slate-600 hover:text-green-600 hover:bg-green-50 rounded-full"
                  onClick={handleMarkAllAsRead}
                  aria-label="Mark all notifications as read"
                >
                  <Check className="h-4 w-4" />
                  <span className="ml-1 text-sm">Mark All Read</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-full"
                  onClick={handleClearAll}
                  aria-label="Clear all notifications"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="ml-1 text-sm">Clear All</span>
                </Button>
              </div>
            )}
          </div>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid grid-cols-4 gap-2 bg-indigo-50/50 rounded-lg p-1">
              <TabsTrigger
                value="all"
                className="text-sm font-medium rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm"
                aria-label="Show all notifications"
              >
                All
              </TabsTrigger>
              <TabsTrigger
                value="internship"
                className="text-sm font-medium rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm"
                aria-label="Show internship notifications"
              >
                Internship
              </TabsTrigger>
              <TabsTrigger
                value="placement"
                className="text-sm font-medium rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm"
                aria-label="Show placement notifications"
              >
                Placement
              </TabsTrigger>
              <TabsTrigger
                value="system"
                className="text-sm font-medium rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm"
                aria-label="Show system notifications"
              >
                System
              </TabsTrigger>
            </TabsList>
            <TabsContent value={activeTab} className="mt-4">
              <div aria-live="polite" aria-atomic="true">
                {error && (
                  <div className="text-center py-6 text-red-600 font-medium">
                    {error}
                  </div>
                )}
                {!error && filteredNotifications.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-sm text-slate-500 font-medium">
                      No {activeTab === "all" ? "" : activeTab} notifications
                      available
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3 max-h-64 overflow-y-auto notification-popover-scrollbar">
                    <AnimatePresence>
                      {filteredNotifications.map((notification) => (
                        <motion.li
                          key={notification.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                          className={cn(
                            "relative flex items-start gap-3 p-3 rounded-lg transition-all duration-200",
                            notification.isRead
                              ? "bg-gray-50/50"
                              : "bg-indigo-50/50 hover:bg-indigo-100/70 cursor-pointer"
                          )}
                          role="article"
                          aria-label={`Notification: ${notification.title}`}
                          onClick={() =>
                            handleNotificationClick(notification.action?.path)
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleNotificationClick(notification.action?.path);
                            }
                          }}
                          tabIndex={0}
                        >
                          <div className="flex-shrink-0 pt-1">
                            {getIconByType(notification.type)}
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-start">
                              <div className="flex items-center gap-2">
                                <p
                                  className={cn(
                                    "text-sm font-medium",
                                    notification.isRead
                                      ? "text-slate-600"
                                      : "text-slate-800"
                                  )}
                                >
                                  {notification.title}
                                </p>
                                {getPriorityBadge(notification.priority)}
                              </div>
                              {!notification.isRead && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-5 w-5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-200/50 rounded-full"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMarkAsRead(notification.id);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      e.stopPropagation();
                                      handleMarkAsRead(notification.id);
                                    }
                                  }}
                                  aria-label={`Mark ${notification.title} as read`}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              {notification.description || "No description available"}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <p className="text-xs text-slate-400">
                                {notification.time || "Unknown time"}
                              </p>
                              {notification.action && (
                                <Button
                                  variant="link"
                                  size="sm"
                                  className="text-xs text-[#38bdf8] hover:text-[#2dd4bf] p-0"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleNotificationClick(
                                      notification.action.path
                                    );
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      e.stopPropagation();
                                      handleNotificationClick(
                                        notification.action.path
                                      );
                                    }
                                  }}
                                  aria-label={notification.action.label}
                                >
                                  {notification.action.label}
                                </Button>
                              )}
                            </div>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </PopoverContent>
    </Popover>
  );
};

NotificationPopover.propTypes = {
  notifications: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      description: PropTypes.string,
      time: PropTypes.string,
      type: PropTypes.oneOf(["success", "info", "warning"]),
      category: PropTypes.oneOf(["internship", "placement", "system"]),
      priority: PropTypes.oneOf(["high", "medium", "low"]),
      isRead: PropTypes.bool.isRequired,
      action: PropTypes.shape({
        label: PropTypes.string,
        path: PropTypes.string,
      }),
    })
  ).isRequired,
  setNotifications: PropTypes.func.isRequired,
  hasUpcomingCompletion: PropTypes.bool.isRequired,
};

export default NotificationPopover;