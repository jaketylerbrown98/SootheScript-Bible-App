import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star } from "lucide-react";

const STORAGE_KEY = "soothe_rating_last_shown";
const STORAGE_RATED = "soothe_rating_done";

export function RatingPrompt() {
  const [step, setStep] = useState<"hidden" | "enjoying" | "rate">("hidden");

  useEffect(() => {
    const alreadyRated = localStorage.getItem(STORAGE_RATED);
    if (alreadyRated) return;

    const lastShown = localStorage.getItem(STORAGE_KEY);
    const today = new Date().toDateString();

    if (lastShown !== today) {
      const timer = setTimeout(() => {
        localStorage.setItem(STORAGE_KEY, today);
        setStep("enjoying");
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleNo = () => setStep("hidden");

  const handleYes = () => setStep("rate");

  const handleRate = () => {
    localStorage.setItem(STORAGE_RATED, "true");
    window.open("https://apps.apple.com", "_blank");
    setStep("hidden");
  };

  const handleNotNow = () => {
    setStep("hidden");
  };

  return (
    <AnimatePresence>
      {step !== "hidden" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm px-6"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className="w-full max-w-[280px] bg-white rounded-2xl overflow-hidden shadow-2xl"
          >
            {step === "enjoying" ? (
              <>
                <div className="px-6 pt-7 pb-5 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">🙏</span>
                  </div>
                  <h3 className="text-[17px] font-semibold text-foreground mb-2 leading-snug">
                    Are you enjoying SootheScript?
                  </h3>
                  <p className="text-[13px] text-muted-foreground leading-relaxed">
                    We'd love to know how your spiritual journey is going.
                  </p>
                </div>
                <div className="border-t border-gray-100">
                  <button
                    onClick={handleYes}
                    className="w-full py-3.5 text-[16px] font-semibold text-primary border-b border-gray-100 hover:bg-primary/5 transition-colors"
                  >
                    Yes, I love it!
                  </button>
                  <button
                    onClick={handleNo}
                    className="w-full py-3.5 text-[16px] text-muted-foreground hover:bg-gray-50 transition-colors"
                  >
                    Not really
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="px-6 pt-7 pb-5 text-center">
                  <div className="flex justify-center gap-1 mb-4">
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} className="w-7 h-7 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <h3 className="text-[17px] font-semibold text-foreground mb-2 leading-snug">
                    Rate SootheScript
                  </h3>
                  <p className="text-[13px] text-muted-foreground leading-relaxed">
                    Your review helps others find peace and comfort through Scripture.
                  </p>
                </div>
                <div className="border-t border-gray-100">
                  <button
                    onClick={handleRate}
                    className="w-full py-3.5 text-[16px] font-semibold text-primary border-b border-gray-100 hover:bg-primary/5 transition-colors"
                  >
                    Rate Us ★
                  </button>
                  <button
                    onClick={handleNotNow}
                    className="w-full py-3.5 text-[16px] text-muted-foreground hover:bg-gray-50 transition-colors"
                  >
                    Not Now
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
