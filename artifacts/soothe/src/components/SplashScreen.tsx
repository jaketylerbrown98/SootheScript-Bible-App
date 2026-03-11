import { useEffect, useState } from "react";

const WORDS = ["Soothe", "Pray", "Journal", "Track"] as const;

export function SplashScreen({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<"in" | "hold" | "out">("in");

  useEffect(() => {
    const inTimer   = setTimeout(() => setPhase("hold"), 600);
    const holdTimer = setTimeout(() => setPhase("out"),  2900);
    const doneTimer = setTimeout(() => onDone(),          3600);
    return () => {
      clearTimeout(inTimer);
      clearTimeout(holdTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  const visible = phase !== "in";
  const fading  = phase === "out";

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
      style={{
        background: "linear-gradient(145deg, #1e0533 0%, #3b0764 40%, #5b21b6 75%, #7c3aed 100%)",
        opacity: fading ? 0 : 1,
        transition: fading ? "opacity 0.7s ease-in-out" : "none",
      }}
    >
      {/* Ambient glow */}
      <div
        className="absolute w-72 h-72 rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(167,139,250,0.25) 0%, transparent 70%)",
          top: "15%", left: "50%", transform: "translateX(-50%)",
          opacity: visible ? 1 : 0,
          transition: "opacity 0.8s ease-out",
        }}
      />
      <div
        className="absolute w-48 h-48 rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)",
          bottom: "20%", right: "10%",
          opacity: visible ? 1 : 0,
          transition: "opacity 1s ease-out 0.2s",
        }}
      />

      {/* Logo group */}
      <div
        className="flex flex-col items-center gap-5"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(18px)",
          transition: "opacity 0.7s ease-out, transform 0.7s ease-out",
        }}
      >
        {/* Icon badge */}
        <div
          className="w-24 h-24 rounded-3xl flex items-center justify-center"
          style={{
            background: "rgba(255,255,255,0.12)",
            border: "1.5px solid rgba(255,255,255,0.25)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 0 60px rgba(167,139,250,0.35), inset 0 1px 0 rgba(255,255,255,0.2)",
          }}
        >
          <span
            className="font-serif text-5xl text-white leading-none"
            style={{ textShadow: "0 0 20px rgba(255,255,255,0.5)" }}
          >
            ✦
          </span>
        </div>

        {/* App name */}
        <div className="flex flex-col items-center gap-2.5">
          <h1
            className="text-white font-bold text-4xl tracking-tight"
            style={{ textShadow: "0 2px 20px rgba(0,0,0,0.4)" }}
          >
            SootheScript
          </h1>

          {/* Divider */}
          <div
            className="flex items-center gap-3 w-full"
            style={{
              opacity: visible ? 1 : 0,
              transition: "opacity 0.5s ease-out 0.1s",
            }}
          >
            <div className="flex-1 h-px bg-white/20" />
            <span className="text-white/40 text-xs">✦</span>
            <div className="flex-1 h-px bg-white/20" />
          </div>

          {/* Motto — words build in one by one */}
          <div className="flex items-center gap-0 tracking-[0.18em]">
            {WORDS.map((word, i) => {
              const wordDelay  = 0.15 + i * 0.32;
              const dotDelay   = wordDelay + 0.18;
              const isLast     = i === WORDS.length - 1;

              return (
                <span key={word} className="flex items-center">
                  {/* Word */}
                  <span
                    className="text-white text-xs uppercase font-semibold"
                    style={{
                      opacity: visible ? 1 : 0,
                      transform: visible ? "translateY(0)" : "translateY(8px)",
                      transition: `opacity 0.5s ease-out ${wordDelay}s, transform 0.5s ease-out ${wordDelay}s`,
                      textShadow: "0 0 12px rgba(167,139,250,0.6)",
                    }}
                  >
                    {word}
                  </span>

                  {/* Separator dot (not after last word) */}
                  {!isLast && (
                    <span
                      className="text-white/40 text-xs mx-2"
                      style={{
                        opacity: visible ? 1 : 0,
                        transition: `opacity 0.4s ease-out ${dotDelay}s`,
                      }}
                    >
                      ·
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Loading dots */}
      <div
        className="absolute bottom-16 flex gap-1.5"
        style={{
          opacity: visible && !fading ? 1 : 0,
          transition: "opacity 0.5s ease-out 0.6s",
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-white/40"
            style={{
              animation: "splashPulse 1.2s ease-in-out infinite",
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </div>

      <style>{`
        @keyframes splashPulse {
          0%, 100% { opacity: 0.3; transform: scale(0.85); }
          50%       { opacity: 1;   transform: scale(1);    }
        }
      `}</style>
    </div>
  );
}
