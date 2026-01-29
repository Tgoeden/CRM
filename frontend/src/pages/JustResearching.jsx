import { useState, useEffect } from "react";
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
  ArrowRight,
  Loader2
} from "lucide-react";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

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

const JustResearching = () => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch education topics from API
  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const response = await axios.get(`${API}/education`);
        setTopics(response.data);
      } catch (error) {
        console.error("Error fetching education topics:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTopics();
  }, []);

  const nextTopic = () => {
    if (currentIndex < topics.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const prevTopic = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-vest-black flex items-center justify-center">
        <Loader2 size={40} className="text-vest-orange animate-spin" />
      </div>
    );
  }

  if (topics.length === 0) {
    return (
      <div className="min-h-screen bg-vest-black flex items-center justify-center">
        <p className="text-vest-gray">No education content available</p>
      </div>
    );
  }

  const currentTopic = topics[currentIndex];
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
