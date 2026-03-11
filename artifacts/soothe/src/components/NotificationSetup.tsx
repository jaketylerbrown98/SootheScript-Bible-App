import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X } from "lucide-react";
import { useAuth } from "@workspace/replit-auth-web";

const STORAGE_KEY = "soothe_notif_asked";

export function NotificationSetup() {
  const { isAuthenticated } = useAuth();
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState<"idle" | "granted" | "denied">("idle");

  useEffect(() => {
    if (!isAuthenticated) return;
    if (!("Notification" in window)) return;

    const asked = localStorage.getItem(STORAGE_KEY);
    if (asked) return;

    if (Notification.permission === "granted") {
      localStorage.setItem(STORAGE_KEY, "true");
      setStatus("granted");
      scheduleLocalNotification();
      return;
    }

    if (Notification.permission !== "denied") {
      const timer = setTimeout(() => setShow(true), 5000);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated]);

  const scheduleLocalNotification = () => {
    if (!("serviceWorker" in navigator)) return;
    const now = new Date();
    const target = new Date();
    target.setHours(9, 0, 0, 0);
    if (now > target) target.setDate(target.getDate() + 1);
    const delay = target.getTime() - now.getTime();
    setTimeout(() => {
      navigator.serviceWorker.ready.then((reg) => {
        reg.showNotification("SootheScript — Daily Reminder", {
          body: "A new day of grace awaits. Open your heart to Scripture.",
          icon: "/favicon.ico",
          tag: "daily-reminder",
        });
        scheduleLocalNotification();
      });
    }, delay);
  };

  const handleEnable = async () => {
    localStorage.setItem(STORAGE_KEY, "true");
    setShow(false);

    if (!("Notification" in window)) return;

    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      setStatus("granted");

      if ("serviceWorker" in navigator) {
        try {
          await navigator.serviceWorker.register("/sw.js");
          scheduleLocalNotification();
        } catch {
        }
      }
    } else {
      setStatus("denied");
    }
  };

  const handleDismiss = () => {
    localStorage.setItem(STORAGE_KEY, "true");
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 350, damping: 30 }}
          className="fixed bottom-24 left-4 right-4 z-[90] max-w-md mx-auto"
        >
          <div className="bg-white rounded-2xl shadow-xl border border-purple-100 p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Bell className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground mb-0.5">Daily Scripture Reminders</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Allow notifications so we can gently remind you each morning to open your heart to God's Word.
              </p>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={handleEnable}
                  className="px-4 py-1.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
                >
                  Enable
                </button>
                <button
                  onClick={handleDismiss}
                  className="px-4 py-1.5 rounded-xl bg-muted text-muted-foreground text-xs font-medium hover:bg-muted/80 transition-colors"
                >
                  Not now
                </button>
              </div>
            </div>
            <button onClick={handleDismiss} className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
