import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@workspace/replit-auth-web";
import { useGetUserStreak, useRecordDailyCheckin, useListJournalEntries } from "@workspace/api-client-react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { Flame, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { AdBanner } from "@/components/AdBanner";
import { useIsPremium } from "@/hooks/use-premium";

const ALL_VERSES = [
  { text: "Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.", ref: "John 14:27" },
  { text: "The Lord is my shepherd; I shall not want. He maketh me to lie down in green pastures: he leadeth me beside the still waters.", ref: "Psalm 23:1-2" },
  { text: "I can do all things through Christ which strengtheneth me.", ref: "Philippians 4:13" },
  { text: "Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.", ref: "Psalm 46:10" },
  { text: "Trust in the Lord with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.", ref: "Proverbs 3:5-6" },
  { text: "Come unto me, all ye that labour and are heavy laden, and I will give you rest.", ref: "Matthew 11:28" },
  { text: "The Lord bless thee, and keep thee: The Lord make his face shine upon thee, and be gracious unto thee.", ref: "Numbers 6:24-25" },
  { text: "Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee.", ref: "Isaiah 41:10" },
  { text: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.", ref: "John 3:16" },
  { text: "But they that wait upon the Lord shall renew their strength; they shall mount up with wings as eagles.", ref: "Isaiah 40:31" },
  { text: "The Lord is my light and my salvation; whom shall I fear? the Lord is the strength of my life; of whom shall I be afraid?", ref: "Psalm 27:1" },
  { text: "Casting all your care upon him; for he careth for you.", ref: "1 Peter 5:7" },
  { text: "For I know the thoughts that I think toward you, saith the Lord, thoughts of peace, and not of evil, to give you an expected end.", ref: "Jeremiah 29:11" },
  { text: "And we know that all things work together for good to them that love God, to them who are the called according to his purpose.", ref: "Romans 8:28" },
  { text: "The Lord is nigh unto all them that call upon him, to all that call upon him in truth.", ref: "Psalm 145:18" },
  { text: "Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the Lord thy God is with thee.", ref: "Joshua 1:9" },
  { text: "Blessed are the pure in heart: for they shall see God.", ref: "Matthew 5:8" },
  { text: "Thy word is a lamp unto my feet, and a light unto my path.", ref: "Psalm 119:105" },
  { text: "Create in me a clean heart, O God; and renew a right spirit within me.", ref: "Psalm 51:10" },
  { text: "The name of the Lord is a strong tower: the righteous runneth into it, and is safe.", ref: "Proverbs 18:10" },
];

const CARD_PALETTE = [
  { from: "#6d28d9", to: "#4f46e5" },
  { from: "#7c3aed", to: "#6366f1" },
  { from: "#5b21b6", to: "#7c3aed" },
  { from: "#4338ca", to: "#6d28d9" },
];

function getDailyVerses(): typeof ALL_VERSES {
  const day = Math.floor(Date.now() / 86400000);
  const start = (day * 7) % ALL_VERSES.length;
  const result = [];
  for (let i = 0; i < 4; i++) {
    result.push(ALL_VERSES[(start + i) % ALL_VERSES.length]);
  }
  return result;
}

function DecorativeBg() {
  return (
    <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      {/* Large faint cross */}
      <line x1="50%" y1="10%" x2="50%" y2="90%" stroke="white" strokeOpacity="0.07" strokeWidth="1.5" />
      <line x1="10%" y1="50%" x2="90%" y2="50%" stroke="white" strokeOpacity="0.07" strokeWidth="1.5" />
      {/* Corner ornaments */}
      <circle cx="12%" cy="12%" r="28" fill="none" stroke="white" strokeOpacity="0.08" strokeWidth="1" />
      <circle cx="12%" cy="12%" r="18" fill="none" stroke="white" strokeOpacity="0.06" strokeWidth="1" />
      <circle cx="88%" cy="88%" r="28" fill="none" stroke="white" strokeOpacity="0.08" strokeWidth="1" />
      <circle cx="88%" cy="88%" r="18" fill="none" stroke="white" strokeOpacity="0.06" strokeWidth="1" />
      {/* Scattered tiny dots */}
      {[...Array(14)].map((_, i) => (
        <circle
          key={i}
          cx={`${10 + (i * 73) % 80}%`}
          cy={`${15 + (i * 47) % 70}%`}
          r="1.5"
          fill="white"
          fillOpacity="0.1"
        />
      ))}
    </svg>
  );
}

function VerseCard({
  verse,
  palette,
  isActive,
}: {
  verse: (typeof ALL_VERSES)[0];
  palette: (typeof CARD_PALETTE)[0];
  isActive: boolean;
}) {
  return (
    <div
      className="relative rounded-3xl overflow-hidden shadow-xl flex-shrink-0 w-full"
      style={{ background: `linear-gradient(135deg, ${palette.from}, ${palette.to})` }}
    >
      <DecorativeBg />

      {/* Glowing orb top-right */}
      <div
        className="absolute -top-8 -right-8 w-36 h-36 rounded-full opacity-20 blur-2xl"
        style={{ background: "white" }}
      />

      <div className="relative z-10 px-7 pt-8 pb-7">
        {/* Large decorative quote mark */}
        <div
          className="font-serif text-[80px] leading-none text-white/15 select-none absolute top-2 left-5"
          aria-hidden
        >
          "
        </div>

        <p className="font-serif text-lg md:text-xl text-white leading-relaxed italic mt-6 mb-5 relative z-10">
          "{verse.text}"
        </p>

        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-white/70 tracking-widest uppercase">{verse.ref}</span>
          <div className="w-6 h-6 opacity-50">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L12 22M2 12L22 12" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HomeTab() {
  const { user, isAuthenticated, login } = useAuth();
  const [timeOfDay, setTimeOfDay] = useState<"morning" | "midday" | "evening">("morning");
  const [verses] = useState(getDailyVerses);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  const { data: streakData } = useGetUserStreak({ query: { enabled: isAuthenticated } });
  const { data: journalData } = useListJournalEntries({ query: { enabled: isAuthenticated } });
  const { mutate: checkin } = useRecordDailyCheckin();
  const isPremium = useIsPremium();

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) setTimeOfDay("morning");
    else if (hour >= 12 && hour < 18) setTimeOfDay("midday");
    else setTimeOfDay("evening");
    if (isAuthenticated) checkin({});
  }, [isAuthenticated, checkin]);

  // Auto-advance every 9 seconds
  useEffect(() => {
    if (!autoplay) return;
    const t = setInterval(() => {
      setDirection(1);
      setIndex((i) => (i + 1) % verses.length);
    }, 9000);
    return () => clearInterval(t);
  }, [autoplay, verses.length]);

  const goTo = useCallback((next: number, dir: number) => {
    setAutoplay(false);
    setDirection(dir);
    setIndex(next);
  }, []);

  const prev = () => goTo((index - 1 + verses.length) % verses.length, -1);
  const next = () => goTo((index + 1) % verses.length, 1);

  const images = {
    morning: `${import.meta.env.BASE_URL}images/sunrise.png`,
    midday:  `${import.meta.env.BASE_URL}images/midday.png`,
    evening: `${import.meta.env.BASE_URL}images/moonlight.png`,
  };

  const greetings = {
    morning: `Good morning, ${user?.firstName || "friend"}. A new day of grace awaits.`,
    midday:  `Midday peace be with you, ${user?.firstName || "friend"}.`,
    evening: `Good evening, ${user?.firstName || "friend"}. Rest in His presence.`,
  };

  const slideVariants = {
    enter: (d: number) => ({ x: d > 0 ? 80 : -80, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit:  (d: number) => ({ x: d > 0 ? -80 : 80, opacity: 0 }),
  };

  return (
    <div className="min-h-screen pb-24 animate-in fade-in duration-700">
      {/* Hero */}
      <div className="relative h-[45vh] w-full overflow-hidden rounded-b-[2.5rem] shadow-xl">
        <motion.img
          initial={{ scale: 1.05 }}
          animate={{ scale: 1 }}
          transition={{ duration: 10, ease: "easeOut" }}
          src={images[timeOfDay]}
          alt={`${timeOfDay} landscape`}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-black/20" />

        <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-10">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-white font-bold tracking-tight text-xl">SootheScript</span>
            </div>
            <p className="text-white/60 text-[10px] tracking-[0.18em] uppercase mt-0.5 font-medium">
              Soothe · Pray · Journal · Track
            </p>
          </div>
          {!isAuthenticated && (
            <button
              onClick={login}
              className="px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/40 text-white text-sm font-medium hover:bg-white/30 transition-colors"
            >
              Sign In
            </button>
          )}
        </div>

        <div className="absolute bottom-10 left-6 right-6 z-10">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-3xl md:text-4xl font-serif text-foreground font-medium max-w-sm leading-tight"
          >
            {greetings[timeOfDay]}
          </motion.h1>
        </div>
      </div>

      <div className="max-w-md mx-auto px-5 pt-7 space-y-6">
        {/* Stats */}
        {isAuthenticated && streakData && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 gap-4"
          >
            <div className="glass-card rounded-2xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                <Flame className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground leading-none">{streakData.currentStreak}</p>
                <p className="text-xs text-muted-foreground font-medium mt-1 uppercase tracking-wider">Day Streak</p>
              </div>
            </div>
            <div className="glass-card rounded-2xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground leading-none">{journalData?.entries.length || 0}</p>
                <p className="text-xs text-muted-foreground font-medium mt-1 uppercase tracking-wider">Entries</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Verse Carousel */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-3 px-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Scripture of the Day</p>
            <p className="text-xs text-muted-foreground">{index + 1} / {verses.length}</p>
          </div>

          {/* Card + swipe area */}
          <div className="relative">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={index}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: "spring", stiffness: 340, damping: 30 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.15}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -50) next();
                  else if (info.offset.x > 50) prev();
                }}
                className="cursor-grab active:cursor-grabbing select-none"
              >
                <VerseCard
                  verse={verses[index]}
                  palette={CARD_PALETTE[index % CARD_PALETTE.length]}
                  isActive
                />
              </motion.div>
            </AnimatePresence>

            {/* Prev / Next arrows */}
            <button
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 -translate-x-4 w-8 h-8 rounded-full bg-white/90 dark:bg-gray-900/90 shadow-md flex items-center justify-center border border-white/60 hover:scale-105 transition-transform z-10"
            >
              <ChevronLeft className="w-4 h-4 text-foreground" />
            </button>
            <button
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 translate-x-4 w-8 h-8 rounded-full bg-white/90 dark:bg-gray-900/90 shadow-md flex items-center justify-center border border-white/60 hover:scale-105 transition-transform z-10"
            >
              <ChevronRight className="w-4 h-4 text-foreground" />
            </button>
          </div>

          {/* Dot indicators */}
          <div className="flex justify-center gap-2 mt-4">
            {verses.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i, i > index ? 1 : -1)}
                className={`transition-all rounded-full ${
                  i === index
                    ? "w-5 h-2 bg-primary"
                    : "w-2 h-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                }`}
              />
            ))}
          </div>
        </motion.div>

        {!isPremium && (
          <div className="px-4 pb-2">
            <AdBanner className="py-2" />
          </div>
        )}
      </div>
    </div>
  );
}
