import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { getItem, setItem } from "@/services/storage";
import { generateId } from "@/utils/id";

const NOTIFICATIONS_KEY = "@notifications";

const DEFAULT_NOTIFICATIONS = [
  {
    id: "notif-welcome",
    title: "Welcome to Field Survey App",
    message: "Start creating site surveys, capturing photos, and recording GPS coordinates for your inspections.",
    time: new Date().toISOString(),
    read: false,
    type: "system",
  },
];

const NotificationContext = createContext(null);

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return ctx;
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    async function hydrate() {
      const stored = await getItem(NOTIFICATIONS_KEY);
      if (stored && Array.isArray(stored)) {
        setNotifications(stored);
      } else {
        setNotifications(DEFAULT_NOTIFICATIONS);
        await setItem(NOTIFICATIONS_KEY, DEFAULT_NOTIFICATIONS);
      }
      setIsHydrated(true);
    }
    hydrate();
  }, []);



  const addNotification = useCallback(
    async ({ title, message, type = "system" }) => {
      const newNotif = {
        id: generateId(),
        title,
        message,
        time: new Date().toISOString(),
        read: false,
        type,
      };
      setNotifications((prev) => {
        const next = [newNotif, ...prev];
        setItem(NOTIFICATIONS_KEY, next);
        return next;
      });
    },
    [],
  );

  const markAsRead = useCallback(
    async (id) => {
      setNotifications((prev) => {
        const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
        setItem(NOTIFICATIONS_KEY, next);
        return next;
      });
    },
    [],
  );

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      setItem(NOTIFICATIONS_KEY, next);
      return next;
    });
  }, []);

  const clearAllNotifications = useCallback(async () => {
    setNotifications([]);
    await setItem(NOTIFICATIONS_KEY, []);
  }, []);

  const deleteNotification = useCallback(async (id) => {
    setNotifications((prev) => {
      const next = prev.filter((n) => n.id !== id);
      setItem(NOTIFICATIONS_KEY, next);
      return next;
    });
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      isHydrated,
      addNotification,
      markAsRead,
      markAllAsRead,
      clearAllNotifications,
      deleteNotification,
    }),
    [
      notifications,
      unreadCount,
      isHydrated,
      addNotification,
      markAsRead,
      markAllAsRead,
      clearAllNotifications,
      deleteNotification,
    ],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}
