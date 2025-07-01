import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Bell,
  CheckCircle,
  Info,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const NotificationPopover = ({ notifications, setNotifications, hasUpcomingCompletion }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("all");
  const [error, setError] = useState(null);

  const handleNotificationClick = (path) => {
    if (path) {
      navigate(path);
    }
  };

  const unreadCount = notifications.filter((notif) => !notif.isRead).length;

  const getIconByType = (type) => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "info":
        return <Info className="h-5 w-5 text-blue-500" />;
      case "warning":
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "high":
        return (
          <Badge className="bg-red-100 text-red-600 text-xs">High</Badge>
        );
      case "medium":
        return (
          <Badge className="bg-yellow-100 text-yellow-600 text-xs">
            Medium
          </Badge>
        );
      case "low":
        return (
          <Badge className="bg-blue-100 text-blue-600 text-xs">Low</Badge>
        );
      default:
        return null;
    }
  };

  const filteredNotifications =
    activeTab === "all"
      ? notifications
      : notifications.filter((notif) => notif.category === activeTab);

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
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#38bdf8]" />
            <h4 className="text-lg font-semibold text-slate-800">
              Notifications
            </h4>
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
                {error ? (
                  <div className="text-center py-6 text-red-600 font-medium">
                    Error: {error}
                  </div>
                ) : filteredNotifications.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-sm text-slate-500 font-medium">
                      No {activeTab === "all" ? "" : activeTab} notifications
                      available
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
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
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              {notification.description}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <p className="text-xs text-slate-400">
                                {notification.time}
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

// Custom scrollbar styles
const styles = `
  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 3px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #a5b4fc;
    border-radius: 3px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #818cf8;
  }
`;

export default NotificationPopover;