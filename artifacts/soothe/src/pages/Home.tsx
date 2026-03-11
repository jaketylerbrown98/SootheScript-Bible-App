import { Link } from "wouter";
import { motion } from "framer-motion";
import { PremiumBanner } from "@/components/PremiumBanner";

const EMOTIONS = [
  { id: "joy", label: "Joy", emoji: "✨", color: "from-yellow-100 to-amber-50 text-amber-800 border-yellow-200" },
  { id: "anxiety", label: "Anxiety", emoji: "🌊", color: "from-blue-50 to-indigo-100 text-indigo-800 border-indigo-200" },
  { id: "anger", label: "Anger", emoji: "🍃", color: "from-red-50 to-rose-100 text-rose-800 border-rose-200" },
  { id: "sadness", label: "Sadness", emoji: "🌧️", color: "from-slate-100 to-blue-50 text-slate-700 border-slate-200" },
  { id: "fear", label: "Fear", emoji: "🕯️", color: "from-purple-50 to-fuchsia-100 text-fuchsia-800 border-fuchsia-200" },
  { id: "peace", label: "Peace", emoji: "🕊️", color: "from-teal-50 to-emerald-100 text-teal-800 border-teal-200" },
  { id: "gratitude", label: "Gratitude", emoji: "🌸", color: "from-pink-50 to-rose-100 text-pink-800 border-pink-200" },
  { id: "loneliness", label: "Loneliness", emoji: "⭐", color: "from-sky-50 to-blue-100 text-sky-800 border-sky-200" },
  { id: "hope", label: "Hope", emoji: "🌅", color: "from-orange-50 to-yellow-100 text-orange-800 border-orange-200" },
  { id: "stress", label: "Stress", emoji: "🏔️", color: "from-stone-100 to-zinc-200 text-stone-800 border-stone-200" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function Home() {
  return (
    <div className="min-h-screen pb-24">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Serene gradient background" 
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
        </div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-display font-bold text-foreground mb-6 tracking-tight">
              Find peace in <span className="text-primary">His word</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Select how you are feeling right now to receive curated Bible verses and a personalized AI prayer to comfort your soul.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 -mt-12">
        <PremiumBanner />
        
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-foreground font-display">How are you feeling?</h2>
        </div>

        <motion.div 
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {EMOTIONS.map((emotion) => (
            <motion.div key={emotion.id} variants={itemVariants}>
              <Link 
                href={`/emotion/${emotion.id}`}
                className={`block w-full h-full p-6 rounded-3xl bg-gradient-to-br ${emotion.color} border border-white/40 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center group`}
              >
                <div className="text-4xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                  {emotion.emoji}
                </div>
                <h3 className="font-semibold text-lg">{emotion.label}</h3>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </main>
    </div>
  );
}
