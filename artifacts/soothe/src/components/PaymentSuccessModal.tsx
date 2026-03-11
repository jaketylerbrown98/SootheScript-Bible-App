import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, Sparkles, BookHeart, ShieldCheck, X } from "lucide-react";

function Confetti() {
  const pieces = Array.from({ length: 28 }, (_, i) => i);
  const colors = ["#7c3aed", "#a78bfa", "#fbbf24", "#34d399", "#f472b6", "#60a5fa"];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
      {pieces.map((i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-sm"
          style={{
            backgroundColor: colors[i % colors.length],
            left: `${(i * 37) % 100}%`,
            top: "-8px",
            rotate: i * 31,
          }}
          animate={{
            y: [0, 320 + Math.random() * 200],
            x: [0, (Math.random() - 0.5) * 80],
            rotate: [i * 31, i * 31 + 360 * (Math.random() > 0.5 ? 1 : -1)],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: 1.8 + Math.random() * 1,
            delay: Math.random() * 0.5,
            ease: "easeIn",
          }}
        />
      ))}
    </div>
  );
}

interface PaymentSuccessModalProps {
  open: boolean;
  onClose: () => void;
}

export function PaymentSuccessModal({ open, onClose }: PaymentSuccessModalProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (open) {
      setShowConfetti(true);
      const t = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(t);
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm px-4"
        >
          <motion.div
            initial={{ y: 100, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="relative w-full max-w-sm bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-2xl"
          >
            {showConfetti && <Confetti />}

            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 w-8 h-8 bg-black/8 dark:bg-white/10 rounded-full flex items-center justify-center text-muted-foreground hover:bg-black/15 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="bg-gradient-to-br from-primary/15 via-primary/5 to-yellow-100/60 dark:from-primary/20 dark:to-yellow-900/20 pt-10 pb-6 px-6 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 18, delay: 0.1 }}
                className="w-20 h-20 rounded-3xl bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-300/30"
              >
                <Crown className="w-10 h-10 text-white" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h2 className="text-2xl font-serif font-bold text-foreground mb-1">
                  Welcome to Premium!
                </h2>
                <p className="text-sm text-muted-foreground">
                  Your subscription is now active. Thank you for supporting SootheScript.
                </p>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="px-6 pt-4 pb-2 space-y-2.5"
            >
              {[
                { icon: BookHeart, text: "Journal is unlocked — write freely", color: "text-primary" },
                { icon: ShieldCheck, text: "Ad-free, peaceful experience", color: "text-green-600" },
                { icon: Sparkles,   text: "Full access to all features", color: "text-yellow-500" },
              ].map(({ icon: Icon, text, color }, i) => (
                <motion.div
                  key={text}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + i * 0.08 }}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-muted/50"
                >
                  <div className="w-8 h-8 rounded-xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm flex-shrink-0">
                    <Icon className={`w-4 h-4 ${color}`} />
                  </div>
                  <span className="text-sm text-foreground font-medium">{text}</span>
                </motion.div>
              ))}
            </motion.div>

            <div className="px-6 pt-4 pb-8">
              <button
                onClick={onClose}
                className="w-full py-4 rounded-2xl bg-primary text-white font-bold text-base shadow-lg shadow-primary/25 hover:bg-primary/90 active:scale-[0.98] transition-all"
              >
                Start My Journey
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
