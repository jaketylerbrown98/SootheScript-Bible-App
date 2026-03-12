import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, BookHeart, ShieldCheck, Star } from "lucide-react";
import { useAuth } from "@workspace/replit-auth-web";
import { useEffect, useRef } from "react";

interface PremiumModalProps {
  open: boolean;
  onClose: () => void;
}

const PAYMENT_LINK = "https://buy.stripe.com/fZu8wR64rbfCh0R7z9e3e03";

export function PremiumModal({ open, onClose }: PremiumModalProps) {
  const { user, refresh } = useAuth();
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // When the modal is open, poll for premium every 5s so the moment the
  // webhook fires the UI updates automatically (covers the new-tab flow).
  useEffect(() => {
    if (!open) {
      if (pollRef.current) clearInterval(pollRef.current);
      return;
    }
    pollRef.current = setInterval(() => {
      refresh();
    }, 5000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [open, refresh]);

  // Also refresh as soon as the tab regains focus after the user pays.
  useEffect(() => {
    if (!open) return;
    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") refresh();
    });
    return () => window.removeEventListener("focus", onFocus);
  }, [open, refresh]);

  const handleSubscribe = () => {
    const url = new URL(PAYMENT_LINK);
    if (user?.id) url.searchParams.set("client_reference_id", user.id);
    // Open in a new tab so the current session is never lost.
    window.open(url.toString(), "_blank", "noopener");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-card rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl"
          >
            <div className="relative">
              <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-br from-primary/20 via-primary/10 to-accent/20" />
              
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-10 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center text-muted-foreground hover:bg-white transition-colors shadow-sm"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative z-10 pt-8 pb-4 px-6 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl shadow-lg flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-2xl font-serif font-semibold text-foreground mb-1">SootheScript Premium</h2>
                <p className="text-sm text-muted-foreground">Deepen your spiritual journey</p>
              </div>
            </div>

            <div className="px-6 pb-2 space-y-3">
              {[
                { icon: BookHeart, text: "Private daily Journal — write your heart", color: "text-primary" },
                { icon: ShieldCheck, text: "Ad-free, peaceful experience", color: "text-green-600" },
                { icon: Star, text: "Support the SootheScript mission", color: "text-yellow-500" },
              ].map(({ icon: Icon, text, color }) => (
                <div key={text} className="flex items-center gap-3 p-3 rounded-2xl bg-muted/40">
                  <div className={`w-8 h-8 rounded-xl bg-background dark:bg-white/8 flex items-center justify-center shadow-sm flex-shrink-0`}>
                    <Icon className={`w-4 h-4 ${color}`} />
                  </div>
                  <span className="text-sm text-foreground">{text}</span>
                </div>
              ))}
            </div>

            <div className="px-6 pt-4 pb-8">
              <button
                onClick={handleSubscribe}
                className="w-full py-4 rounded-2xl bg-primary text-white font-bold text-lg shadow-lg shadow-primary/25 hover:bg-primary/90 active:scale-[0.98] transition-all"
              >
                Subscribe — $5 / month
              </button>
              <p className="text-center text-xs text-muted-foreground mt-3">
                Cancel anytime · Secure payment via Stripe
              </p>
              <button
                onClick={() => refresh()}
                className="w-full mt-2 py-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Already subscribed? Tap to refresh
              </button>
              <button
                onClick={onClose}
                className="w-full py-2 text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors"
              >
                Maybe later
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
