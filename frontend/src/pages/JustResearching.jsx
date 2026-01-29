import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight,
  UserCheck,
  Scale,
  Clock,
  AlertTriangle,
  Percent,
  Route,
  Trophy,
  HelpCircle,
  ArrowRight
} from "lucide-react";

const BROKER_NAME = "Tim";

// Icon mapping
const iconMap = {
  "user-check": UserCheck,
  "scale": Scale,
  "clock": Clock,
  "alert-triangle": AlertTriangle,
  "percent": Percent,
  "road": Route,
  "trophy": Trophy,
  "help-circle": HelpCircle
};

// Education content (matches backend)
const EDUCATION_TOPICS = [
  {
    id: "what-is-broker",
    title: "What is a Car Broker?",
    subtitle: "Your personal car buying expert",
    content: "A car broker is your personal representative in the car buying process. Unlike salespeople who work for dealerships, I work for YOU. My job is to find exactly what you want at the best possible price, handle all negotiations, and make the process stress-free.",
    icon: "user-check"
  },
  {
    id: "broker-vs-dealer",
    title: "Broker vs. Dealership",
    subtitle: "Why skip the runaround",
    content: "At a dealership, you're one of hundreds of customers and the salesperson's goal is to maximize dealer profit. With a broker, you get personalized attention, access to multiple dealers competing for your business, and someone negotiating in YOUR best interest—not theirs.",
    icon: "scale"
  },
  {
    id: "save-time-money",
    title: "Save Time, Money & Stress",
    subtitle: "The broker advantage",
    content: "Stop spending weekends visiting dealership after dealership. I do the legwork—searching inventory, negotiating prices, and handling paperwork. Most clients save $2,000-$5,000 and dozens of hours. You tell me what you want, and I deliver it.",
    icon: "clock"
  },
  {
    id: "hidden-costs",
    title: "Hidden Dealership Costs",
    subtitle: "What they don't tell you",
    content: "Dealer doc fees, add-ons you didn't ask for, inflated interest rates, unnecessary warranties—dealerships have dozens of ways to increase their profit at your expense. I know every trick and make sure you only pay for what you actually need.",
    icon: "alert-triangle"
  },
  {
    id: "financing-truth",
    title: "How Financing Really Works",
    subtitle: "Dealer markup vs. real rates",
    content: "Dealerships often mark up your interest rate by 1-2% and pocket the difference. That can cost you thousands over the life of a loan. I help you understand your true credit position and find financing that actually works for you—not against you.",
    icon: "percent"
  },
  {
    id: "what-to-expect",
    title: "Working with The VEST",
    subtitle: "Your journey, your pace",
    content: `Here's how it works: Tell me what you're looking for. I search, negotiate, and present options. You decide—no pressure, ever. When you're ready, I handle everything from purchase to delivery. You stay in control the entire time.`,
    icon: "road"
  },
  {
    id: "success-stories",
    title: "Real Client Wins",
    subtitle: "See what's possible",
    content: "Last month, I saved a client $4,200 on a new truck and found them 0.9% financing when the dealer offered 4.9%. Another client wanted a specific color combo—I found it three states away and had it delivered to their door. This is what I do.",
    icon: "trophy"
  },
  {
    id: "faq",
    title: "Common Questions",
    subtitle: "Everything you want to know",
    content: "How do I get paid? Through the dealer, not you. Is there any obligation? None—you move forward only when ready. Can you find any car? New, used, or specialty—if it exists, I can find it. What if I change my mind? No problem. This is YOUR deal.",
    icon: "help-circle"
  }
];

const JustResearching = () => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextTopic = () => {
    if (currentIndex < EDUCATION_TOPICS.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const prevTopic = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const currentTopic = EDUCATION_TOPICS[currentIndex];
  const IconComponent = iconMap[currentTopic.icon] || HelpCircle;

  return (
    <div className="min-h-screen bg-vest-black flex flex-col">
      <div className="w-full max-w-md mx-auto flex flex-col min-h-screen px-5 py-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex-1 flex flex-col"
        >
          {/* Header with Back Button */}
          <header className="flex items-center gap-4 mb-6">
            <button
              onClick={() => navigate("/")}
              className="p-2 rounded-xl transition-all duration-100 active:translate-y-0.5"
              style={{ 
                background: "linear-gradient(180deg, #2a2a2a 0%, #0a0a0a 100%)",
                boxShadow: "0 4px 0 #000, inset 0 1px 0 rgba(255,255,255,0.1)",
              }}
              data-testid="back-btn"
            >
              <ArrowLeft size={20} className="text-vest-orange" />
            </button>
            <div>
              <h1 className="font-heading text-xl font-bold text-white" data-testid="page-title">
                Just Researching
              </h1>
              <p className="text-vest-gray text-xs">
                Learn at your own pace – no pressure
              </p>
            </div>
          </header>

          {/* Progress Dots */}
          <div className="flex justify-center gap-2 mb-6">
            {EDUCATION_TOPICS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentIndex 
                    ? "w-6 bg-vest-orange" 
                    : "w-2 bg-white/20 hover:bg-white/40"
                }`}
                data-testid={`progress-dot-${idx}`}
              />
            ))}
          </div>

          {/* Education Card */}
          <div className="flex-1 flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="flex-1 rounded-2xl p-6 flex flex-col"
                style={{ 
                  background: "linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 100%)",
                  border: "1px solid rgba(100,100,100,0.2)",
                  boxShadow: "0 8px 0 #000, 0 12px 24px rgba(0,0,0,0.5)",
                }}
                data-testid="education-card"
              >
                {/* Icon */}
                <div 
                  className="w-14 h-14 rounded-xl flex items-center justify-center mb-4"
                  style={{ 
                    background: "linear-gradient(180deg, #ff6b00 0%, #cc5200 100%)",
                    boxShadow: "0 4px 0 #8a3500, 0 0 20px rgba(255,107,0,0.3)",
                  }}
                >
                  <IconComponent size={28} className="text-white" />
                </div>

                {/* Title */}
                <h2 className="font-heading text-2xl font-bold text-white mb-1">
                  {currentTopic.title}
                </h2>
                <p className="text-vest-orange text-sm font-medium mb-4">
                  {currentTopic.subtitle}
                </p>

                {/* Content */}
                <p className="text-white/80 font-body text-sm leading-relaxed flex-1">
                  {currentTopic.content}
                </p>

                {/* Card Counter */}
                <p className="text-vest-gray/60 font-mono text-xs mt-4 text-center">
                  {currentIndex + 1} of {EDUCATION_TOPICS.length}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex gap-4 mt-6">
              <button
                onClick={prevTopic}
                disabled={currentIndex === 0}
                className={`flex-1 flex items-center justify-center gap-2 rounded-2xl px-4 py-3 transition-all duration-100 ${
                  currentIndex === 0 ? "opacity-40" : "active:translate-y-1"
                }`}
                style={{ 
                  background: "linear-gradient(180deg, #2a2a2a 0%, #0a0a0a 100%)",
                  boxShadow: currentIndex === 0 ? "none" : "0 6px 0 #000, 0 8px 16px rgba(0,0,0,0.4)",
                }}
                data-testid="prev-btn"
              >
                <ChevronLeft size={18} className="text-vest-orange" />
                <span className="font-heading text-sm font-semibold text-vest-orange">Previous</span>
              </button>

              <button
                onClick={nextTopic}
                disabled={currentIndex === EDUCATION_TOPICS.length - 1}
                className={`flex-1 flex items-center justify-center gap-2 rounded-2xl px-4 py-3 transition-all duration-100 ${
                  currentIndex === EDUCATION_TOPICS.length - 1 ? "opacity-40" : "active:translate-y-1"
                }`}
                style={{ 
                  background: "linear-gradient(180deg, #2a2a2a 0%, #0a0a0a 100%)",
                  boxShadow: currentIndex === EDUCATION_TOPICS.length - 1 ? "none" : "0 6px 0 #000, 0 8px 16px rgba(0,0,0,0.4)",
                }}
                data-testid="next-btn"
              >
                <span className="font-heading text-sm font-semibold text-vest-orange">Next</span>
                <ChevronRight size={18} className="text-vest-orange" />
              </button>
            </div>
          </div>

          {/* Ready to Move Forward? */}
          <div className="mt-6">
            <p className="text-center text-vest-gray text-xs mb-3">Ready to take the next step?</p>
            <button
              onClick={() => navigate("/start-my-search")}
              className="w-full flex items-center justify-center gap-2 rounded-2xl px-5 py-4 transition-all duration-100 active:translate-y-1"
              style={{ 
                background: "linear-gradient(180deg, #ff8533 0%, #ff6b00 30%, #cc5200 100%)",
                boxShadow: "0 6px 0 #8a3500, 0 8px 20px rgba(255,107,0,0.4)",
              }}
              data-testid="start-search-btn"
            >
              <span className="font-heading text-base font-bold text-white">Start My Search</span>
              <ArrowRight size={18} className="text-white" />
            </button>
          </div>

          {/* Footer */}
          <footer className="text-center py-4 mt-4">
            <p className="font-mono text-[10px] text-vest-gray/50 tracking-wider">
              "Built by InVested Partners" aka The VEST
            </p>
          </footer>
        </motion.div>
      </div>
    </div>
  );
};

export default JustResearching;
